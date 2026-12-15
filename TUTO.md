# Toonpilot — le guide complet

Toonpilot fait tourner une chaîne sans visage : des vidéos explicatives en dessin animé, **écrites, dessinées, montées et publiées toutes seules** sur TikTok et YouTube Shorts, plusieurs fois par jour, même quand ton ordinateur est éteint.

Tu n'as pas besoin de savoir coder : c'est Claude qui fait le travail. Toi, tu crées tes comptes, tu colles tes clés dans un fichier, et tu regardes tes pages le soir.

**Le plus simple** : ouvre ce dossier dans Claude (application de bureau, onglet **Code**) et écris :

> installe-moi

Claude suit ce guide avec toi, étape par étape. Ce qui suit te sert à comprendre ce qui se passe et à faire ce que lui ne peut pas faire à ta place.

---

## Sommaire

1. Ce que fait le moteur
2. Ce qu'il te faut, et ce que ça coûte
3. Installation (10 minutes)
4. ElevenLabs : la voix
5. Upload-Post : l'envoi sur TikTok
6. YouTube : rien à configurer
7. Ta chaîne et ta première vidéo
8. Le pilote automatique dans le cloud
9. Comment on écrit une vidéo qui marche
10. Régler, corriger, faire évoluer
11. Problèmes fréquents
12. Ce qu'il ne faut jamais faire

---

## 1. Ce que fait le moteur

| Étape | Qui le fait |
|---|---|
| Choisir un sujet qui accroche n'importe qui et écrire le script | Claude |
| Mettre en scène : décors, personnages, objets, tout animé sur les mots | Claude, par code |
| Enregistrer la voix, la réécouter mot à mot, refaire si un mot accroche | ElevenLabs + le moteur |
| Contrôler les images une par une, refaire ce qui est raté | Claude |
| Monter : sous-titres mot à mot, musique libre de droits | le moteur |
| Programmer sur TikTok (avec un son de TikTok) et YouTube | le moteur |

Compte **5 à 10 minutes par vidéo, sans toi**. Le dessin est fait par code : aucune image générée, aucun crédit d'image à payer, et un style reconnaissable d'une vidéo à l'autre.

`exemples/scripts/` contient 15 scripts complets qui servent de modèles : c'est exactement ce que le moteur produit.

---

## 2. Ce qu'il te faut, et ce que ça coûte

**Matériel** : un Mac ou un PC Windows 10/11, environ 2 Go libres. Une fois le cloud branché (partie 8), le Mac n'a plus besoin d'être allumé.

| Service | À quoi il sert | Coût indicatif |
|---|---|---|
| Claude, avec l'onglet Code | écrit, dessine, monte, publie | ton abonnement Claude (formule qui inclut Claude Code) |
| ElevenLabs | la voix off | forfait payant (une vidéo ≈ 1 700 caractères) |
| Upload-Post | l'envoi automatique sur TikTok | forfait Basic, environ 24 $ par mois |
| Google Cloud | l'envoi automatique sur YouTube | gratuit |
| GitHub | garde le moteur pour le cloud | gratuit |
| Un compte TikTok et une chaîne YouTube | là où partent les vidéos | gratuit |

Les prix changent : vérifie-les au moment de t'abonner.

---

## 3. Installation (10 minutes)

Ouvre Claude (onglet **Code**), glisse le kit **Toonpilot-Kit.zip** dans la conversation et écris « installe-moi ». Claude le range dans ton dossier personnel (`Toonpilot`), lance l'installation et pose l'appli **Toon Pilot Studio** sur ton Bureau.

**Sur Windows** : fais un double-clic sur `installer-windows.bat`. Il installe tout seul Python, Node et ffmpeg (Windows te demande d'autoriser : clique sur Oui), puis le moteur. Ensuite, partout dans ce guide, remplace `python3` par `py`.

**Sur Mac**, si tu préfères le faire toi-même, dans l'application **Terminal** :

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

```bash
brew install node ffmpeg
```

```bash
cd ~/Toonpilot && bash installer.sh
```

À la fin, ouvre `essai-installation.png` : tu dois voir le personnage des vidéos.

---

## 4. ElevenLabs : la voix

1. Crée un compte sur **elevenlabs.io** et prends un **forfait payant** : la voix utilisée (« Simon ») vient de la bibliothèque de voix, réservée aux forfaits payants par l'API.
2. **Developers** (ou « API Keys ») > crée une clé. Coche au minimum **Text to Speech** et **Speech to Text** (le moteur réécoute chaque voix pour repérer les mots mal dits).
3. Ouvre le fichier des clés :

```bash
open -e ~/Toonpilot/.env
```

4. Colle ta clé juste après `ELEVENLABS_API_KEY=`, sans espace ni guillemets. Enregistre.

Pour une autre voix : elevenlabs.io > Voices > Voice Library, choisis une voix, « Copy voice ID », et dis à Claude « mets cette voix ».

---

## 5. Upload-Post : l'envoi sur TikTok

TikTok ne laisse pas un programme publier sans un service agréé. Upload-Post est ce service.

1. Crée un compte sur **upload-post.com** et prends le forfait **Basic** (le gratuit n'inclut pas TikTok).
2. Crée un **profil** : un nom court, sans espace ni accent (exemple : `machaine`).
3. Dans ce profil, **Connect TikTok** et autorise ton compte.
4. **API Keys** > crée une clé.
5. Dans `.env` : la clé après `UPLOADPOST_API_KEY=`, le nom exact du profil après `UPLOADPOST_PROFILE=`.

Un forfait permet plusieurs profils, donc plusieurs comptes TikTok.

---

## 6. YouTube : rien à configurer

Ta chaîne YouTube se relie dans **Upload-Post**, sur le même profil que TikTok et Instagram : dans le studio, étape « Posts automatiques », clique **Relier**, choisis le compte Google de ta chaîne et clique **Autoriser**. C'est tout : pas de projet Google, pas de clé à créer. Le moteur publie tes Shorts par Upload-Post.

Pense à **valider ta chaîne par téléphone** sur **youtube.com/verify**. Sans ça, YouTube limite très vite le nombre de vidéos par jour.

---

## 7. Ta chaîne et ta première vidéo

- **Nom** : court, qui marche pour tous les sujets. Demande cinq propositions à Claude.
- **Bio** : une phrase sur ce qu'on trouve sur la chaîne (« Les questions que tu te poses, en dessin animé »). 80 caractères au plus sur TikTok.
- **Logo** : « dessine le logo de la chaîne ». Le moteur dessine la photo de profil avec le personnage des vidéos.
- Ne mentionne l'IA nulle part.

Puis demande :

> Fais une vidéo d'essai et envoie-la en privé sur YouTube et TikTok.

Vérifie sur tes deux comptes la voix, le son, les sous-titres, la légende. Dis ce qu'il faut changer avec tes mots (« voix plus lente », « son plus fort ») : le réglage vaut pour toutes les vidéos suivantes. Supprime ensuite la vidéo d'essai.

---

## 8. Le pilote automatique dans le cloud

C'est ce qui rend la chaîne autonome : chaque jour, une session Claude **dans le cloud** (pas sur ton ordinateur) écrit, fabrique et programme les vidéos des 24 heures suivantes. Compte 10 à 15 minutes, une seule fois.

Dans l'appli, clique **Brancher** (sur l'accueil, ou dans **Réglages › Pilote automatique**). Une fenêtre te guide en 4 étapes ; l'appli fait tout le reste toute seule.

1. **Ranger ton moteur sur GitHub.** Crée un compte gratuit sur **github.com** si tu n'en as pas. Clique **Me connecter à GitHub** : l'appli t'affiche un code, tu le tapes sur la page GitHub qui s'ouvre, tu cliques **Authorize**. Puis **Ranger mon moteur sur GitHub** : l'appli crée un dépôt **privé** et y range le moteur. Tes clés n'y vont jamais.
2. **Autoriser Claude à l'ouvrir.** Clique **Autoriser Claude** : sur GitHub, choisis **Only select repositories**, coche ton dépôt `toonpilot-…`, puis **Install**. Clique **Ouvrir Claude Code** et accepte si Claude te propose de connecter GitHub.
3. **Créer ton espace dans le cloud.** Sur **claude.ai/code**, crée un environnement nommé **Toon Pilot**. **Accès réseau** : « personnalisé » ; le bouton **Copier les adresses** de l'appli te donne la liste à coller. **Variables d'environnement** : le bouton **Copier mes clés** les met dans ton presse-papiers sans les afficher ; colle-les dans la case. Enregistre, puis **C'est fait**.
4. **Régler tes tournées.** Choisis l'heure de la tournée (20 h par défaut) et celle du rattrapage du matin, puis **Lancer mon pilote automatique**. L'appli crée les tournées dans le cloud, puis fait un essai de 3 à 6 minutes. Quand il affiche « Ton pilote automatique marche ✓ », c'est fini.

À partir de là, chaque jour, la tournée remplit les créneaux du lendemain. Ton ordinateur peut rester éteint. Tu changes les heures ou tu mets en pause depuis la même fenêtre.

---

## 9. Comment on écrit une vidéo qui marche

Le but n'est pas de faire des vues une fois, c'est de **chauffer l'algorithme** avec trois signaux : les **enregistrements**, les **commentaires**, les **partages en message privé**.

- **Le sujet** concerne n'importe qui dès le titre : l'amour et les ruptures, la fin du monde, les « et si… », le corps, le sommeil, l'argent, la peur, l'histoire vécue de l'intérieur.
- **Le titre** est la question que les gens se posent déjà, à la deuxième personne. C'est aussi la première phrase de la vidéo.
- **Le script en six temps** : la question ; une première réponse qui surprend ; le vrai mécanisme avec un fait précis ; les étapes, une idée par scène ; un retournement vers la fin ; une dernière phrase courte qui laisse une image.

| Signal | Comment on l'obtient |
|---|---|
| Enregistrement | une méthode en étapes, ou des faits qu'on veut retrouver |
| Partage en privé | la vidéo fait penser à quelqu'un : « envoie-la à l'ami qui en a besoin » |
| Commentaire | une question à laquelle on répond en un mot : « tu as tenu combien de jours ? » |

Entre 1 min 10 et 1 min 40 (plus d'une minute pour être rémunéré sur TikTok). Des faits vrais. 5 hashtags au plus. Aucune vente. Aucune mention d'IA.

Tu n'as pas à écrire : Claude connaît cette méthode (`METHODE.md`). Mais c'est avec ces mots que tu peux le corriger.

---

## 10. Régler, corriger, faire évoluer

| Tu dis à Claude | Ce qui change |
|---|---|
| « La voix parle trop vite » | la vitesse de la voix |
| « Musique plus forte » | le niveau du son |
| « Passe à 8 vidéos par jour » | les créneaux |
| « Mets ces sons TikTok » + les liens | les sons posés sous la voix |
| « Fais une vidéo sur tel sujet » | une vidéo à la demande |
| « Ajoute des sujets sur l'espace » | la liste de sujets |
| « Où on en est ? » | le tableau de bord |

**Le rythme.** Au départ : 5 vidéos par jour sur TikTok, 3 sur YouTube. Un compte tout neuf qui publie trop d'un coup est freiné par TikTok : monte petit à petit (8, puis 12 par jour) quand les vues suivent. Pendant les premiers jours, scrolle et like quelques vidéos du même genre depuis le compte, à la main.

**L'équipe d'analyse.** Toutes les 72 heures, pendant la tournée, 5 agents lisent les chiffres de chaque chaîne, repèrent ce qui marche et écrivent les consignes des prochaines vidéos (`equipe/<ta-série>/CAP.md`). Tu n'as rien à faire, et il n'y a pas de frais de scraping : ça utilise seulement un peu de ton quota Claude.

**Plusieurs comptes.** Un deuxième compte TikTok = un deuxième profil Upload-Post. Une deuxième chaîne YouTube = « relie une deuxième chaîne ». Demande à Claude de créer une deuxième série avec ses propres réglages.

---

## 11. Problèmes fréquents

| Ce que tu vois | Ce que c'est | Quoi faire |
|---|---|---|
| L'installeur dit qu'un outil manque | Node ou ffmpeg absent | partie 3 |
| Windows : « py n'est pas reconnu » | Python vient d'être installé | ferme la fenêtre, rouvre-la, relance l'installeur |
| « ELEVENLABS_API_KEY manquante » | `.env` vide | partie 4 |
| ElevenLabs 401 ou 403 | clé fausse ou forfait gratuit | vérifie la clé et le forfait |
| « chaîne main non autorisée » | YouTube pas relié | partie 6.6 |
| YouTube ne publie plus au bout d'une semaine | projet Google resté en mode test | 6.4 « Publier l'application », puis 6.6 |
| « LIMITE YOUTUBE » | chaîne neuve limitée par YouTube | 6.7, la vidéo part quand même sur TikTok |
| « refusé par Upload-Post (403) » | forfait gratuit | forfait Basic |
| Le cloud dit « DES CLÉS MANQUENT » | variables pas collées | partie 8.3 |
| 0 vue sur TikTok les premiers jours | compte neuf en observation | baisse le rythme quelques jours, utilise le compte à la main |

Dans tous les cas, copie le message d'erreur à Claude : il sait le lire.

---

## 12. Ce qu'il ne faut jamais faire

- **Ne partage jamais** `.env`, le dossier `accounts/` ni `cloud/cles-a-coller.txt` : ce sont tes clés et l'accès à ta chaîne. Ni par message, ni en capture d'écran.
- Ne colle pas tes clés dans la conversation : mets-les toi-même dans le fichier.
- Ne republie pas les vidéos et scripts de `exemples/` tels quels : ce sont des modèles.
- Ne mets jamais de musique connue dans `music/libre/` : uniquement des morceaux dont tu as les droits.
- N'écris jamais « généré par IA » dans une légende ou un hashtag.
