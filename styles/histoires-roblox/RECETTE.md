# La recette des histoires Roblox (tirée de 2 vidéos de référence qui cartonnent)

Lis ce fichier en entier avant d'écrire une vidéo Roblox. Il prime sur la structure générale de `METHODE.md` pour ce style.

## L'histoire

**La voix : un enfant qui raconte SA ville, à la première personne.** Il a un prénom (« Moi, c'est Eli »), une vie normale, une famille. Il y a souvent un **rival nommé** (« Brayden ») : le gamin qui a tout, qui se moque, et qui finit puni par sa propre règle.

**La structure, toujours la même :**
1. **La règle**, dans la première phrase : « Dans cette ville, chaque fois que tu demandes des pièces pour ton jeu, tes parents prennent un an. »
2. **3 à 5 exemples rapides et drôles** de la règle dans la vie de tous les jours, une phrase chacun, avec un chiffre ou une image précise : « La sortie de l'école ressemble à une maison de retraite. » « Sa barbe touche le sol. Son père a 104 ans. »
3. **Le narrateur et son enjeu** : pourquoi la règle le touche, lui (« Moi ? Je n'ai jamais demandé. Ma mère a 35 ans. C'est pour ça que j'ai encore le skin par défaut. »).
4. **L'événement avec une limite de temps** : « Mais aujourd'hui, c'était le Black Friday. Jusqu'à minuit. » / « Hier, à 15 h… »
5. **L'escalade**, chiffrée : des répliques courtes entre guillemets (« Maman, s'il te plaît ? » + 1, + 2, + 10), des chiffres qui grimpent (200 fois, 304 ans).
6. **Le retournement** :
   - comédie : le narrateur trouve une solution maline qui retourne la règle (les parents trop vieux pour porter leurs sacs → il fait les petits boulots, 5 $ le service) ;
   - frisson : la règle se retourne contre lui (le reflet qui sourit, la voix derrière la porte).
7. **La chute** : le rival puni par sa propre règle (« Devine qui Brayden paie pour ratisser ? Moi. En pièces du jeu. »), puis une question directe au spectateur (« Et toi, tu as demandé combien de fois cette semaine ? ») ou une fin ouverte qui fait frissonner.

**Le style d'écriture :**
- Phrases très courtes : 2 à 8 mots. Une idée par phrase. Beaucoup de « Moi ? », « Personne. », « Juste parce que. ».
- Des chiffres partout (âges, prix, compteurs, heures) : ce sont eux qui s'affichent à l'écran.
- Le vocabulaire des enfants qui jouent en ligne, sans citer de marque : les pièces du jeu, le skin par défaut, les objets rares, les soldes, le serveur, l'école, le centre commercial.
- Le moteur accélère la voix en x1,25 : n'écris pas « vite », écris court. Comédie : phrases qui s'enchaînent. Frisson : des phrases isolées (« Trois coups. »), qui laissent un silence.
- Entre 70 et 110 secondes **une fois la vidéo accélérée en x1,25** : écris 280 à 380 mots.

## L'image (ce que le moteur doit rendre)

- **Plein jour, couleurs pastel et saturées**, lumière douce, ombres douces. Les scènes de frisson : intérieur de nuit, lumière chaude d'une bougie ou d'une lampe torche.
- **Un changement de plan toutes les 1 à 2 secondes**, jamais plus de 3 secondes sur le même plan. Varier : gros plan sur un visage, plan de foule, par-dessus l'épaule, contre-plongée, vue subjective.
- **Beaucoup de personnages** à l'écran quand l'histoire parle de « tout le monde ».
- **Des personnages Roblox détaillés** : cheveux en volume (mèches, pics, carré), accessoires (bonnet à pompon, lunettes rondes), vêtements à motifs (rayures, pull de Noël, sweat avec un mot écrit, étoile), visages expressifs (grands yeux brillants, joues roses, dents).
- **Des décors riches et reconnaissables** : rue avec vitrines et jardinières, école, centre commercial avec pancartes (« SOLDES », « ÉPUISÉ »), salle de bain à carreaux, chambre d'enfant, salle de classe, cuisine, cave. Des objets partout (horloge, plantes, canards, miroirs, bougies, feuilles mortes).
- **Des textes dans le décor** : pancartes de magasin, écrits sur la buée d'un miroir.

## Les incrustations (ce qui s'ajoute par-dessus l'image)

- **Les sous-titres : UN SEUL mot à la fois**, grand, police ronde et grasse, blanc ou jaune avec un contour noir épais, au milieu de l'écran (vers 60 % de la hauteur). Les mots forts prennent une couleur : rouge pour un danger ou un chiffre qui monte, vert pour l'argent ou une réussite, jaune pour un nom.
- **Des compteurs au-dessus des têtes** (âge, nombre de demandes), avec « +1 », « +200 » en rouge quand ça monte.
- **Des étiquettes de prix** vertes à coins arrondis (« 20 $ », « 1 795 $ », « 2 150 $ ✓ »).
- **Des onomatopées de BD** (« POUF ! », « POP ! ») avec un petit nuage, au moment de l'action.

## Comment l'écrire dans `episode.json`

Une vidéo Roblox s'écrit **plan par plan**. Un plan = **un lieu meublé + des personnages qui jouent + une caméra placée**. Chaque phrase de l'histoire a sa propre image, comme dans les références : si la voix dit « la cave », on voit une cave ; si elle dit « il ouvre la porte », on voit la porte s'ouvrir.

**La vidéo sort accélérée en x1,25, l'image comme le son** (c'est le rythme de ces Shorts). Le moteur le fait tout seul. Conséquences pour toi :
- Le script est plus long que pour un dessin animé : **280 à 380 mots**. `check` affiche la durée de la vidéo accélérée : elle doit dépasser 67 secondes.
- Un plan dure **1,2 à 1,6 seconde dans la vidéo**, soit **un plan tous les 4 à 6 mots**. Une vidéo compte donc 55 à 85 plans. `check` te prévient si un plan traîne.

### Le squelette

```json
{
  "series_slug": "...", "look": "roblox", "title": "...",
  "acteurs": {
    "leo": { "look": "garcon", "cheveux": "#6b4226", "haut": "#2f6fd0", "taille": 0.86 },
    "mia": { "look": "fille", "cheveux": "#a8452a", "coupe": "long", "haut": "#f08ab0" }
  },
  "decors":  { "rue": { ... } },
  "modeles": { "horloge9": { ... } },
  "scenes": [
    { "text": "Dans cette ville, chaque nuit, quelqu'un frappe à toutes les portes. Et tu ne dois jamais ouvrir.",
      "plans": [
        { "lieu": "rue", "cam": { "pos": [0.6, 3.4, 10], "to": [0, 1.2, -12], "fov": 64, "pos2": [0.3, 2.2, 7.5] },
          "persos": [ { "qui": "frappeur", "x": 0.3, "z": -9, "pose": "marche", "va": [0.3, -5.5] } ] },
        { "on": "quelqu'un", "lieu": "rue", "cam": { "pos": [-2.4, 1.5, -2.6], "to": [-3.8, 1.7, -6.3], "fov": 50 },
          "persos": [ { "qui": "frappeur", "x": -3.2, "z": -6.1, "rot": -90, "pose": "salue" } ], "impact": "TOC" },
        { "on": "Et", "lieu": "entree", "cam": { "pos": [0.7, 1.55, -1.5], "to": [0.15, 1.62, -2.9], "fov": 40 },
          "persos": [ { "qui": "leo", "x": 0.15, "z": -2.9, "rot": 12, "pose": "non", "expr": "peur", "sueur": true } ] }
      ] }
  ],
  "cta_plans": [ { "lieu": "entree", "cam": { ... }, "persos": [], "vide": true } ],
  "post": { ... }
}
```

- `scenes` : une scène = une ou deux phrases de la voix (`text`), avec ses `plans`.
- **Le premier plan d'une scène commence avec elle. Les suivants commencent sur un mot du texte** : `"on": "quelqu'un"`. Pour la 2e fois qu'un mot revient dans la scène : `"on": "toc#2"`. Jamais de temps tapé à la main.
- `acteurs` : les personnages de l'histoire, décrits **une seule fois**. Dans un plan, `"qui": "leo"` le reprend tel quel ; tu ajoutes seulement sa place et son jeu. Un personnage qui change (un manteau noir, des cheveux blancs) est un 2e acteur (`"leoNoir"`).
- `decors` : les lieux que tu inventes (`DECORS.md`). `modeles` : les objets que tu fabriques (`OBJETS.md`).
- `cta_plans` : les plans de la phrase de fin (ajoutée par le moteur). Sans eux, le dernier plan reste à l'écran.
- Un plan qui ne redonne ni `lieu` ni `persos` garde ceux du plan d'avant : pratique pour changer seulement de cadrage.
- Pas de `shot`, pas de `image_prompt`, pas de `music` : rien de l'ancien format.

### Un plan

| Champ | Ce que c'est |
|---|---|
| `lieu` | Un lieu prêt (`ecole`, `magasin`, `bain`, `chambre`, `cuisine`, `jardin`) ou le nom d'un décor de `decors`. |
| `cam` | `pos` (où est la caméra), `to` (ce qu'elle regarde), `fov` (angle : 34 à 42 = gros plan, 46 à 56 = plan moyen, 58 à 70 = plan large). En option : `pos2` / `to2` (elle se déplace pendant le plan), `suit: 0` (elle suit le 1er personnage qui marche), `roulis: 5` (penchée, pour l'inquiétude), `secousse: 0.03` (elle tremble : un choc, un cri). |
| `persos` | Les personnages du plan (voir plus bas). `[]` avec `"vide": true` pour un plan sans personne (une horloge, un lit vide). |
| `foule` | Des figurants : `{ "n": 10, "zone": [x1, z1, x2, z2], "ages": [38, 80] }`. |
| `impact` | Un mot de BD qui claque en bas de l'image : `"TOC TOC"`, `"POUF"`, `"JAMAIS"`. 3 mots au plus. |
| `flash` | Un éclair au début du plan : `"rouge"` (danger) ou une couleur (`"#ffffff"` : révélation, disparition). |
| `pancartes` | Les textes des lieux prêts (ex. magasin : `{ "enseigne": "SOLDES" }`). |

### Un personnage

`{ "qui": "leo", "x": 0.15, "z": -2.9, "rot": 12, "pose": "non", "expr": "peur" }`

- **Sa place** : `x` (droite), `z` (vers la caméra). `rot` : 0 = face à la caméra d'un plan classique (il regarde vers `z` positif), 90 = tourné vers la droite, 180 = de dos. `taille` : 1 = adulte, 0,85 = enfant de 12 ans, 0,65 = petit.
- **Son look** : un look prêt (`eli`, `eliPyjama`, `maman`, `papa`, `papi`, `papi2`, `mamie`, `mamie2`, `mamie3`, `dame`, `dame2`, `fille`, `garcon`, `enfant`, `rival`, `noob`), que tu ajustes : `peau`, `cheveux`, `coupe` (`court`, `pics`, `carre`, `long`, `chignon`, `papi`, `volume`, `bonnet`, `chauve`), `haut`, `bas`, `motif` (`uni`, `rayuresV`, `rayuresH`, `etoile`, `coeur`, `carreaux`, `capuche`, `gilet`, `tablier`, `noel`), `lunettes` (`true`), `barbe` (une couleur : `"#f4f4f6"`). Les membres d'une même famille ont la même `peau`.
- **Sa pose** : `debout`, `marche`, `court`, `assis`, `salue`, `pointe`, `tient`, `porte`, `brasLeves`, `sursaut`, `tremble`, `penaud`, `crie`, `non`, `oui`, `rit`, `danse`, `hausse`, `croise`, `reflechit`, `supplie`, `frotte`, `canne`, `deambulateur`, `rateau`. Frapper à une porte : `salue`, tourné vers la porte.
- **Son visage** : `expr` = `neutre`, `sourire`, `joie`, `rire`, `smirk`, `choc`, `peur`, `cri`, `triste`, `pleure`, `colere`, `mefiant`, `nerveux`, `plisse`, `dort` (yeux fermés). `parle: true` s'il parle. `sueur`, `larmes`. `regard: [x, y]` (de -1 à 1), `teteY: 40` (il tourne la tête).
- **Il se déplace** : `"va": [x, z]` (avec `marche` ou `court`).
- **Il change pendant le plan** : `"jeu": [ { "a": 0.5, "expr": "choc", "pose": "sursaut" } ]` (à la moitié du plan). `cheveux2`, `peau2` : la couleur à la fin du plan (il pâlit).
- **Un compteur au-dessus de sa tête** : `"tags": ["35", "36|+1"]` (les valeurs défilent pendant le plan ; ce qui suit `|` s'affiche en rouge). `prix: "20 $"` : une étiquette verte.
- **Objets et accessoires** : `objet`, `accessoires` (voir `OBJETS.md`).

### Les repères pour cadrer

Un adulte mesure 2,3 de haut : sa tête est vers `y = 1,95` (un enfant de taille 0,86 : 1,65).

| Cadrage | Caméra |
|---|---|
| Gros plan sur un visage | à **1,4 à 1,8** de la tête, à sa hauteur, `fov` 36 à 42. Jamais à moins de 1,2 : on ne voit plus qu'un œil. |
| Gros plan sur quelqu'un qui baisse la tête (`penaud`, `dort`) | caméra **0,4 à 0,5 plus bas** que sa tête, sinon on ne voit que ses cheveux |
| Plan moyen (1 ou 2 personnages) | à 2,5 à 4, hauteur 1,5, `fov` 46 à 56 |
| Plan large (le lieu) | à 6 à 10, hauteur 1,5 à 4, `fov` 58 à 70 |
| Contre-plongée (menace) | caméra basse (`y` 0,7 à 1), qui regarde vers le haut |
| Deux personnages face à face | caméra sur le côté, à 3 ou 4, à mi-chemin entre eux |

### Les règles de mise en scène

1. **On voit les visages.** Tourne le personnage vers la caméra (au moins de trois quarts). Un personnage de dos, c'est rare et voulu (il frappe à une porte, il s'en va) : écris alors `"dos": true`.
2. **Varie à chaque plan** : large, gros plan, plan moyen, contre-plongée, caméra qui avance. Jamais deux plans de suite avec le même cadrage.
3. **Le plan montre le mot.** « Neuf heures » : l'horloge. « Son lit était vide » : le lit. « Il pleure » : ses larmes en gros plan.
4. **Un personnage reste le même** d'un plan à l'autre (`acteurs`), à la même place tant que la scène ne bouge pas.
5. **Dans un intérieur, la caméra reste dans la pièce** (les murs sont à `x = ±l/2`, `z = ±p/2`).
6. **La nuit reste lisible** : une lampe, un lampadaire, une fenêtre allumée près de l'action.
7. **Les sous-titres** sont posés par le moteur, un mot à la fois. Pour colorer des mots : `"sub_colors": { "jamais": "rouge", "Mia": "jaune", "libre": "vert" }` en haut du fichier.

### Vérifier (obligatoire avant de monter)

1. `python3 engine.py check <ep>` : il contrôle chaque plan (mot introuvable, lieu ou pose inconnus, caméra trop près, personnage de dos, plan trop long). Corrige jusqu'à « tout est bon ».
2. `python3 engine.py stills <ep>` (après `voice`) : il sort **une image par plan**, rangées par planches de 12 dans `episodes/<ep>/build/stills/planche_01.jpg`, `planche_02.jpg`… Chaque image porte le numéro du plan et son mot. **Ouvre toutes les planches et regarde chaque image** : un visage coupé, un personnage caché par un autre, un écran presque noir, un décor vide se corrigent dans `episode.json` (déplace la caméra ou le personnage), puis relance `stills`.
3. Seulement ensuite : `python3 engine.py render <ep>`.

## Les décors

L'histoire peut se passer n'importe où. Six lieux sont prêts (école, magasin, salle de bain, chambre, cuisine, jardin) ; pour tout autre lieu, même le plus fou (volcan, fond de la mer, Lune, ville dans les nuages…), **invente-le en écrivant sa fiche** : lis `DECORS.md`, dans ce dossier.

## Les objets et les accessoires

Si l'histoire a besoin d'un objet ou d'un accessoire (une couronne, une lampe torche, un dragon, une tirelire géante…), il existe : une quarantaine d'accessoires sont prêts, et tu fabriques tout le reste en écrivant sa fiche. Lis `OBJETS.md`, dans ce dossier. N'en mets que si ça sert l'histoire.
