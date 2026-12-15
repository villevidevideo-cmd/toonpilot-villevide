# La recette Cartoon 2D (séries de survie à choix)

Lis ce fichier en entier avant d'écrire une vidéo Cartoon 2D. Il prime sur la structure générale de `METHODE.md` pour ce style. Écris dans la langue de la chaîne (`language` de la bible) : les exemples ci-dessous sont en français.

## Le principe

Une **série** : une seule histoire de survie racontée en plusieurs parties. **Le spectateur est le héros** : on lui parle au « tu », au présent (« Tu ouvres les yeux. »). Chaque partie coupe en plein suspense et finit sur **« Tu fais quoi ? »** avec 3 choix. Les gens commentent 1, 2 ou 3, et la partie suivante part d'un de ces choix. C'est ce qui fait commenter, revenir et s'abonner.

## Avant d'écrire : la mémoire de la série

La série a un fichier `series/<série>/HISTOIRE.md` (crée-le s'il n'existe pas). Il garde le fil : le héros, son compagnon, la menace, les règles déjà apprises, et pour chaque partie un résumé en 2 lignes avec les 3 choix proposés.

- **Partie 1** (aucune partie avant, ou l'histoire précédente est finie) : invente la série à partir du sujet. Note dans `HISTOIRE.md` le héros (look, blessure, objet), son compagnon (souvent un chien), la menace, et la fin prévue vers la partie 6 à 10.
- **Partie suivante** : relis `HISTOIRE.md`, puis lance `python3 engine.py votes <série>` (Windows : `py`) : il compte les votes 1, 2 ou 3 dans les commentaires de la partie d'avant (TikTok, Instagram, YouTube) et écrit le résultat dans `series/<série>/VOTE.md`. Pars de ce choix. S'il y a eu un vrai vote, tu peux l'ouvrir par « Vous avez choisi la voiture de police. » ; s'il dit « tirage au sort » ou « pas assez de votes », ouvre simplement sur ce choix en action, sans parler de vote. **N'écris jamais de chiffre de vote** (« 14 votes », « vous êtes 80 % ») dans la vidéo.
- Après l'écriture, ajoute la partie à `HISTOIRE.md` : son résumé et ses 3 choix.
- Mets `"part": n` dans `episode.json`. Pour la dernière partie de la série, ajoute `"parts_total": n` : la phrase de fin devient alors celle de fin d'histoire.

## La structure d'une partie (60 à 75 secondes)

1. **L'accroche (les 3 premières secondes)** : le moment le plus fort de CETTE partie, montré tout de suite, avec le gros titre (`accroche`). La première phrase est ce moment (« Un seul bruit. Et ils se retournent tous. »).
2. **Le retour en arrière** : un carton `« 10 minutes plus tôt »` sur le plan suivant, puis l'histoire depuis le début de la partie.
3. **L'installation** : où on est (le HUD affiche jour, heure, lieu), ce qui cloche, un détail concret (le calendrier coché, la porte enchaînée, le mot sur la table).
4. **L'escalade** : 3 à 5 moments de plus en plus tendus. Des phrases isolées qui claquent (« Presque. », « Puis un chien aboie. »).
5. **Une règle de survie** apprise dans la partie (`"regle": "Règle n°2 · Jamais la nuit"`). Elle reste ensuite affichée en haut à gauche pour toute la série.
6. **On revient au moment de l'accroche**, même phrase ou presque, et on coupe en plein milieu.
7. La phrase de fin est ajoutée toute seule (« Tu fais quoi ? Un, deux ou trois ? Abonne-toi pour la partie 2. ») et la carte des 3 choix s'affiche.

**Les 3 choix** : trois vraies options, toutes tentantes, chacune avec son risque. Un titre court (20 signes au plus : « La voiture de police ») et une raison ou un risque (30 signes au plus : « Les clés sont peut-être dessus »). Évite le choix évidemment idiot : on doit hésiter.

**Le style d'écriture** :
- Phrases de 2 à 8 mots. Une idée par phrase. Présent, deuxième personne.
- Des détails concrets et chiffrés : « Jour 23 », « 7 h 42 », « Douze jours ».
- Du suspense par l'oreille : un bruit, une voix, une chaîne qui tremble. Jamais de gore : la menace se devine (des silhouettes, des mains derrière une vitre, une foule au loin).
- **Plus d'une minute** (TikTok ne rémunère qu'au-delà) : écris **160 à 200 mots** par partie, phrase de fin comprise. Si la bible a `duree_min`, c'est elle qui compte.
- Aucune marque réelle, aucune mention d'IA.

## Comment l'écrire dans episode.json

```json
{
  "series_slug": "<série>", "title": "Un seul bruit et ils arrivent", "part": 1,
  "accroche": { "haut": "Un seul bruit", "bas": "et ils arrivent", "sous": "Ton chien le sait déjà" },
  "acteurs": { "toi": { "look": "heros" }, "chien": { "chien": true },
               "lea": { "look": { "peau": "#f0c39b", "cheveux": "#5a3420", "coiffure": "long", "tenue": "tshirt", "haut": "#d9534f", "bas": "#33415c" } } },
  "choix": { "options": [
    { "titre": "La voiture de police", "sous": "Les clés sont peut-être dessus" },
    { "titre": "Le bus", "sous": "Il est plus près" },
    { "titre": "Retour dedans", "sous": "La porte ne tiendra pas" } ] },
  "jaune": ["douze jours", "un chien"], "rouge": ["se retournent tous", "Presque"],
  "scenes": [
    { "text": "Un seul bruit. Et ils se retournent tous.", "plans": [
      { "lieu": "rue", "cam": "serre", "persos": [ { "look": "zombie", "u": 0.5, "d": 0.04 } ] },
      { "on": "Et", "cam": "tremble", "persos": [ { "qui": "toi", "u": 0.3, "d": 0.03, "vue": "dos" }, { "qui": "chien", "u": 0.7, "d": 0.05, "vue": "gauche" } ], "foule": 8 } ] },
    { "text": "Tu te réveilles dans une chambre que tu ne connais pas.", "plans": [
      { "lieu": "chambre", "fond": "jour:12", "carton": "10 minutes plus tôt",
        "hud": { "jour": "JOUR 12", "heure": "7:42", "lieu": "Hôpital Saint-Roch" },
        "persos": [ { "qui": "toi", "x": 300, "y": 1385, "s": 1.25, "pose": "assis", "expr": "surpris" } ] } ] }
  ],
  "post": { "title": "Un seul bruit et ils arrivent (partie 1)", "description": "Tu fais quoi ? 1, 2 ou 3 ?", "hashtags": ["#histoire", "#survie", "#tufaisquoi"] }
}
```

- **`accroche`** : le gros titre du début (haut en blanc, bas en jaune, sous en petit). 3 à 5 mots par ligne.
- **`jaune`** / **`rouge`** : les mots ou groupes de mots du texte à colorer (jaune = info clé, rouge = danger). 3 à 6 de chaque par partie, pas plus.
- **`choix`** : exactement 3 options. La question (« Tu fais quoi ? ») et « COMMENTE 1 · 2 · 3 » s'ajoutent seules.
- **`scenes`** : une scène = une ou plusieurs phrases. Chaque scène a ses **`plans`**. Le 1er plan démarre avec la scène, les suivants sur un mot du texte (`"on": "Presque"`, `"on": "mot#2"` pour sa 2e apparition).
- Un plan qui ne redonne pas `lieu`, `persos`, `hud` ou `amb` garde ceux du plan d'avant. On change juste de cadrage.
- **Le texte s'affiche tout seul**, mot à mot, au milieu de l'image, là où il ne cache aucune tête. `"texteY": "haut"` ou `"bas"` pour le forcer.

### Un plan

| Champ | Valeurs |
|---|---|
| `lieu` | `rue` (jour poussiéreux), `rue-nuit`, `couloir` (hôpital ; `"fond": "chaines"` = double porte enchaînée au fond), `chambre` (hôpital ; `"fond": "jour:12"` = calendrier coché jusqu'au 12), `magasin` (allée de supermarché vide), `vitrine` (portes vitrées vues de l'intérieur, la nuit : les personnages avec `d` ≥ 0.5 sont dehors, collés à la vitre, ceux avec `d` < 0.5 sont dedans), `maison` (salon, fenêtre condamnée, télé qui grésille), `foret` (chemin, brume), `toit` (toit d'immeuble, ville au loin) |
| `amb` | `nuit` pour passer `foret`, `toit` ou `rue` de nuit (`rue-nuit` le fait déjà) |
| `insert` | gros plan d'objet, à la place du lieu : `calendrier:12`, `porte:keep out` (porte enchaînée qui tremble), `note:Ne sors pas/la nuit` (mot écrit à la main, `/` = retour à la ligne), `feuille:RÈGLES/1. Ne réponds pas` (feuille imprimée : affiche, consigne, lettre), `telephone:Inconnu|Appel entrant` (le téléphone qui vibre, nom + petite ligne, ou un message : `telephone:Maman|Tu rentres quand ?`), `chaussures` (la paire devant la porte ; `chaussures:vide` = elles ont disparu), `poignee` (on actionne la poignée, la porte ne s'ouvre pas), `lampe` (lampe torche dans le noir), `cles`, `radio` |
| `cam` | `large` (tout le décor), `moyen` (plan taille), `serre` (gros plan visage), `pousse` (on avance lentement), `recule`, `tremble` (choc, foule). `"serre:1"` cadre le 2e personnage de la liste |
| `persos` | liste de personnages (voir ci-dessous) |
| `foule` | un nombre (`8`) : une foule de silhouettes menaçantes au fond qui avance. Ou `{ "n": 12, "de": 0.3, "a": 0.8, "avance": 0.1 }` |
| `hud` | `{ "jour": "JOUR 12", "heure": "7:42", "lieu": "Hôpital Saint-Roch" }` : à donner à chaque changement de lieu ou d'heure |
| `regle` | une règle de survie, affichée en grand sur ce plan, puis rangée sous le HUD |
| `carton` | petit carton en haut pendant 1,6 s (« 10 minutes plus tôt ») |
| `flash` | `true` : éclair blanc au début du plan (coup, choc) |
| `vide` | `true` si le plan n'a volontairement personne |

### Un personnage

| Champ | Valeurs |
|---|---|
| `qui` | un nom de `acteurs` (garde le même look d'un plan à l'autre) |
| `look` | `heros` (blouse d'hôpital, bandage), `zombie`, `zombie2`, `zombie3`, `zombie4`, `soldat`, `medecin`, `policier`, `fille`, `garcon`, `enfant`, `vieux`, `femme`, `homme`, ou un look détaillé : `peau`, `cheveux` (couleurs), `coiffure` (`court`, `boucle`, `long`, `chignon`, `chauve`), `tenue` (`blouse`, `tshirt`, `veste`, `robe`), `haut`, `bas`, `motif` (`pois`), `bandage`, `casquette` (couleur), `casque`, `lunettes`, `barbe` (couleur), `sac` (couleur), `zombie`, `taille` (0.8 = enfant) |
| `chien` | `true` : le chien compagnon (roux, bandana rouge) |
| `u`, `d` | position au sol : `u` de 0 (gauche) à 1 (droite), `d` de 0 (tout près de la caméra) à 1 (au fond). Le moteur règle la taille selon la profondeur |
| `vers` | `[u, d]` : le personnage marche jusque-là pendant le plan |
| `vue` | `face`, `dos`, `gauche`, `droite` |
| `pose` | `debout`, `marche`, `court`, `assis`, `bras` (bras levés), `bouche` (main sur la bouche : retenir un cri, se taire), `telephone` (téléphone à l'oreille) |
| `expr` | `neutre`, `peur`, `surpris`, `triste`, `colere` |
| `x`, `y`, `s` | position et taille à la main, en pixels (1080 × 1920). Sert pour `chambre` et `maison` : assis sur le lit, `"x": 300, "y": 1385, "s": 1.25, "pose": "assis"` ; sur le canapé, `"x": 330, "y": 1500, "s": 1.1` |

### Le cadrage qui marche

- **Un plan toutes les 4 à 8 mots** (2 à 3 secondes). Jamais plus de 9 mots sur une image.
- **Le héros souvent de dos**, au premier plan (`"d": 0.02` à `0.05`), qui regarde la scène : le spectateur est à sa place. Passe-le de face en `moyen` ou `serre` pour la peur et la surprise.
- **La voix et l'image disent la même chose.** Chaque objet ou geste que la voix nomme se voit dans la même scène, au moment où il est dit : un téléphone qui vibre → `insert: telephone`, une feuille qu'on pose → `feuille` ou `note`, une porte qui ne s'ouvre pas → `poignee`, des chaussures qui ont disparu → `chaussures:vide`, une main sur la bouche → `pose: bouche`. Si la phrase dit une chose et que l'image en montre une autre, le spectateur décroche et ne croit plus à l'histoire. Ce que le moteur ne sait pas dessiner, ne l'écris pas : reformule la phrase.
- **Le héros change de tête avec l'émotion** : `expr` suit chaque phrase (`surpris` au bruit, `peur` quand ça approche, `triste` quand il perd quelque chose, `colere`, `neutre` au calme). Au moins 3 expressions différentes par partie : un héros qui fait la même tête du début à la fin, c'est le premier défaut que les gens remarquent.
- **Jamais « ton prénom » à l'écran.** Quand quelqu'un appelle le héros, fais-le crier un vrai prénom (« Lucas ! », « Inès ! ») : le spectateur doit l'entendre et le lire.
- **Un gros plan d'objet** (`insert`) dès qu'une phrase parle d'un objet : calendrier, mot, feuille, clés, radio, téléphone, chaussures, poignée, lampe, porte.
- La menace au fond (`foule`, `d` de 0.3 à 0.7), le héros et le chien devant. `cam: "tremble"` quand elle se retourne.
- `vers` pour donner du mouvement : avancer dans le couloir, la foule qui approche, le chien qui arrive.
- Change de `hud` (heure, lieu) quand on change d'endroit : c'est ce qui donne le côté « série ».
- **Varie les images** : au moins 3 lieux différents ou gros plans d'objets par partie, et jamais plus de 4 plans de suite dans le même lieu avec le même cadrage. Ce qui se passe dehors vu de l'intérieur (quelqu'un qui frappe, une foule qui attend) se montre avec `vitrine`.

## Contrôler et fabriquer

1. `python3 engine.py check <ep>` (Windows : `py`) : corrige jusqu'à « tout est bon ». Les « à revoir » se corrigent aussi.
2. Le studio fait la voix, puis les planches de contrôle (`python3 engine.py stills <ep>`) : une image par plan, plus la carte des choix. Regarde-les. Un plan raté (tête coupée, personnage caché par le texte, écran vide) se corrige en changeant `cam`, `u`, `d` ou `texteY`.
   **Puis relis le texte phrase par phrase face aux images** : pour chaque phrase, est-ce que l'image montre ce qu'elle dit (l'objet, le geste, l'émotion) ? Si non, ajoute un plan (`insert`, `pose`, `expr`) ou reformule la phrase. `check` signale déjà les objets nommés mais pas montrés et le héros qui garde la même tête : corrige-les tous.
3. `python3 engine.py render <ep>` : moins d'une minute de calcul.
