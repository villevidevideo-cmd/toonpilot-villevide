# Inventer un décor Roblox (n'importe lequel)

Une histoire Roblox peut se passer **n'importe où** : une salle de classe, un volcan, le fond de la mer, la Lune, une ville dans les nuages, un pays en bonbons. Si l'histoire a besoin d'un lieu qui n'existe pas encore, **tu l'inventes toi-même en écrivant sa fiche**. Tu ne touches jamais au code : le moteur construit le lieu à partir de la fiche.

Dix exemples complets sont dans `cartoon/banc/faire_decors.py` (classe, couloir, cave, rue, volcan, fond marin, Lune, nuages, bonbons, arcade). Pars d'un exemple proche et adapte-le.

## Le niveau de finition (la règle la plus importante)

Un décor doit être **fini**, jamais bâclé : un café, c'est un vrai café ; une ville, c'est une vraie ville. Le moteur sait construire de **vrais bâtiments** et une **vraie rue**. Les règles :

1. **Une scène en ville = l'objet `rue`.** Un seul objet pose toute la rue : chaussée marquée, deux trottoirs, des commerces et des immeubles des deux côtés, lampadaires, arbres, bouche d'incendie, poubelle, boîte aux lettres, feu, arrêt de bus, voitures garées, et la ville au loin. La nuit, tout s'allume tout seul (fenêtres, vitrines, enseignes).
2. **Un bâtiment = un bâtiment prêt**, jamais une grande `boite` avec une pancarte dessus. `check` le signale (« grande boîte nue »). Pareil pour un véhicule ou un gros objet de l'histoire (camion de pompiers, tour, stand) : construis-le en détail dans `modeles` (carrosserie, roues, vitres, enseigne), jamais une boîte de couleur.
5. **Rien de haut dans le champ de la caméra** : arbres, lampadaires, boîtes aux lettres et voitures se posent sur les côtés, jamais entre la caméra et les personnages (un objet collé à la caméra devient une tache géante).
3. **Un intérieur se reconnaît et se remplit** : ses meubles signature (le `comptoir` d'un café, avec machine et vitrine à gâteaux), puis les murs habillés (`fenetre`, `cadre`, `menu`, `etagereMurale`), puis les lampes (`suspension`, `plafonnier`).
4. **Aucun plan devant un mur nu ou un horizon vide.** Dehors, hors de la ville : `horizon` (la ville au loin, tout autour), des arbres, des collines.

### La rue

```json
{ "ville": { "ciel": ["#6fb1ee", "#e3f1ff"], "brume": ["#d5e6f7", 30, 110], "sol": { "c": "#8fcf70" }, "nuages": true,
    "objets": [ { "t": "rue", "txt": "WIDE AWAKE COFFEE|CITY HALL|TOYS|BAKERY|BANK" },
                { "t": "panneau", "p": [-2.6, 0, -1.2], "txt": "NO|LYING", "c": "#e3342b", "encre": "#ffffff" } ] } }
```

- `txt` = les enseignes, séparées par `|`. La 1re est **au centre, juste derrière les personnages**, puis à droite, à gauche, etc. Les 5 premières sont de ce côté-ci, les suivantes sur le trottoir d'en face. Les emplacements restants sont remplis tout seuls (boutiques et immeubles variés).
- **Le nom choisit le bâtiment** : COFFEE → un café avec terrasse ; BAKERY → une boulangerie ; MARKET → une épicerie avec ses cageots ; PIZZA, DINER, BURGER → un restaurant ; BANK → une banque à colonnes ; CITY HALL → la mairie ; SCHOOL, HOSPITAL, POLICE, CINEMA, HOTEL, LIBRARY, FACTORY → le bâtiment correspondant. Tout autre nom → une boutique à cette enseigne.
- **Les repères** : la rue va de gauche à droite. Le centre `[0, 0, 0]` est sur le trottoir : les personnages jouent **devant les devantures** (à `z = -3,6`). La bordure du trottoir est à `z = 2,4`, la chaussée va de `z = 2,4` à `10,4`. La caméra se pose sur la chaussée (`z` de 3 à 10) et regarde vers les boutiques. Chaque bâtiment fait 6,4 de large : le 2e est centré sur `x = 6,4`, le 3e sur `x = -6,4`.
- Pour une vue en enfilade : caméra en `[-11, 2.4, 3.4]` qui regarde `[6, 2.2, -1]`.
- La même rue de nuit : recopie la fiche avec `"lumiere": "nuit"`, un ciel sombre, `"etoiles": true`, et une `lumiere` près des personnages.
- Ajoute par-dessus ce qui raconte la règle : `panneau`, `pancarte`, compteur, objet inventé.

### Les bâtiments prêts

Tous se posent **par le milieu de leur façade** (`p`), la façade vers la caméra ; `rot: [0, 180, 0]` pour les retourner. `txt` = l'enseigne, `c` = la couleur du commerce (store, bandeau, porte), `c2` = la couleur des murs, `n` = le nombre d'étages, `r` = la largeur.

- Commerces : `boutique`, `cafe` (terrasse, parasol, ardoise, grande tasse sur le toit), `restaurant`, `boulangerie`, `epicerie`.
- Bâtiments publics : `banque`, `mairie`, `bibliotheque`, `hopital`, `police`, `ecoleBat`, `cinema`, `hotel`.
- `usine` : briques, toit en dents de scie, cheminées qui fument, portail, cuve. `txt` = le nom sur sa façade.
- `maison`, `immeuble`, `gratteCiel` (`h` = sa hauteur) : eux se posent par leur centre.

### Le mobilier de rue et l'intérieur

- Rue : `route`, `trottoir`, `passage` (piéton), `lampadaire`, `arbreVille`, `bouche` (d'incendie), `poubelle`, `boiteLettres`, `feuRouge`, `stop`, `plot`, `arretBus`, `fontaine`, `jardiniere`, `horizon`.
- Café, restaurant, boutique : `comptoir` (`r` = sa longueur ; machine à café, vitrine à gâteaux et caisse comprises), `tabouret`, `bistro` (une table ronde et deux chaises), `banquette`, `parasol`, `ardoise` (`txt`), `menu` (au mur, `txt`), `vitrine`, `machineCafe`.
- Fête foraine : `stand` (`txt` = son enseigne, `c` = sa couleur), `chapiteau`, `grandeRoue` (elle tourne), `fanions` (une guirlande, `r` = sa longueur).
- Murs et plafond : `fenetre` (on voit la ville dehors, avec ses rideaux), `porte`, `cadre`, `etagereMurale`, `suspension`, `plafonnier`.

Un café complet, à recopier :

```json
{ "cafe": { "piece": { "l": 11, "p": 9, "h": 3.6, "mur": "#f3e3c8", "sol": "#c98d50", "solMotif": "damier", "sol2": "#f4f1ea" }, "objets": [
    { "t": "comptoir", "p": [-1.5, 0, -3.2], "r": 5 }, { "t": "menu", "p": [-1.5, 2.6, -4.44], "txt": "MENU|COFFEE  $2|DONUT  $1" },
    { "t": "etagereMurale", "p": [2.6, 2.3, -4.46] }, { "t": "etagereMurale", "p": [-4.6, 2.3, -4.46] },
    { "t": "rangee", "p": [-3, 0, -2.2], "n": 4, "pas": [1, 0, 0], "de": { "t": "tabouret" } },
    { "t": "bistro", "p": [3.4, 0, -0.6] }, { "t": "bistro", "p": [3.6, 0, 2.0] }, { "t": "banquette", "p": [-5.1, 0, 1.2], "rot": [0, 90, 0], "r": 3 }, { "t": "bistro", "p": [-3.9, 0, 1.2] },
    { "t": "fenetre", "p": [5.46, 1.9, -0.6], "rot": [0, -90, 0] }, { "t": "fenetre", "p": [5.46, 1.9, 2.2], "rot": [0, -90, 0] },
    { "t": "cadre", "p": [-5.46, 2.3, -1.8], "rot": [0, 90, 0] }, { "t": "cadre", "p": [-5.46, 2.3, -0.4], "rot": [0, 90, 0], "c": "#2f7fd0" },
    { "t": "suspension", "p": [-3, 3.1, -3] }, { "t": "suspension", "p": [0, 3.1, -3] }, { "t": "suspension", "p": [3.4, 3.1, 0.6] },
    { "t": "plante", "p": [4.8, 0, -3.8], "s": 2.4 }, { "t": "porte", "p": [4, 0, -4.44] } ] } }
```

Le serveur se place **derrière** le comptoir, entre la machine et la vitrine (`x = -2.3, z = -3.9` ici), jamais derrière la vitrine : elle le cacherait.

## Les 6 lieux déjà prêts

`ecole`, `magasin`, `bain` (avec un vrai miroir), `chambre`, `cuisine` (le soir, à la bougie), `jardin`. Tu écris juste leur nom dans `"lieu"`. Pour tout le reste, tu écris une fiche.

## La fiche d'un décor

Un décor se range dans `"decors"`, en haut du fichier, sous un nom que tu choisis. Chaque plan le désigne ensuite par ce nom dans `"lieu"`.

```json
{ "decors": { "volcan": { "ciel": ["#2a0f14", "#b8402a"], "sol": { "c": "#3a2c2a" }, "lumiere": "lave", "objets": [ ... ] } },
  "plans": [ { "lieu": "volcan", "cam": { ... }, "persos": [ ... ] } ] }
```

| Champ | Ce que c'est |
|---|---|
| `ciel` | 2 couleurs : le haut du ciel, puis l'horizon. |
| `brume` | `[couleur, début, fin]` : le lointain se fond dans cette couleur (profondeur, eau, chaleur). |
| `sol` | `{ "c": couleur, "motif": ..., "c2": 2e couleur, "rep": 30 }`. Écris `false` s'il n'y a pas de sol (îles dans le ciel). |
| `piece` | À la place de `sol`, pour un intérieur : `{ "l": largeur, "p": profondeur, "h": hauteur, "mur": couleur, "motif": ..., "mur2": ..., "sol": couleur, "solMotif": ..., "sol2": ..., "plafond": couleur }`. |
| `lumiere` | L'ambiance : `jour`, `aube`, `interieur`, `soir` (bougie), `nuit`, `neon`, `lave`, `eau`, `espace`. |
| `nuages`, `etoiles` | `true` pour en mettre dans le ciel. |
| `objets` | La liste de tout ce qu'il y a dans le lieu (voir plus bas). |

Les motifs : `damier`, `rayures`, `rayuresH`, `briques`, `dalles`, `parquet`, `pois`.

## Les repères

- Les personnages vivent autour du centre `[0, 0, 0]`. `x` va vers la droite, `z` vers la caméra, `y` vers le haut. Une unité vaut à peu près un demi-personnage : un personnage mesure 2,3 de haut.
- Laisse libre la zone où jouent les personnages (2 à 3 unités autour du centre). Mets le décor derrière et sur les côtés.
- Un intérieur de `"l": 10, "p": 9` a ses murs à `x = ±5` et `z = ±4,5`.
- **Remplis** : un lieu réussi a 14 à 30 objets (la `rue` en vaut 60 à elle seule). Même en gros plan, il doit toujours y avoir quelque chose derrière le personnage.

## Les objets

Chaque objet s'écrit `{ "t": type, "p": [x, y, z], ... }`. Tous acceptent `c` (couleur), `c2` (2e couleur), `s` (taille : un nombre ou `[x, y, z]`) et `rot` (rotation en degrés, `[x, y, z]`).

**Les formes de base**, pour construire ce qui n'existe pas :

| Type | Réglages |
|---|---|
| `boite` | `s: [largeur, hauteur, profondeur]`, `r` (arrondi des coins) |
| `cylindre` | `r` (rayon du bas), `r2` (rayon du haut), `h` (hauteur) |
| `sphere` | `r`, et `s: [x, y, z]` pour l'aplatir ou l'étirer |
| `cone` | `r`, `h` |
| `tore` | `r` (rayon de l'anneau), `r2` (épaisseur) |
| `sol` | une plaque de couleur au sol (route, tapis, flaque) : `s: [largeur, 1, longueur]` |
| `pancarte` | un texte : `txt`, `c` (fond), `encre`, `s: [largeur, hauteur, 1]`. `|` dans le texte = retour à la ligne. |
| `lumiere` | une lampe invisible : `c`, `lum` (force), `portee` |

Sur une forme de base : `motif` + `rep`, `emi` (elle brille, de 0,5 à 2), `op` (transparence, de 0 à 1), `anim` (`flotte`, `tourne`, `pulse`).

**Les objets prêts** (posés au sol, à taille réelle) :

- Nature : `arbre`, `sapinVert`, `palmier`, `buisson`, `rocher`, `montagne`, `colline`, `volcan`, `nuage`, `ile` (île volante), `fleurs`, `feuilles`, `champignon`, `cristal`, `corail`, `algue`, `neige`.
- Bâtiments : tous ceux de « Les bâtiments prêts » plus haut, et `tour`, `chateau`, `tente`, `colonne`, `arche`, `pont`, `escalier`, `cloture`.
- Meubles : `table`, `chaise`, `lit`, `canape`, `bureau`, `pupitre`, `tableau` (`txt` = ce qui est écrit dessus), `casier`, `etagere`, `banc`, `tapis`, `lampe`, `lampadaire`, `horloge`, `plante`, `ecran` (`txt`), `frigo`, `baignoire`, `trone`.
- Objets : `coffre`, `tonneau`, `caisse`, `cadeaux`, `sapin` (de Noël), `panneau` (`txt`), `voiture`, `bus`, `fusee`, `ovni`, `portail` (magique), `feu`.
- Gourmandises : `sucette`, `bonbon`, `gateau`, `glace`, `donut`.
- Ciel et éléments : `planete`, `lune`, `soleil`, `arcenciel`, `bulles`, `poisson`, `lave` et `eau` (`s: [largeur, 1, longueur]`).

Un type inconnu est simplement ignoré : la vidéo sort quand même. Si un objet te manque, **construis-le** avec un `groupe` de formes de base.

**Pour multiplier sans tout écrire :**

```json
{ "t": "semis", "n": 14, "zone": [-9, -9, 9, 6], "ech": [0.6, 2.2], "de": { "t": "rocher", "c": "#4f4340" } }
{ "t": "rangee", "p": [-2.6, 0, -1.4], "n": 3, "pas": [2.6, 0, 0], "de": { "t": "pupitre" } }
{ "t": "cercle", "n": 8, "r": 5, "de": { "t": "colonne" } }
{ "t": "groupe", "p": [3, 0, -2], "enfants": [ { "t": "boite", ... }, { "t": "cone", ... } ] }
```

`semis` jette `n` copies au hasard dans une zone `[x1, z1, x2, z2]`, de tailles variées. `rangee` les aligne, `cercle` les met en rond, `groupe` assemble plusieurs formes en un seul objet.

## Les règles

1. **Le lieu sert l'histoire.** Chaque phrase a son image : si l'histoire dit « la cave », on voit une cave.
2. **Un lieu se reconnaît en une demi-seconde.** Mets d'abord les 3 ou 4 objets qui le signent (le tableau et les pupitres pour une classe), puis remplis.
3. **Des couleurs franches**, pastel et saturées de jour ; la nuit et les lieux sombres restent lisibles grâce à une lampe, un feu ou un cristal.
4. **Écris les textes du décor** : pancartes, enseignes, tableau. Jamais de vraie marque.
5. **Regarde les images de contrôle** avant de monter. Si un objet cache un personnage ou si le fond est vide, corrige la fiche.

## Objets sur mesure et accessoires

Pour fabriquer un objet qui n'existe pas (réel ou inventé), le réutiliser partout, le mettre dans la main d'un personnage ou l'accrocher sur lui : lis `OBJETS.md`, dans ce dossier.
