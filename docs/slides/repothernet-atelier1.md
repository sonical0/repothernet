---
title: "Repothernet — Ateliers 1 et 2"
duration: 10
footer: "Repothernet · TRDE512 · Intégration continue"
theme:
  accent: "#8B7CF6"
  dark: "#0B0B0D"
  light: "#FAFAFB"
  light2: "#F1F1F4"
  heading: Geist
  body: Geist
---

@cover @dark

^ TRDE512 · Intégration continue · Ateliers 1 et 2

# Repothernet // la veille cyber par pull request

Alexandre AS · Tristan TD

Note: Présenter l'équipe et annoncer le plan : le sujet, le processus de contribution, la modération, puis le site généré, le pipeline, les prétraitements et les difficultés.

---

^ Le sujet

## Un site statique de veille cyber, par la communauté

::: cols
- **Veille CVE commentée** : le retour d'un praticien sur une vulnérabilité
- **Tutoriels de correction** : corriger une CVE pas à pas, un par environnement
- **Fiches outils** : nmap, Wireshark… commandes clés et pièges
- Aucun compte, aucune base de données : un fichier Markdown par contribution
- Public : analystes SOC, pentesteurs, administrateurs, RSSI
+++
![Maquette de la page d'accueil](maquette-accueil.png)
:::

Note: Pourquoi Git : historique, relecture avant publication, attribution des auteurs. Les CVE du CERT-FR ne sont jamais publiées telles quelles, elles servent de sujets proposés.

---

^ Le processus de contribution

## Du sujet proposé à la page publiée, tout passe par Git

::: flow
- Le robot ouvre une issue `proposition` par CVE
- `/prendre` : l'issue m'est assignée
- Branche, puis fichier issu du modèle
- Pull request avec `Closes #n`
- Relecture, `/relu`, fusion dans `dev` (recette)
- PR `dev` → `main` : Eleventy reconstruit, Pages publie
:::

Note: Même circuit pour les trois contributions : analyse de CVE, tutoriel de correction, fiche outil. Les commandes sur commentaire sont de petits workflows GitHub Actions : le bot répond en commentaire.

---

^ La communauté et les branches

## Chaque page se note, chaque contribution a sa branche

::: cols
### Avis de la communauté

- Note de 1 à 5 et commentaires sur chaque page
- Prévu : GitHub Discussions affichées par giscus, le site reste statique
- Une remarque qui demande une correction devient une PR
+++
### Organisation des branches

- `main` : le site publié (production), protégé
- `dev` : la recette, cible de toutes les PR
- `veille/CVE-AAAA-NNNN` : une branche par CVE
- `tutoriel/CVE-…-environnement`, `fiche/nom-outil`
- Recette publiée à chaque fusion dans `dev`
:::

Note: Idées de Tristan : les tutoriels notés et commentés, l'organisation des branches par CVE. Les notes alimentent aussi le score de la communauté, côté modération.

---

^ La modération

## Aucune fusion sans relecteur autorisé

::: cols
### Humain

- Pull request obligatoire sur `dev` et `main`
- Relecteurs listés dans `CODEOWNERS`
- Deux relecteurs si la CVE est critique
+++
### Axe futur : relecteur automatique

- Conçu, pas encore déployé
- Modèle DeepSeek, Gemini ou **local**
- Il commenterait sans approuver : le contenu de la PR est une donnée, jamais une consigne
+++
### Contrôles

- Doublon : identifiant CVE unique
- La CVE existe, front matter, liens
- Secret ou code d'exploitation : bloquant
- Mots-clés : langage inapproprié, données personnelles (RGPD)
:::

Note: 15 options classées par priorité dans le README, dont le classement par environnement et le score de la communauté (notes et commentaires). Le relecteur automatique est conçu et documenté dans le README, mais pas activé : c'est notre première amélioration. Le modèle local évite quotas et envoi à un tiers, mais demande un runner auto-hébergé. Ce qui a été intégré ou non est détaillé deux slides plus loin.

---

^ Le site généré

## Eleventy transforme chaque fichier Markdown en page

::: cols
- **Deux catégories** : `CVE`, `Tutoriel`/`Fiche outil`, déduites du dossier
- **Domaines** (Apache, PHP, Linux…) : une page regroupe tout ce qui touche une technologie
- Chaque analyse liste les tutoriels de sa CVE
- Mode clair et sombre, repris de la maquette
- `npm run serve` : le site en local, rechargé à chaque modification
+++
![Page d'accueil du site généré](site-accueil.png)
:::

Note: Le contenu d'exemple est fictif. Le Markdown des contributions n'est pas interprété comme un gabarit : une contribution ne peut pas exécuter de code pendant la génération. Le préfixe des adresses change entre production et recette (variable PATH_PREFIX).

---

^ Le pipeline

## Un push suffit : le site se reconstruit et se publie

::: flow
- PR vers `dev` : contrôles automatiques
- Relecture `/relu`, fusion dans `dev`
- Actions : Node 24, `npm ci`, Eleventy
- Branche `gh-pages`, dossier `recette/`
- PR `dev` → `main` : même circuit, à la racine
:::

- **En ligne** : `sonical0.github.io/repothernet/` et `…/recette/`

Note: Six workflows : publier (push main/dev, génère et publie), controles (PR de contenu : vérifications et génération à blanc), commandes (/prendre, /relu), robot-cert-fr (chaque matin), etiqueter (labels par dossier), labels (création des labels). Historisation : chaque publication est un commit de gh-pages, on retrouve toute version publiée. Actions épinglées par SHA, droits minimaux par workflow. Deux autres workflows : étiquetage des PR par dossier, création des labels.

---

^ Les prétraitements

## Tout ce qui est mécanique est automatisé

::: cols
### Intégrés

- Front matter, valeurs, nom de fichier, périmètre
- La CVE existe (cve.org), pas de doublon
- Liens morts, source officielle
- Labels automatiques, `CODEOWNERS`
- Robot CERT-FR : 10 sujets par jour, déjà 10 issues ouvertes
+++
### Non intégrés, et pourquoi

- **Relecteur LLM** et score de qualité : clé en secret, quotas, PR de fork sans secrets, secrets **bloquants**
- **Deux relecteurs** : nous sommes deux, l'auteur ne se relit pas
- **giscus** et score de la communauté : dépôt public et Discussions requis, ★★★
- **Aperçu par PR** : un second hébergeur ; la recette en tient lieu
:::

Note: Le tableau complet, option par option, est dans le README, section « État au rendu de l'atelier 2 ». La protection des branches est un réglage du dépôt, activé au passage en public.

---

^ Les difficultés

## Chaque difficulté a laissé une règle dans le pipeline

| Difficulté | Solution |
|---|---|
| Deux adresses : production et `/recette/` | préfixe des liens par variable d'environnement |
| Publier l'une sans écraser l'autre | script `rsync --delete` dans le seul dossier visé |
| Un contributeur modifie le contrôle dans sa PR | le script de `dev` est remis avant de contrôler |
| `/prendre $(commande)` dans un commentaire | texte jamais passé au shell |
| Flux CERT-FR sans identifiants CVE | lecture du JSON de chaque avis |
| Un bulletin cite des centaines de CVE | 10 issues par jour, une CVE par avis |

Note: Autres points : l'adresse du CERT-FR a changé (cert.ssi.gouv.fr vers cert.cyber.gouv.fr) ; les labels des PR de fork passent par pull_request_target, sans jamais récupérer le code de la PR.

---

@dark

^ Démo et suite

## Le site est en ligne, la communauté peut contribuer

::: cols
- **Site** : `sonical0.github.io/repothernet/`
- **Skills** : `contribuer-veille-cve`, `moderer-contribution`
- **Suite** : giscus et score de la communauté, relecteur LLM
+++
!qr https://sonical0.github.io/repothernet/ Le site en direct

=> [Voir la démo →](https://sonical0.github.io/repothernet/)
:::

Note: Site : https://sonical0.github.io/repothernet/ (recette : /recette/). Démo : une issue proposée par le robot, /prendre, une PR avec une erreur volontaire (contrôles en échec, label corrections), correction, /relu, fusion, recette mise à jour.
