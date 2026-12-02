---
titre: "Wireshark"
outil: wireshark
auteur: kbenali
date: 2026-11-18
categorie: reseau
domaines: ["Réseau", "TLS"]
sources:
  - https://www.wireshark.org/docs/
---

## À quoi ça sert

Capturer et analyser le trafic réseau paquet par paquet, avec des filtres d'affichage pour isoler ce qui compte.

## Installation

```bash
sudo apt install wireshark tshark
tshark --version
```

## Commandes clés

```bash
tshark -i eth0 -w capture.pcapng                                         # capturer dans un fichier
tshark -r capture.pcapng -Y 'dns.qry.name contains "exemple"'           # filtrer les requêtes DNS
tshark -r capture.pcapng -Y 'tls.handshake.type == 1' -T fields -e tls.handshake.extensions_server_name   # noms TLS demandés
```

Filtres d'affichage utiles dans l'interface : `http.request`, `tcp.flags.reset == 1`, `ip.addr == 10.0.0.12`.

## Pièges à éviter

- Ne pas confondre filtre de capture (syntaxe BPF, `port 53`) et filtre d'affichage (`dns`).
- Une capture contient souvent des données personnelles ou des secrets : la stocker et la partager avec précaution.

## Pour aller plus loin

La documentation officielle (lien dans l'encadré) et le guide des filtres d'affichage.

*Contenu d'exemple fictif, rédigé pour illustrer le site.*
