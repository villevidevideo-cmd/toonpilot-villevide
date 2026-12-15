// Toon Pilot Studio : la vraie appli Mac (son nom et son icône dans le Dock), compilée à l'installation.
// Elle démarre le serveur du studio s'il ne tourne pas, puis l'affiche dans sa propre fenêtre.
// Fermer la fenêtre n'arrête pas le serveur : une vidéo en cours de fabrication continue.
import Cocoa
import WebKit

let URL_STUDIO = URL(string: "http://127.0.0.1:4321/?app=1")!

final class Appli: NSObject, NSApplicationDelegate, WKUIDelegate, WKNavigationDelegate {
    var fenetre: NSWindow!
    var web: WKWebView!
    var essais = 0

    func applicationDidFinishLaunching(_ n: Notification) {
        demarrerServeur()
        let conf = WKWebViewConfiguration()
        conf.mediaTypesRequiringUserActionForPlayback = []
        web = WKWebView(frame: .zero, configuration: conf)
        web.uiDelegate = self
        web.navigationDelegate = self
        fenetre = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1280, height: 840),
                           styleMask: [.titled, .closable, .miniaturizable, .resizable],
                           backing: .buffered, defer: false)
        fenetre.title = "Toon Pilot Studio"
        fenetre.minSize = NSSize(width: 380, height: 600)
        fenetre.contentView = web
        fenetre.center()
        fenetre.setFrameAutosaveName("ToonPilotStudio")
        fenetre.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
        charger()
    }

    // Le dossier Toonpilot est écrit dans Info.plist (clé ToonPilotRacine) par creer-appli-mac.sh
    func demarrerServeur() {
        guard let racine = Bundle.main.object(forInfoDictionaryKey: "ToonPilotRacine") as? String else { return }
        // Les dossiers de node, ffmpeg, python3 et claude trouvés à l'installation passent en premier
        let chemins = (Bundle.main.object(forInfoDictionaryKey: "ToonPilotPath") as? String) ?? ""
        let p = Process()
        var envi = ProcessInfo.processInfo.environment
        envi["TOONPILOT_PATH"] = chemins
        p.environment = envi
        p.executableURL = URL(fileURLWithPath: "/bin/bash")
        p.arguments = ["-c", """
            export PATH="$TOONPILOT_PATH:/opt/homebrew/bin:/usr/local/bin:$HOME/.local/bin:/usr/bin:/bin:/usr/sbin:/sbin"
            cd "$1" || exit 1
            mkdir -p studio/data
            curl -fsS -m 2 -H "X-Studio: 1" http://127.0.0.1:4321/api/etat >/dev/null 2>&1 && exit 0
            nohup python3 studio.py --sans-navigateur >> studio/data/studio.log 2>&1 &
            """, "studio", racine]
        try? p.run()
    }

    func charger() { web.load(URLRequest(url: URL_STUDIO)) }

    // Le serveur met une ou deux secondes à démarrer : on réessaie.
    func webView(_ w: WKWebView, didFailProvisionalNavigation n: WKNavigation!, withError e: Error) {
        essais += 1
        if essais < 80 { DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) { self.charger() } }
    }

    // Les liens web vers l'extérieur (ElevenLabs, Upload-Post) s'ouvrent dans le navigateur habituel.
    // Jamais d'autre type de lien (fichier, appli…) : c'est une protection.
    func ouvrirDehors(_ u: URL) {
        if let s = u.scheme?.lowercased(), s == "https" || s == "http" { NSWorkspace.shared.open(u) }
    }
    func estLeStudio(_ u: URL) -> Bool {
        return (u.host == "127.0.0.1" || u.host == "localhost") && u.port == 4321 && u.scheme == "http"
    }
    func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction,
                 windowFeatures f: WKWindowFeatures) -> WKWebView? {
        if let u = a.request.url { ouvrirDehors(u) }
        return nil
    }
    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let u = a.request.url else { decisionHandler(.cancel); return }
        if estLeStudio(u) || u.scheme == "about" || u.scheme == "blob" || u.scheme == "data" { decisionHandler(.allow); return }
        ouvrirDehors(u); decisionHandler(.cancel)
    }

    // « Joindre des images ou vidéos »
    func webView(_ w: WKWebView, runOpenPanelWith p: WKOpenPanelParameters, initiatedByFrame f: WKFrameInfo,
                 completionHandler: @escaping ([URL]?) -> Void) {
        let panneau = NSOpenPanel()
        panneau.allowsMultipleSelection = p.allowsMultipleSelection
        panneau.canChooseFiles = true
        panneau.canChooseDirectories = false
        panneau.beginSheetModal(for: fenetre) { r in completionHandler(r == .OK ? panneau.urls : nil) }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ s: NSApplication) -> Bool { true }
}

// Menus : indispensables pour copier-coller une clé (Cmd+V) et quitter (Cmd+Q).
func menus() -> NSMenu {
    let barre = NSMenu()
    let app = NSMenuItem(); barre.addItem(app)
    let mApp = NSMenu()
    mApp.addItem(withTitle: "Masquer Toon Pilot Studio", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
    mApp.addItem(.separator())
    mApp.addItem(withTitle: "Quitter Toon Pilot Studio", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
    app.submenu = mApp
    let edit = NSMenuItem(); barre.addItem(edit)
    let mEdit = NSMenu(title: "Édition")
    mEdit.addItem(withTitle: "Annuler", action: Selector(("undo:")), keyEquivalent: "z")
    mEdit.addItem(withTitle: "Rétablir", action: Selector(("redo:")), keyEquivalent: "Z")
    mEdit.addItem(.separator())
    mEdit.addItem(withTitle: "Couper", action: #selector(NSText.cut(_:)), keyEquivalent: "x")
    mEdit.addItem(withTitle: "Copier", action: #selector(NSText.copy(_:)), keyEquivalent: "c")
    mEdit.addItem(withTitle: "Coller", action: #selector(NSText.paste(_:)), keyEquivalent: "v")
    mEdit.addItem(withTitle: "Tout sélectionner", action: #selector(NSText.selectAll(_:)), keyEquivalent: "a")
    edit.submenu = mEdit
    let fen = NSMenuItem(); barre.addItem(fen)
    let mFen = NSMenu(title: "Fenêtre")
    mFen.addItem(withTitle: "Réduire", action: #selector(NSWindow.miniaturize(_:)), keyEquivalent: "m")
    mFen.addItem(withTitle: "Fermer", action: #selector(NSWindow.performClose(_:)), keyEquivalent: "w")
    fen.submenu = mFen
    return barre
}

let app = NSApplication.shared
let delegue = Appli()
app.delegate = delegue
app.setActivationPolicy(.regular)
app.mainMenu = menus()
app.run()
