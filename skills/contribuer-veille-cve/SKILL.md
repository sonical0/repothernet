---
name: contribuer-veille-cve
description: Guide un contributeur de Repothernet pour rédiger une analyse de CVE commentée, de la prise de l'issue « proposition » jusqu'à la pull request. À utiliser quand quelqu'un veut traiter une CVE, rédiger veille/CVE-AAAA-NNNN.md ou préparer sa PR.
---

# Contribuer une veille CVE

Procédure détaillée dans la section « Processus de contribution » du README. Les CVE ouvertes automatiquement ne sont jamais publiées telles quelles : l'analyse doit apporter le retour d'un praticien.

## Étapes

1. **Choisir un sujet** : une issue au label `proposition`, non assignée. Commenter `/prendre` pour se l'assigner.
2. **Vérifier l'absence de doublon** : l'identifiant CVE est unique. Chercher `CVE-AAAA-NNNN` dans `veille/` (nom de fichier et ligne `cve:`), dans les PR ouvertes et dans les issues. S'il existe déjà, ne pas écrire une seconde analyse : enrichir l'existante ou choisir un autre sujet.
3. **Créer la branche** depuis `dev` : `veille/CVE-AAAA-NNNN`. Ne jamais committer sur `dev` ni sur `main` ; la PR vise `dev`.
4. **Créer le fichier** : copier `modeles/veille-cve.md` vers `veille/CVE-AAAA-NNNN.md`.
5. **Remplir le front matter** : `titre`, `cve`, `auteur`, `date`, `gravite`, `exploitee`, `produits`, `sources` (au moins l'avis CERT-FR).
6. **Rédiger** les sections du modèle, en français : résumé, ce qui est touché, exploitation, détection, correction ou contournement.
7. **Contrôler** avec `checklist.md` (dans ce dossier).
8. **Committer** : message en français, format `docs: analyse de CVE-AAAA-NNNN`.
9. **Ouvrir la PR** avec le modèle de PR et `Closes #n`, puis attendre les contrôles et la relecture.

## Choisir les valeurs du front matter

- `gravite` : suivre le score CVSS de l'avis ou du NVD (https://nvd.nist.gov/vuln/detail/CVE-AAAA-NNNN) : moins de 4 = faible, 4 à 6,9 = moyenne, 7 à 8,9 = haute, 9 et plus = critique. Si l'avis ne donne pas de score, le dire dans le texte.
- `exploitee` : `oui` seulement si une source cite une exploitation observée (avis, base KEV de la CISA) ; `non` si aucune ; `inconnu` sinon.
- Vérifier que l'identifiant existe : https://cveawg.mitre.org/api/cve/CVE-AAAA-NNNN doit répondre.

## Règles de fond

- Apporter ce que l'avis brut ne dit pas : exploitation observée, détection concrète, contournement testé.
- Citer ses sources ; distinguer ce qui est vérifié de ce qui est supposé.
- Aucun secret, aucune donnée personnelle, aucun code d'exploitation complet.
- Texte écrit par soi : un contenu généré doit être relu et vérifié par l'auteur, qui en reste responsable.

## Documents

- `checklist.md` : liste de contrôle avant d'ouvrir la PR.
