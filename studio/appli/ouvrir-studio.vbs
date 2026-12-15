' Ouvre le studio Toon Pilot dans sa propre fenêtre (Windows), sans fenêtre noire.
' Le serveur tourne à part : fermer la fenêtre n'arrête pas une vidéo en cours.
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
racine = fso.GetParentFolderName(fso.GetParentFolderName(fso.GetParentFolderName(WScript.ScriptFullName)))
sh.CurrentDirectory = racine
If Not fso.FolderExists(racine & "\studio\data") Then fso.CreateFolder(racine & "\studio\data")
' 1. Le serveur (s'il tourne déjà, il s'arrête tout seul sans rien ouvrir)
sh.Run "cmd /c py studio.py --sans-navigateur >> studio\data\studio.log 2>&1 || python studio.py --sans-navigateur >> studio\data\studio.log 2>&1", 0, False
' 2. La fenêtre de l'appli ; à défaut, le navigateur
fen = racine & "\studio\.venv\Scripts\pythonw.exe"
If fso.FileExists(fen) Then
  sh.Run """" & fen & """ studio.py fenetre", 0, False
Else
  WScript.Sleep 2500
  sh.Run "cmd /c start """" http://localhost:4321", 0, False
End If
