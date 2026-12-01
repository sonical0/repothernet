---
name: contribuer-veille-cve
description: Guide un contributeur de Repothernet pour rédiger une analyse de CVE commentée, de la prise de l'issue « proposition » jusqu'à la pull request. À utiliser quand quelqu'un veut traiter une CVE, rédiger veille/CVE-AAAA-NNNN.md ou préparer sa PR.
---

# Contribuer une veille CVE

Procédure détaillée dans la section « Processus de contribution » du README. Les CVE ouvertes automatiquement ne sont jamais publiées telles quelles : l'analyse doit apporter le retour d'un praticien.

## Étapes

1. **Choisir un sujet** : une issue au label `proposition`, non assignée. Commenter `/prendre` pour se l'assigner.
2. **Créer la branche** depuis `main` : `veille/CVE-AAAA-NNNN`. Ne jamais committer sur `main`.
3. **Créer le fichier** : copier `modeles/veille-cve.md` vers `veille/CVE-AAAA-NNNN.md`.
4. **Remplir le front matter** : `titre`, `cve`, `auteur`, `date`, `gravite`, `exploitee`, `produits`, `sources` (au moins l'avis CERT-FR).
5. **Rédiger** les sections du modèle, en français : résumé, ce qui est touché, exploitation, détection, correction ou contournement.
6. **Contrôler** avec `checklist.md` (dans ce dossier).
7. **Committer** : message en français, format `docs: analyse de CVE-AAAA-NNNN`.
8. **Ouvrir la PR** avec le modèle de PR et `Closes #n`, puis attendre les contrôles et la relecture.

## Règles de fond

- Apporter ce que l'avis brut ne dit pas : exploitation observée, détection concrète, contournement testé.
- Citer ses sources ; distinguer ce qui est vérifié de ce qui est supposé.
- Aucun secret, aucune donnée personnelle, aucun code d'exploitation complet.
- Texte écrit par soi : un contenu généré doit être relu et vérifié par l'auteur, qui en reste responsable.

## Documents

- `checklist.md` : liste de contrôle avant d'ouvrir la PR.
