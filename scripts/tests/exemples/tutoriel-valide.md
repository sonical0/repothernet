---
titre: "Corriger CVE-2026-39104 sur Windows"
cve: CVE-2026-39104
environnement: windows
domaines: ["Linux", "cron"]
auteur: tdurand
date: 2026-11-30
teste_sur: "Windows Server 2022, WSL 2 et Debian 12"
sources:
  - https://www.cert.ssi.gouv.fr/avis/
---

## Avant de commencer

Analyse liée : `veille/CVE-2026-39104.md`.

## Vérifier si l'on est concerné

`dpkg -l cronie`

## Étapes de correction

1. `sudo apt install --only-upgrade cronie`

## Vérifier la correction

`dpkg -l cronie`

## Revenir en arrière

Réinstaller la version précédente.
