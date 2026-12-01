# Repothernet

Site communautaire francophone de **veille et de pratique en cybersécurité**, écrit par et pour les professionnels de la sécurité informatique : analystes SOC, pentesteurs, administrateurs, RSSI.

## Concept

Repothernet publie deux types de contenus, tous proposés par la communauté :

- **Veille CVE commentée** : l'analyse d'une vulnérabilité par un praticien. Que touche-t-elle ? Est-elle exploitée ? Comment la détecter ? Comment la corriger ou la contourner en attendant le correctif ? L'objectif est d'apporter ce qu'un avis brut ne dit pas : le retour du terrain.
- **Fiches outils** : des aide-mémoire courts et normés sur les outils du métier (nmap, Wireshark, Burp Suite, Volatility…) : usages courants, commandes clés, pièges à éviter.

Le site est **statique** : aucune base de données, aucun compte, aucun back-office. Chaque contribution est un fichier Markdown proposé par *pull request* sur ce dépôt. Une fois relue et fusionnée, l'intégration continue reconstruit le site et le publie sur GitHub Pages.

Pour ne jamais manquer de sujets, un robot lit chaque jour les avis de sécurité publiés (CERT-FR) et ouvre une **issue « sujet proposé »** pour chaque nouvelle CVE. Un contributeur choisit un sujet, rédige son analyse et propose sa *pull request*. Les CVE récupérées automatiquement ne sont **jamais publiées telles quelles** : elles servent uniquement de propositions de sujets.

### Public visé

Professionnels et étudiants de la cybersécurité francophones qui veulent :

- suivre l'actualité des vulnérabilités avec un regard de praticien plutôt qu'un simple fil d'alertes ;
- partager leur expérience sans avoir à monter ni maintenir leur propre blog ;
- retrouver rapidement la bonne commande d'un outil.

### Pourquoi Git ?

Contribuer par *pull request* donne gratuitement ce qu'un site communautaire doit construire autrement : l'historique de chaque contenu, la relecture avant publication, l'attribution des auteurs et la possibilité de corriger n'importe quelle page par une simple proposition de modification.

## Maquette

| Mode sombre | Mode clair |
|---|---|
| ![Maquette de la page d'accueil, mode sombre](docs/maquette.png) | ![Maquette de la page d'accueil, mode clair](docs/maquette-clair.png) |

Page d'accueil : les dernières analyses de CVE, les fiches outils, la file des **sujets proposés** (issues ouvertes automatiquement à partir des avis du CERT-FR) et le circuit de contribution en quatre étapes. Les contenus affichés sont fictifs.

La maquette est une page HTML statique : [`docs/maquette/index.html`](docs/maquette/index.html), à ouvrir directement dans un navigateur. Le thème suit celui du système ; le bouton « thème » de l'en-tête bascule entre clair et sombre et garde le choix. Couleurs et polices : ambiance sombre « Nocturne » de la charte Terminal (charte-graphique d'un membre de l'équipe), polices Geist et Geist Mono sous licence SIL OFL.

## Processus de contribution

Les contributions se répartissent sur deux facteurs :
    - suite à la publication des CVE déposées et sélectionnables sur le site, les utilisateurs peuvent créer des tutoriels afin de corriger les vulnérabilités ciblées. Ces tutoriels sont soumis aux avis communautaires avec un système de notation (barème classique : 1 à 5) et peuvent être commentées à des fins d'enrichissements ou de questionnement des solutions proposées.
    - les utilisateurs peuvent créer des fiches outils techniques courtes et normées, détaillant ce qu'ils souhaitent : partager des bonnes pratiques de cybersécurité, des commandes clés pour administrer des systèmes spécifiques et détailler les pièges à éviter pour les débutants mais aussi les confirmés.
    - Quid des GitOps commands abordées?

L'objectif du site est de renseigner les alertes cyber et les bonnes pratiques avec une structure cadrée, tout en laissant les libertés qu'offre un forum pour recueillir informations et critiques. L'ouverture d'un nouveau sujet donnera lieu à la formation d'une nouvelle branche.
(voir la gestion : 
- branches principales par environnement (commit devant être validée par modération manuelle ou via agent dédié) et ouverture de sujet CVE et bonnes pratiques sous la forme de sous-branches commitées automatiquement si filtre de modération ok
- branches par CVE
- ...)

L'ensemble des contributions seront historisées à l'aide de Git. Les commit pourront être automatisés via Git, tant qu'ils respectent les règles de modération.

## Modération des contributions

La modération des contributions s'articulera en plusieurs points : 
    - pré-selection des sujets via environnement puis CVE - nature de la contribution (tutoriel ou fiche outil)
    - sécurisation : à compléter
    - système de scoring des contributions pour faire ressortir via l'algorithme les topics les plus pertinents et commentés (règles de gestion de trafic)
    - modération passive par mots clés sur l'ensemble des contributions du site : langage et termes inapproprés, flags pour diffusion d'adresses mail ou informations sensibles RGPD
    - ...
    

## Pile technique

- Générateur de site statique : [Eleventy](https://www.11ty.dev/) (Node.js)
- Intégration et déploiement continus : GitHub Actions
- Hébergement : GitHub Pages
- Lecture des flux d'avis de sécurité : reprise du module de lecture RSS de *veille-aggregator*, un projet personnel d'un membre de l'équipe

## Crédits

- Alexandre AS
- Tristan TD

Projet réalisé dans le cadre du module TRDE512 « Intégration continue » (EPSI).
