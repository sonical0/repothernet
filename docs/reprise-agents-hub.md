# Reprise — repothernet (cours EPSI TRDE512 « Intégration continue », binôme)

Dépôt : sonical/repothernet (Gitea, synchronisé avec GitHub sonical0/repothernet). Branche de travail
à créer depuis main (ex. `atelier1-etape3`), jamais de commit sur main ; PR à la fin, sur mon accord.

## Contexte
Site communautaire statique francophone de cybersécurité, contributions par Git (pull requests).
- Contenus : veille CVE commentée + fiches outils (nmap, Wireshark…), un fichier Markdown par contribution.
- Un workflow cron lit les flux du CERT-FR (avis/alerte) et ouvre une issue label `proposition` par
  nouvelle CVE (dédoublonnage sur l'identifiant). Ces CVE ne sont JAMAIS publiées : sujets proposés seulement.
- Contributeur : s'assigne l'issue → branche → fichier `veille/CVE-AAAA-NNNN.md` depuis un modèle →
  PR avec `Closes #n` → checks automatiques → relecture → fusion → build Eleventy + GitHub Pages.
- Pile : Eleventy (Node.js), GitHub Actions, GitHub Pages. Lecture RSS à reprendre de veille-aggregator
  (src/feedxml.js + parseFeed() de src/fetch.js, sans la branche Reddit) — pour l'atelier 2, pas maintenant.
- Équipe (Crédits) : Alexandre AS, Tristan TD.

## Déjà fait (main)
README : concept, public, « Pourquoi Git ? », maquette (docs/maquette/index.html, modes sombre/clair,
captures docs/maquette.png et maquette-clair.png), pile technique, crédits. doc/ (consignes) est ignoré.

## À faire — atelier 1 (rendu avant le 14/12, dépôt public)
1. Étape 3 — section « Processus de contribution » du README : le ou les processus détaillés
   (issue proposition → PR), un pour la veille CVE et un pour les fiches outils ; envisager des
   commandes GitOps (ex. commentaire `/prendre` sur une issue qui assigne, `/relu` qui ajoute un label).
   Ajouter les modèles : `modeles/veille-cve.md`, `modeles/fiche-outil.md`, `.github/ISSUE_TEMPLATE/`,
   `.github/pull_request_template.md`.
2. Étape 4 — section « Modération des contributions » : toutes les options (sécurisation, présélection,
   annotation, scoring, filtrage) par priorité décroissante, chacune avec description, valeur ou gain
   de temps, faisabilité et piste technique (ex. lint du front matter, vérif que la CVE existe,
   liens morts, CODEOWNERS, 2 relecteurs, labels auto, détection de doublons, score de qualité).
3. Étape 5 — dossier `skills/` : au moins `skills/contribuer-veille-cve/SKILL.md` et
   `skills/moderer-contribution/SKILL.md` (kebab-case), qui décrivent les procédures des étapes 3 et 4,
   avec les documents utiles (modèles de réponse de modération…).

## Règles
- La régularité des commits et leurs messages comptent autant que le contenu : un commit par étape
  au minimum, messages en français, format `type: description` (docs:, feat:, chore:).
- Tout en français, accents compris ; contenus du site fictifs mais crédibles.
- Ne pas toucher à docs/maquette sauf demande. Pas de dépendances npm pour l'atelier 1.
- Chaque choix doit pouvoir être expliqué à l'oral par le binôme : rester simple.
- Mettre à jour cette fiche (Déjà fait / À faire) avant de terminer.
- Fin de session : pousser la branche, résumer ce qui est fait et ce qui reste, puis me demander
  l'accord pour ouvrir la PR.
