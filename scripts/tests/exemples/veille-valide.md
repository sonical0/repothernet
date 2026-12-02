---
titre: "CVE-2024-3094 : porte dérobée dans xz-utils"
cve: CVE-2024-3094
auteur: kbenali
date: 2026-11-30
environnement: linux # windows | linux | web | reseau | cloud | autre
domaines: ["Linux", "SSH"]
gravite: critique
exploitee: non
produits: ["xz-utils 5.6.0 et 5.6.1"]
sources:
  - https://www.cert.ssi.gouv.fr/alerte/CERTFR-2024-ALE-004/
  - https://nvd.nist.gov/vuln/detail/CVE-2024-3094
---

## Résumé

Une porte dérobée insérée dans les archives de xz-utils permet de contourner l'authentification SSH.

## Ce qui est touché

xz-utils 5.6.0 et 5.6.1.

## Exploitation

Aucune exploitation connue avant la découverte.

## Détection

`xz --version`

## Correction et contournement

Revenir à la 5.4.6.

## Pour aller plus loin

L'alerte du CERT-FR.
