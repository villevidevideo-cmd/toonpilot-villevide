# Toonpilot — méthode complète

Dossier du moteur : la racine de ce dépôt.
Tout passe par `python3 engine.py <commande>`, lancé **depuis ce dossier**. Python standard (aucun paquet à installer), ffmpeg, et Node pour le dessin.

## 1. Ce que fait la chaîne

Des vidéos verticales (1080 × 1920) de **1 min 10 à 1 min 40**, en **dessin animé plat fait par code**, voix off en français à la **deuxième personne** (« tu »), sous-titres mot à mot, musique de fond. Aucune image générée par IA, aucun visage réel. Les mêmes vidéos partent sur YouTube Shorts et sur TikTok.

**But : chauffer l'algorithme. Trois signaux comptent : enregistrements, commentaires, partages en message privé à un ami.** Chaque vidéo doit en viser au moins deux.

L'utilisateur ne valide rien vidéo par vidéo : tout part sans lui, il regarde ses pages le soir et dit ce qu'il faut réadapter. Ne pas lui poser de questions pendant la production. **Une vidéo ratée se refait** : corriger la mise en scène ou le dessin, relancer `stills` puis `render`, et recommencer jusqu'à ce qu'elle soit propre. Si elle reste ratée après deux reprises, la jeter et faire un autre sujet à la place. Le but est qu'aucun créneau ne reste vide.

## 2. Logique des sujets et des scripts

- **Sujets qui retiennent n'importe quel humain** : l'amour et les ruptures (« comment récupérer ton ex juste après la rupture »), la mort et la fin du monde (« si le Soleil explosait »), les « et si… », le corps et le sommeil, la peur, l'argent, la psychologie de tous les jours, l'histoire vécue de l'intérieur (« pourquoi tu ne tiendrais pas 24 heures dans la Rome antique »). Test : un inconnu de 16 à 40 ans se sent concerné dès le titre, sans rien connaître au sujet.
- **Titre = la question que les gens se posent déjà**, à la deuxième personne. C'est aussi la **première phrase prononcée**, telle quelle.
- **Enregistrements** : donner une méthode en étapes numérotées (« étape une, deux, trois ») ou des faits qu'on voudra retrouver.
- **Partages** : la vidéo doit faire penser à quelqu'un de précis (l'ami qui vient de se faire quitter, la personne avec qui on passerait ses dernières minutes). La phrase de fin le dit.
- **Commentaires** : une question personnelle à laquelle on répond en un mot ou un chiffre (« tu as tenu combien de jours ? ») ou une affirmation qui se discute. Elle va dans la phrase de fin ou dans la légende.
- **Phrase de fin propre à chaque vidéo** : champ `cta_last` dans `episode.json` (la question ou l'invitation au partage). Le moteur ajoute toujours après elle **« Abonne-toi pour la prochaine vidéo. »** (réglage `cta_follow` de la bible) : ne jamais l'écrire soi-même ni l'enlever. Jamais « like ».

### Structure d'un script
1. **La question** (le titre), 20 mots au plus.
2. **« D'abord… » qui surprend** : la première réponse est contre-intuitive (« D'abord, rien. Absolument rien. », « Ne le fais pas. »).
3. **Le vrai mécanisme** : un fait sourçable qui explique (la lumière met 8 min 20 ; les zones du manque s'allument dans le cerveau).
4. **Les étapes ou la suite d'événements**, une idée par scène.
5. **Un retournement vers la fin** (« Bon. Respire. Voilà la bonne nouvelle… », « Dernière chose, la plus dure à entendre. »).
6. **Dernière phrase** courte (12 mots environ) qui laisse une image.
7. La phrase de fin (`cta_last`) puis « Abonne-toi pour la prochaine vidéo. » sont ajoutées toutes seules par le moteur dans la même prise de voix.

### Écriture
- Français parlé simple, comme à un ami. Phrases courtes. Présent ou conditionnel. Chiffres précis.
- **200 à 270 mots** hors phrase de fin (la voix dit environ 3 mots par seconde). La vidéo doit **dépasser une minute** : TikTok ne rémunère que les vidéos de plus d'une minute. Trois minutes maximum (limite d'un Short).
- Une scène = une à trois phrases, **8 à 10 secondes de voix au plus** (environ 30 mots). 12 à 15 scènes par vidéo.
- Pas de guillemets ni de tirets de dialogue (la voix et les sous-titres les rendent mal).
- **Faits vérifiables uniquement.** Dans le doute, écrire « certains », « d'après les chercheurs », ou retirer la phrase. Dire clairement ce qui est hypothétique.
- Conseils de vie : honnêtes et sains, jamais de manipulation, dire quand ça ne marche pas.
- Aucun appel à l'action dans le script lui-même (`check` bloque « abonne », « like », « en commentaire », « lien en bio »…).

### Modèles à lire avant d'écrire
Les 15 scripts de `exemples/scripts/` (surtout `ex-rupture`, `soleil-explose`, `rome-24h`, `sans-sommeil`). Ce sont des modèles : ne jamais les republier tels quels.

## 3. Fabriquer une vidéo, dans l'ordre

1. `python3 engine.py status .` et lire `series/savoir/sujets.md` : ne jamais refaire un sujet déjà traité.
2. `python3 engine.py new savoir <nom-court>` crée `episodes/<nom-court>/episode.json`. Le réécrire en entier sur le modèle ci-dessous.
3. Dessiner dans `cartoon/src/` les décors, costumes et objets qui manquent (partie 5).
4. `python3 engine.py check <nom-court>` : corriger tout ce qui est « BLOQUANT ».
5. `python3 engine.py voice <nom-court>` : la voix et le minutage mot à mot (facturé par ElevenLabs).
6. `python3 engine.py stills <nom-court> <t1,t2,…>` : une image par scène, prise vers 90 % de la scène (les temps viennent de `build/timing.json`). **Ouvrir et regarder vraiment chaque image.** Corriger ce qui est laid, hors cadre, superposé, illisible sur le fond, ou caché par les sous-titres (ils passent vers y = 1470), puis revérifier : une vidéo ratée se refait, elle n'est jamais publiée telle quelle ni abandonnée.
7. `python3 engine.py render <nom-court>` → `out/<nom-court>.mp4` et `out/post.txt`.
8. Publication : `python3 engine.py daily 12` (partie 7).
9. Cocher le sujet dans `sujets.md`.

Changer le texte après la voix oblige à relancer `voice`. Changer seulement la mise en scène : `render` suffit.

## 4. Le fichier episode.json

```json
{
  "series_slug": "savoir",
  "kind": "cartoon",
  "title": "Comment récupérer ton ex juste après la rupture",
  "mood": "tendre",
  "cta_last": "Enregistre cette vidéo pour le jour où tu craques. Et envoie-la à l'ami qui en a besoin.",
  "cta_shot": { "bg": "city", "cast": [ … ], "items": [ … ] },
  "scenes": [
    {
      "text": "Ne le fais pas. Chaque message que tu envoies maintenant confirme une seule chose à ton ex : partir était la bonne décision.",
      "shot": {
        "bg": "bedroom",
        "cast": [
          { "look": "hero", "x": 300, "face": "shock", "lookDir": 1 },
          { "look": "ex", "x": 820, "face": "smug", "flip": true, "on": "confirme", "from": "right" }
        ],
        "items": [
          { "type": "phone", "x": 560, "y": 600, "scale": 1.3 },
          { "type": "cross", "x": 560, "y": 600, "scale": 1.5, "on": "@start" }
        ],
        "titles": [ { "text": "STOP", "on": "@start", "y": 280 } ]
      }
    }
  ],
  "post": {
    "title": "Comment récupérer ton ex juste après la rupture",
    "tiktok": "Comment récupérer ton ex juste après la rupture. Tu as tenu combien de jours sans écrire ?",
    "description": "Le message de trois heures du matin, on l'a tous écrit. Voilà quoi faire à la place.",
    "hashtags": ["rupture", "ex", "couple", "amour", "psychologie"]
  }
}
```

### Règle d'or : tout mouvement est accroché à un mot
`"on": "mot"` fait apparaître l'élément quand ce mot **du texte de la scène** est prononcé ; `"off": "mot"` le retire. `"@start"` = début de la scène. `"mot#2"` = deuxième fois que le mot est dit. Les accents et la casse ne comptent pas ; un morceau de mot avec apostrophe ou trait d'union fonctionne (« urine » pour « l'urine »). `check` refuse un mot absent du texte. Jamais de temps tapé à la main.

### Repères de l'image (1080 × 1920)
- Le sol est à y = 1500. Les personnages se posent à y = 1560 par défaut ; leur tête arrive vers y = 900.
- Les sous-titres occupent la bande autour de y = 1470 : rien d'important entre 1350 et 1600.
- Les objets se placent entre y = 300 et 1250. Les gros mots dorés (`titles`) en haut, y = 230 à 560.
- La photo de profil et l'interface des applications mangent les bords : garder l'essentiel entre x = 120 et 960.

### `cast` (personnages)
`look` (voir la table `LOOKS` dans `cartoon/src/Char.tsx`), `x`, `y`, `scale` (1,25 par défaut ; 1,35 pour le personnage principal), `face`, `flip` (regarde vers la gauche), `lookDir` (-1, 0, 1 : direction des yeux), `seated`, `lying`, `armUp`, `on` / `off`, `from` (`"left"` ou `"right"` : entre en glissant), `faces` (liste de `{ "on": "mot", "face": "…" }` pour changer d'expression en cours de scène).
Expressions : `neutral, shock, sad, cry, angry, happy, disgust, scared, sleep, smug`.
Personnages disponibles : `hero` (le spectateur, pull bleu : c'est toujours lui le « tu »), `ex`, `friend`, `passerby` (modernes) ; `citizen, woman, worker, soldier, emperor, thief, old` (Rome).

### `items` (objets)
`type`, `x`, `y`, `scale`, `rot`, `text` (pour `bubble`, `label`, `calendar`, `phone`), `on` / `off`, `anim`.
Animations : rien = apparaît avec un rebond et flotte ; `drop` (tombe du haut), `roll` (traverse l'écran), `grow` (grossit en 2 s), `shake` (vibre), `fly` (descend sur 620 px), `drift` (dérive lentement).
Objets disponibles : `cross` (croix rouge, à poser sur un objet pour dire « non » ou « ça n'existe pas »), `question`, `check`, `bubble`, `label` (étiquette sombre à gros chiffres), `phone`, `heart`, `brokenheart`, `brain`, `calendar`, `dumbbell`, `coffee`, `zzz`, `sun`, `redgiant`, `boom`, `earth`, `earthburnt`, `moon`, `moonbright`, `wave`, `ray`, `flame`, `drop`, `splash`, `skull`, `bandage`, `coin`, `toothbrush`, `chocolate`, `tomato`, `bread`, `cheese`, `olives`, `amphora`, `sponge`, `pot`, `soap`, `oil`, `strigil`, `lamp`, `cart`.

### `bg` (décors)
Modernes : `bedroom` (chambre, nuit), `city`, `citynight`, `cafe`, `park`. Espace et catastrophe : `space`, `scorch` (ville en feu), `flash` (ciel blanc). Rome : `forum`, `street`, `night`, `room`, `tavern`, `latrine`, `baths`.

### `titles`
Un gros mot doré : `{ "text": "SILENCE", "on": "silence", "y": 280, "color": "#fff" }`. Un à quatre par vidéo, en majuscules, courts. La taille s'adapte à la longueur. Sur fond sombre, mettre `"color": "#fff"`.

### `zoom`
Chaque scène zoome doucement de 1 à 1,05. `"zoom": 1.0` pour une scène dans l'espace qui doit rester fixe.

### Bloc `post`
- `title` : 80 caractères au plus. `tiktok` : légende TikTok (sinon le titre) ; avec les hashtags elle doit tenir en **150 caractères**.
- `description` : une ou deux phrases, ton organique, peut finir par la question à commentaires.
- `hashtags` : **5 au maximum**, sans nom de marque.
- **Aucune mention d'IA nulle part** (ni écran, ni légende, ni hashtag). Aucune intention de vente, aucun « lien en bio ».

## 5. Dessiner de nouveaux décors, personnages et objets

Un nouveau sujet (pirates, île déserte, hôpital…) demande ses propres dessins. C'est le vrai travail d'une nouvelle vidéo, et la bibliothèque grossit à chaque fois.
- `cartoon/src/Bg.tsx` : ajouter un `case 'nom':` dans le `switch`. Formes SVG simples, contour `INK` épais (4 à 6), couleurs franches. Réutiliser `Sky`, `Cloud`, `Interior`, `Tower`, `Tree`, `Grass`, `Stars`, `Paving`.
- `cartoon/src/Items.tsx` : ajouter un `case`. Origine au centre de l'objet, environ 200 px à l'échelle 1.
- `cartoon/src/Char.tsx` : ajouter une ligne dans `LOOKS` (peau, cheveux, coiffure, couleurs, `kind` : modern, tunic, toga, soldier, cloak).
- `cartoon/src/Video.tsx` : le moteur de mise en scène (apparitions, animations, titres). N'y toucher que pour ajouter une animation.
- Vérifier que ça compile : `cd cartoon && npx tsc --noEmit --jsx react-jsx --skipLibCheck --esModuleInterop src/index.tsx`.
- Toujours contrôler avec `stills`. Un objet sombre sur fond sombre ne se voit pas : lui donner un contour clair.
- Jamais de logo, de marque ni de personnage existant.

## 5 bis. Le rendu : 10 styles graphiques

Réglage `look` de la bible (une chaîne = un style, c'est la DA du compte) ; un épisode peut l'imposer avec `"look"` dans episode.json.

| `look` | Style | Ce que ça donne |
|---|---|---|
| `flat` | 2D plat | le dessin animé de base, couleurs franches |
| `cine` | 3D ciné | même dessin, éclairé comme un film : lumière chaude, profondeur de champ, vignettage, grain |
| `lego` | Lego | **vraie 3D** : figurines Lego (tête jaune, plot, mains en C), murs en briques, sol à plots |
| `roblox` | Roblox | **vraie 3D** : personnages en blocs, banlieue, salon, ville, façon « histoire Roblox » |
| `baton` | Bonhomme bâton | bonshommes bâton sur une page de cahier, décor au crayon |
| `neon` | Croquis lumineux | traits dorés lumineux sur fond noir |
| `craie` | Tableau noir | dessin à la craie sur tableau vert, cadre en bois |
| `bd` | Bande dessinée | aplats de couleur, contours encre, trame de points, case |
| `pixel` | Pixel art | gros pixels, couleurs réduites, rétro |
| `minimal` | Trait minimaliste | trait noir fin sur blanc |

- **Cartoon 2D (`recit`) s'écrit aussi plan par plan** : dessin animé 2D à grosses têtes, séries de survie à choix, texte dessiné dans l'image. Tout est dans `styles/cartoon-2d/RECETTE.md`.
- **Roblox s'écrit autrement : plan par plan** (un lieu meublé, des personnages qui jouent, une caméra placée), avec des décors et des objets que tu inventes, et la vidéo sort accélérée en x1,25. Tout est dans `styles/histoires-roblox/RECETTE.md` (puis `DECORS.md` et `OBJETS.md`) : lis-la avant d'écrire, elle remplace les parties 4 et 5 pour ce style. Contrôle : `python3 engine.py stills <épisode>` sort une image par plan, en planches.
- Lego construit un monde 3D à partir du décor demandé (`shot.bg`) : banlieue (par défaut), intérieur (`room`, `bedroom`, `desk`, `kitchen`, `cafe`…), ville (`city`, `citynight`), espace (`space`), neige (`snowfield`), désert (`scorch`, `marsland`…), mer (`sea`, `island`…). Le soleil, la Terre, la Lune et les planètes sont en 3D ; les autres objets s'affichent en autocollants par-dessus.
- Les styles « trait » (`neon`, `craie`, `minimal`, `bd`) redessinent tous les décors dans leur style ; ils sont plus longs à monter (environ 5 fois le 2D plat).
- Essayer un style sans rien changer : `STORY_LOOK=lego python3 engine.py stills <épisode> 3,12` (Windows : `set STORY_LOOK=lego` puis la commande). Toujours vérifier le rendu avec `stills`.
- Prompts prêts à copier pour chaque style : `styles-graphiques/PROMPTS.md`, aperçus dans `styles-graphiques/`.

## 6. Voix et musique

- **Voix** : Simon, bibliothèque ElevenLabs, `voice_id` `mvhJVdVoTWVUtL4keT7W`, **vitesse 1,0**, stabilité 0,7, style 0,05 (dans `series/savoir/bible.json`). Ne pas changer de voix ni de vitesse sans demande de l'utilisateur. Une seule prise par vidéo ; ne jamais retraiter le son de la voix.
- **Contrôle de la voix** : la voix accroche parfois sur un mot (mot écrasé, mal articulé), ce qui casse l'attention. `voice` réécoute chaque prise avec la transcription d'ElevenLabs : mots qui ne collent pas au texte, mots dont la transcription doute, mots dits beaucoup trop vite. Il refait une prise (5 au plus) et garde la plus propre. S'il signale encore des mots douteux, réécrire la phrase concernée plus simplement (mot rare, sigle, nombre en chiffres, enchaînement difficile) puis relancer `voice`.
- **Musique de la vidéo** : `music/libre/`, morceaux libres de droits (8 fournis, quatre ambiances). Pour chaque vidéo, choisir le morceau selon l'ambiance et l'écrire dans episode.json : `"music": "libre/<fichier>"` et `"youtube_music": "libre/<fichier>"` (le même). Repères : `curieux-*` (histoire, faits étonnants), `tension-*` (fin du monde, « et si… », peur), `tendre-*` (amour, ruptures), `elan-*` (corps, argent, habitudes). Reliste le dossier avant de choisir : l'utilisateur peut y ajouter des morceaux. **Si la bible a un champ `musique`** (la musique de fond choisie par le client dans le studio), n'écris ni `music` ni `youtube_music` : le moteur met celle-là partout. **Jamais de musique du commerce dans la vidéo** : YouTube bloque dans le monde entier un Short de plus d'une minute qui en contient, et TikTok la coupe.
- **TikTok** (`"tiktok_music": "tiktok"`) : le moteur envoie une version **voix seule** (`out/<nom>-tt.mp4`) et TikTok pose lui-même, à l'envoi, un son de sa propre bibliothèque sous la voix (aucun souci de droits), au volume `tiktok_music_volume` (16 sur 100). Si la liste `tiktok_sounds` de la bible est remplie, le moteur prend ces sons à tour de rôle ; sinon il prend tout seul un son populaire de la semaine. Pour remplir la liste avec les sons préférés de l'utilisateur : ouvrir chaque lien de son, relever l'identifiant (le nombre à la fin de l'adresse `tiktok.com/music/...-<identifiant>`) et l'ajouter sous la forme `{"id": "...", "title": "..."}`. `python3 engine.py tt-sounds [mot]` liste les sons disponibles.
- Le moteur mesure le volume de chaque morceau et le règle tout seul sous la voix (`music_db` -12). Ne jamais modifier les fichiers de musique.

## 7. Publication et tournée quotidienne

- `python3 engine.py daily 12 test` : à blanc, montre ce qui partirait et à quelle heure. Rien ne part.
- `python3 engine.py daily 12` : monte les vidéos en attente, puis les **programme** aux créneaux de la bible : `slots` pour TikTok (heure de Paris), `youtube_slots` pour celles qui partent aussi sur YouTube (à la même heure). `daily` remplit les créneaux libres des 24 heures qui suivent son lancement, sans jamais en mettre deux sur le même. Un créneau déjà passé part tout de suite. Le compte rendu s'écrit dans `journal/<date>.txt`.
- Ne partent que les épisodes d'une série dont la bible porte `"auto": true`, sans `"hold": true`, qui passent `check`.
- `registry.json` note tout ce qui est parti : **jamais de doublon**. Un envoi raté sur une plateforme est retenté au lancement suivant.
- À la main : `yt-post <ep> private|public`, `tt-post <ep> private|public`, `tt-status <ep>`, `status .`.
- YouTube : API officielle, autorisation dans `accounts/` (`yt-connect main` une seule fois) ou, dans le cloud, par les variables `YT_*`. TikTok : service Upload-Post, clé et profil dans `.env` ou les variables d'environnement.

### Le rythme
Réglé par l'utilisateur dans la bible (5 vidéos par jour sur TikTok et 3 sur YouTube au départ). **Un compte neuf qui publie beaucoup d'un coup est freiné par TikTok** : monter progressivement (5 par jour la première semaine, puis 8, puis 12 si les vues suivent).

### La tournée (une vidéo par créneau libre)
0. **L'équipe d'analyse** : `python3 equipe.py service`. Si un GRAND POINT est dû (toutes les 72 h), suis `equipe/EQUIPE.md` avant d'écrire. Dans tous les cas, si `equipe/<série>/CAP.md` existe, ses consignes guident les sujets, les titres et les accroches de la tournée.
1. `status .` + `sujets.md` + `daily 12 test` : combien de vidéos attendent déjà et combien de créneaux sont libres.
2. Écrire ce qui manque pour remplir les créneaux, en variant les familles de sujets et les décors.
3. Pour chacune : `new`, script et mise en scène, dessins manquants, `check`, `voice`, `stills` regardés un par un, corrections.
4. Par paquets de 3 : `daily 12`, cocher les sujets, puis `bash cloud/sauver.sh` dans le cloud (sinon la session suivante reposterait les mêmes vidéos).
5. Compte rendu en cinq lignes : titres partis et heures, vidéos refaites et pourquoi, échecs d'envoi.
Une vidéo ratée se refait (ou on change de sujet) : aucun créneau ne doit rester vide. Ajouter de nouvelles idées dans `sujets.md` quand il en reste moins de 20.

### Limite d'envois YouTube
YouTube limite le nombre de vidéos qu'une chaîne neuve peut envoyer sur 24 heures (message « LIMITE YOUTUBE »). Ce n'est pas une panne : la vidéo part quand même sur TikTok, et `daily` réessaie YouTube au lancement suivant. La limite monte quand la chaîne est validée par téléphone (youtube.com/verify). Ne pas chercher à la contourner.

### Instagram (22/11/2026)
À chaque envoi TikTok public, la même vidéo part aussi en Reel sur Instagram, par le même profil Upload-Post, si un compte Instagram y est relié (sinon un simple avertissement, TikTok part quand même). `"instagram": false` dans la bible pour l'arrêter.

## 8. Règles fixes

- Ne jamais afficher, copier ni envoyer le contenu de `.env` ou du dossier `accounts/`.
- Aucune mention d'IA visible par un spectateur. Pas de label « contenu généré par IA ».
- 5 hashtags au plus. Ton organique. Aucune vente.
- Faits vérifiables. Rien de diffamatoire, de médical dangereux ou de manipulateur.
- Réponses à l'utilisateur : courtes, mots simples, le résultat d'abord.

## 9. Dépannage

| Message | Cause | Quoi faire |
|---|---|---|
| `ELEVENLABS_API_KEY manquante` | `.env` vide ou absent | coller la clé dans `.env` |
| `ElevenLabs 401` / `403` | clé fausse, ou forfait qui ne donne pas accès à la voix de bibliothèque ou à la musique | vérifier la clé et le forfait |
| `ElevenLabs Music 429` | plusieurs demandes en même temps | une à la fois |
| `le mot « x » n'est pas dans le texte` | un `on` / `off` vise un mot absent de la scène | choisir un mot présent |
| `trop court` | script trop court | ajouter une scène, pas du remplissage |
| `chaîne « main » non autorisée` | YouTube pas encore relié | `python3 engine.py yt-connect main` |
| `Google a répondu 401 / invalid_grant` | autorisation expirée ou retirée | refaire `yt-connect main` |
| `refusé par Upload-Post (403)` | forfait sans TikTok | passer au forfait payant |
| `aucune musique dans music/libre/` | dossier de musiques vide | remettre au moins un morceau libre de droits |
| `profil … inconnu` | mauvais `UPLOADPOST_PROFILE` | reprendre le nom exact du profil |
| Rendu : `Cannot find module` | dépendances absentes | `bash cloud/setup.sh` (cloud) |
| Image qui tremble, texte coupé | élément hors cadre ou trop grand | corriger `x`, `y`, `scale`, revoir avec `stills` |
