#!/bin/bash
# Range dans le dépôt tout ce que la session a produit (scripts, dessins, registre, journal).
# Sans ça, la prochaine session repartirait de zéro et republierait les mêmes vidéos.
#   bash cloud/sauver.sh "message"
# 12/12/2026 : si l'ordinateur et le cloud ont touché les mêmes fichiers (registre, journal, sujets),
# ils sont fusionnés (cloud/fusion.py) ; « sauvé » ne s'affiche que si le dépôt en ligne a bien tout reçu.
cd "$(dirname "$0")/.."
echec() { echo "ÉCHEC DE LA SAUVEGARDE sur main ($1) : le dire clairement dans le compte rendu"; exit 1; }
git add -A
if ! git diff --cached --quiet; then
  git commit -q -m "${1:-tournée du $(TZ=${TOONPILOT_TZ:-Europe/Paris} date +%F)}"
fi
git fetch -q origin main || echec "dépôt injoignable"
if ! git rebase -q origin/main >/dev/null 2>&1; then
  for tour in 1 2 3 4 5 6 7 8 9 10; do
    conflits=$(git diff --name-only --diff-filter=U)
    [ -z "$conflits" ] && break
    while IFS= read -r f; do
      python3 cloud/fusion.py "$f" >/dev/null 2>&1 || python cloud/fusion.py "$f" >/dev/null 2>&1 || {
        git rebase --abort >/dev/null 2>&1; echec "conflit impossible à fusionner sur $f"; }
    done <<< "$conflits"
    GIT_EDITOR=true git rebase --continue >/dev/null 2>&1 && break
  done
  [ -d .git/rebase-merge ] || [ -d .git/rebase-apply ] && { git rebase --abort >/dev/null 2>&1; echec "fusion inachevée"; }
fi
[ -z "$(git rev-list origin/main..HEAD)" ] && { echo "rien à sauver"; exit 0; }
git push -q origin HEAD:main || echec "envoi refusé"
git fetch -q origin main
[ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] || echec "le dépôt en ligne n'a pas tout reçu"
echo "sauvé sur main"
