#!/usr/bin/env bash
# Publie le site généré dans la branche gh-pages, servie par GitHub Pages.
#   scripts/publier-gh-pages.sh <dossier du site> [sous-dossier cible]
# Sans sous-dossier : production, à la racine de gh-pages (le dossier recette/ est conservé).
# Avec « recette » : recette, dans gh-pages/recette/ (la production est conservée).
# Chaque publication est un commit de gh-pages : l'historique des versions publiées reste consultable.
set -euo pipefail

SITE="$(cd "${1:?dossier du site manquant}" && pwd)"
CIBLE="${2:-}"
BRANCHE="gh-pages"
DEST="$(mktemp -d)"
trap 'git worktree remove --force "$DEST" 2>/dev/null || true' EXIT

# Copie de travail de gh-pages, à côté du dépôt (la branche est créée vide si elle n'existe pas encore).
if git ls-remote --exit-code --heads origin "$BRANCHE" >/dev/null; then
  git fetch --depth 1 origin "$BRANCHE:refs/remotes/origin/$BRANCHE"
  git worktree add -B "$BRANCHE" "$DEST" "origin/$BRANCHE"
else
  git worktree add --orphan -b "$BRANCHE" "$DEST"
fi

# Remplacement du contenu publié : --delete retire les pages supprimées du site.
if [ -z "$CIBLE" ]; then
  rsync -a --delete --exclude ".git" --exclude "recette/" "$SITE/" "$DEST/"
else
  mkdir -p "$DEST/$CIBLE"
  rsync -a --delete "$SITE/" "$DEST/$CIBLE/"
fi
# Le site est déjà généré : GitHub Pages ne doit pas le repasser dans Jekyll.
touch "$DEST/.nojekyll"

cd "$DEST"
git add -A
if git diff --cached --quiet; then
  echo "Rien de nouveau à publier."
  exit 0
fi
SOURCE="${GITHUB_SHA:-$(git -C "$OLDPWD" rev-parse HEAD)}"
git commit -q -m "publication ${CIBLE:-production} depuis ${GITHUB_REF_NAME:-local} (${SOURCE:0:7})"
git push origin "$BRANCHE"
echo "Publié dans $BRANCHE/${CIBLE}"
