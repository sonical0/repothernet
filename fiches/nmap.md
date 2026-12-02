---
titre: "nmap"
outil: nmap
auteur: mlefevre
date: 2026-11-20
categorie: reseau
domaines: ["Réseau"]
sources:
  - https://nmap.org/book/man.html
---

## À quoi ça sert

Découvrir les machines d'un réseau, leurs ports ouverts et les services qui écoutent derrière, avec leur version.

## Installation

```bash
sudo apt install nmap
nmap --version
```

## Commandes clés

```bash
nmap -sV -sC -p- --min-rate 2000 10.0.0.0/24   # tous les ports, versions et scripts par défaut
nmap -sn 10.0.0.0/24                           # découverte des machines, sans scan de ports
nmap -sU --top-ports 50 10.0.0.12              # les 50 ports UDP les plus courants
nmap -oA scan-dmz 10.0.0.0/24                  # résultats dans les trois formats (normal, XML, grep)
```

## Pièges à éviter

- Ne scanner que des réseaux pour lesquels on a une autorisation écrite.
- `--min-rate` élevé fait rater des ports sur un lien lent ou filtré : refaire un passage plus lent sur les cibles importantes.
- Le scan UDP est très lent : le limiter aux ports utiles.

## Pour aller plus loin

Le manuel officiel (lien dans l'encadré) et les scripts NSE dans `/usr/share/nmap/scripts/`.

*Contenu d'exemple fictif, rédigé pour illustrer le site.*
