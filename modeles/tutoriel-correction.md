---
titre: "Corriger CVE-AAAA-NNNN sur environnement"
cve: CVE-AAAA-NNNN
environnement: linux # windows | linux | web | reseau | cloud | autre
domaines: ["Apache", "PHP"] # technologies touchées, 1 à 5 : produit, langage, serveur, système…
auteur: pseudo
date: AAAA-MM-JJ
teste_sur: "Debian 12, paquet produit 1.4.2"
sources:
  - https://www.cert.ssi.gouv.fr/avis/CERTFR-AAAA-AVI-NNNN/
---

## Avant de commencer

Analyse liée : `veille/CVE-AAAA-NNNN.md`. Prérequis : droits nécessaires, sauvegarde, fenêtre de maintenance.

## Vérifier si l'on est concerné

Commande ou contrôle qui dit si la version installée est vulnérable.

## Étapes de correction

1. Première étape, avec la commande exacte.
2. Étape suivante.

## Vérifier la correction

Comment s'assurer que la vulnérabilité n'est plus exploitable (version, test, journal).

## Revenir en arrière

Que faire si la correction casse un service.
