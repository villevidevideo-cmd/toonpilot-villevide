# Objets et accessoires Roblox (n'importe lesquels)

Si l'histoire a besoin d'un objet ou d'un accessoire, **il existe**. Soit il est déjà prêt, soit tu le fabriques toi-même en écrivant sa fiche, qu'il soit réel (une guitare, un hamburger) ou inventé (un dragon, une machine à remonter le temps). Tu ne touches jamais au code.

Des exemples complets sont dans `cartoon/banc/faire_objets.py` : robot, dragon, guitare, hamburger, tirelire, machine à remonter le temps, arbre à billets, téléphone géant, et des personnages avec accessoires.

**N'en mets que si ça sert.** Un accessoire raconte quelque chose (la couronne du rival, le sac à dos de l'écolier, la lampe torche dans la cave). Sans raison, le personnage reste simple.

## Les accessoires prêts

Dans un personnage : `"accessoires": ["couronne", "cape"]`. Pour changer la couleur : `{ "t": "cape", "c": "#2f7fd0" }` (`c2` pour la 2e couleur).

| Où | Accessoires |
|---|---|
| Sur la tête | `couronne`, `casquette`, `chapeau` (haut-de-forme), `chapeauPaille`, `casqueAudio`, `casqueChantier`, `bandeau`, `aureole`, `cornes`, `oreillesChat` |
| Sur le visage | `lunettesSoleil`, `masque`, `moustache`, `nezRouge` |
| Au cou | `collier`, `echarpe` |
| Sur le torse | `cravate`, `noeud` (papillon), `badge`, `sac` (en bandoulière) |
| Dans le dos | `sacADos`, `cape`, `ailes` |
| À la taille | `ceinture` |
| Au poignet gauche | `montre` |
| Dans la main gauche | `bouclier` |
| Dans la main droite | `epee`, `baguette` (magique), `ballon`, `telephone`, `livre`, `lampeTorche` (elle éclaire vraiment), `parapluie`, `micro`, `valise`, `trophee`, `drapeau`, `billets` |

Les lunettes de vue se règlent à part : `"lunettes": true`.

## Ce que la main tient

`"objet"` met un objet dans la main droite (`"mainG": true` pour la gauche). Donne-lui une pose qui tient : `"pose": "tient"` ou `"porte"`.

- Un nom : `"objet": "bougie"`, `"cadeau"`, `"bocal"`, `"sacs"`, ou n'importe quel accessoire de main (`"epee"`, `"telephone"`…).
- N'importe quel objet prêt de `DECORS.md` ou n'importe quel objet sur mesure, avec sa taille : `"objet": { "t": "guitare", "s": 0.75, "rot": [0, 0, -40] }`.

## Accrocher n'importe quoi sur un personnage

Un accessoire peut être **n'importe quel objet**. Tu dis où l'accrocher avec `sur` : `tete`, `visage`, `cou`, `torse`, `dos`, `taille`, `mainD`, `mainG`.

```json
"accessoires": [
  { "t": "etoile", "sur": "tete", "p": [0, 0.62, 0], "s": 0.16, "emi": 1.5, "anim": "tourne" },
  { "t": "robot", "sur": "dos", "s": 0.28, "p": [0, -0.2, -0.3] },
  { "t": "coeur", "sur": "torse", "p": [-0.18, 0.18, 0.03], "s": 0.07 }
]
```

Repères : la tête mesure environ 0,7 de large ; le haut du crâne est à `y = 0,32`, le visage à `z = 0,34`. Le torse mesure 0,8 de large et de haut.

## Fabriquer un objet sur mesure

Range-le dans `"modeles"`, en haut du fichier, sous le nom que tu choisis. Tu peux ensuite l'utiliser partout par ce nom : dans un décor, dans une main, comme accessoire.

```json
{ "modeles": { "tirelire": { "t": "groupe", "enfants": [
      { "t": "sphere", "p": [0, 0.75, 0], "r": 0.7, "s": [1.25, 1, 1], "c": "#f08ab0" },
      { "t": "cylindre", "p": [0.92, 0.78, 0], "r": 0.2, "h": 0.24, "rot": [0, 0, 90], "c": "#f6a9c0" },
      { "t": "pyramide", "p": [0.45, 1.42, 0.3], "r": 0.16, "h": 0.3, "c": "#f08ab0" },
      { "t": "disque", "p": [0, 1.75, 0], "r": 0.17, "h": 0.03, "rot": [0, 0, 90], "c": "#f6c21f", "metal": true, "anim": "flotte" } ] } },
  "decors": { ... },
  "plans": [ ... ] }
```

**Les formes** (en plus de celles de `DECORS.md`) :

| Type | Réglages |
|---|---|
| `capsule` | une gélule : `r`, `h` (membres, cous, queues) |
| `pyramide` | `r`, `h` (oreilles, crêtes, pointes) |
| `demisphere` | un dôme : `r`, et `s` pour l'aplatir (pain de hamburger, casque) |
| `disque` | un palet : `r`, `h` (pièces, roues, tranches) |
| `etoile`, `coeur` | des formes découpées : `s` pour la taille, `c` |

**Les matières et les effets**, sur n'importe quelle forme :

- `"metal": true` : métal qui brille. `"verre": true` : transparent.
- `"emi": 1.5` : la forme émet de la lumière. Ajoute une `lumiere` à côté pour qu'elle éclaire aussi ce qui l'entoure.
- `"anim"` : `flotte`, `tourne`, `pulse`.
- `"miroir": true` : la forme est copiée de l'autre côté (deux yeux, deux bras, deux ailes en une seule ligne).
- `motif` + `c2` : damier, rayures, briques, pois…

## La méthode

1. **Décompose l'objet en 5 à 20 formes simples**, du plus gros au plus petit : le corps, puis les membres, puis les détails qui le rendent reconnaissable (les yeux, l'antenne, la fente de la tirelire).
2. **Pose-le au sol** : le bas de l'objet à `y = 0`, centré sur `x = 0, z = 0`. Sa taille réelle se règle ensuite avec `s` là où tu l'utilises.
3. **Trois couleurs au maximum** par objet, franches. Un détail qui brille ou qui bouge suffit à le rendre vivant.
4. **Regarde l'image de contrôle.** Si on ne reconnaît pas l'objet en une demi-seconde, ajoute le détail qui manque ou grossis-le.
5. Jamais de vraie marque ni de logo.
