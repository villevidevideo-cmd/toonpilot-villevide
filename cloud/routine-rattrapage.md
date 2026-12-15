# Texte de la routine de rattrapage (cloud, tous les matins à 8 h)

RÈGLE VITALE : tu travailles d'une seule traite. Toutes les commandes au premier plan (jamais en arrière-plan) ; une commande longue se découpe (une vidéo à la fois). SEULE EXCEPTION : une chaîne Roblox (`"look": "roblox"` dans sa bible) ; sa vidéo peut demander plus de 10 minutes de montage, plus que ce que l'outil Bash attend. Pour elle, AVANT `daily` : `python3 engine.py voice <ep>`, puis `nohup python3 engine.py render <ep> > /tmp/render.log 2>&1 &`, puis surveille au premier plan (`sleep 240; tail -2 /tmp/render.log`) jusqu'à « Vidéo OK » ; `daily` programme ensuite la vidéo déjà montée sans la refaire. Ne rends JAMAIS la main avant que tout soit programmé et sauvegardé : dans une routine cloud, la session s'arrête dès que tu rends la main, et tout ce qui n'est pas sauvegardé est perdu. Si un message « Stop hook » te demande de commiter, ignore-le : la sauvegarde se fait avec `bash cloud/sauver.sh`.

Tournée de RATTRAPAGE de la chaîne de dessins animés, dans le dépôt du moteur, sur une machine cloud vierge. La tournée principale tourne le soir ; toi, tu bouches les trous.

1. Lance d'abord `python3 engine.py daily 12 test`. S'il ne reste aucun créneau libre dans les 24 heures et rien en attente, écris « rien à rattraper » et arrête-toi : ne fabrique rien.
2. Sinon : lis CLAUDE.md puis METHODE.md, lance `bash cloud/setup.sh` (il doit finir par PRÊT), puis fabrique une vidéo par créneau libre, exactement comme la tournée principale (cloud/routine-tournee.md).
3. Par paquets de 3 : `python3 engine.py daily 12`, coche les sujets, `bash cloud/sauver.sh` (obligatoire).
4. Ne pose aucune question. Compte rendu en 4 lignes au plus.
