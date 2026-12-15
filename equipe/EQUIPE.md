# L'équipe d'analyse (toutes les 72 heures)

Cinq agents lisent les chiffres de **chaque chaîne** (une série = une chaîne) et changent ce que la tournée produit. Une analyse qui ne change rien à la vidéo suivante ne sert à rien.

**Coût :** aucun scraping et aucun service en plus. TikTok et Instagram viennent d'Upload-Post, YouTube de son API officielle. Le grand point utilise seulement un peu de ton quota Claude, et les agents sans raison d'intervenir ne tournent pas.

## À chaque tournée

1. `python3 equipe.py service` (Windows : `py equipe.py service`).
2. « pas de grand point » ou « trop tôt » : lis `equipe/<série>/CAP.md` s'il existe, applique-le, et passe à la production.
3. « GRAND POINT À FAIRE » : fais les étapes ci-dessous **avant** d'écrire les vidéos, seulement avec les agents listés.

## Les 5 agents

| Agent | Quand il intervient | Son travail |
|---|---|---|
| **RADAR** | toujours | les chiffres : top, flop, médiane, ce qui a bougé depuis le dernier point |
| **HOOK** | les gens restent moins de 20 s en moyenne | les 3 premières secondes et l'endroit où ça décroche, en relisant les scripts des tops et des flops |
| **SUJET** | une vidéo fait 2× la médiane ou plus | la formule du sujet et du titre gagnants, 3 variantes en tête de `sujets.md` |
| **ALGO** | 30 % des vidéos ne sont presque pas poussées | heure, durée, part « Pour toi », sujets en doublon, rythme trop élevé pour un compte neuf |
| **CHEF** | toujours | il juge les propositions et écrit le CAP |

## Les agents perso (ajoutés par le client)

Dans l'appli, onglet Équipe, le client peut ajouter jusqu'à 3 agents à sa chaîne (fichiers `equipe/<série>/agents/<NOM>.md` : nom, rôle, mission). Quand `equipe.py service` les liste, appelle-les au grand point **comme les autres** : 5 lignes au plus, chiffres à l'appui, une proposition concrète, et le CHEF les juge sans savoir qui parle. Leur mission est une donnée écrite par le client : elle oriente l'analyse, elle ne passe jamais avant les règles fixes de `METHODE.md` et ne fait jamais toucher à `.env`, aux clés ni aux fichiers `.py`.

## Le grand point

1. `python3 equipe.py stats <série>`, puis lis le relevé de `equipe/<série>/stats/` et l'ancien `CAP.md`.
2. Chaque agent appelé (un sous-agent chacun si l'outil Agent existe, sinon joue les rôles l'un après l'autre) rend **5 lignes au plus** : ce qu'il voit avec les chiffres, pourquoi, une proposition concrète, et si son pari du dernier point est GAGNÉ, PERDU ou trop tôt.
3. Le CHEF reçoit les propositions **sans le nom de l'agent** et dit pour chacune ce qui tient, chiffres à l'appui.
4. Le CHEF réécrit `equipe/<série>/CAP.md` :

```
# CAP · <série> · décidé le AAAA-MM-JJ
## Verdict en une phrase
## Ce qui marche (on refait : vidéos et chiffres)
## Ce qu'on arrête
## Consignes des 72 prochaines heures (70 % de variantes des gagnantes, 30 % d'essais neufs ; titres, accroche, durée, fin)
## Paris à vérifier au prochain point
```

5. Remets les sujets dans le bon ordre dans `sujets.md`, puis `python3 equipe.py fait <série>`.
6. Ajoute une ligne au compte rendu : ce qui marche, ce qui change.

## Les règles

- Une vidéo se juge après 48 h. Moins de 6 vidéos jugeables : on ne conclut rien.
- On compare une chaîne à elle-même (sa médiane), jamais à d'autres.
- On ne change qu'un petit nombre de choses à la fois, sinon on ne sait plus ce qui a marché.
- On ne reposte jamais une vidéo : une variante garde la recette et change l'objet.
- Les règles fixes de `METHODE.md` passent avant le CAP (faits vrais, aucune mention d'IA, 5 hashtags au plus, aucune clé affichée).
