---
title: Repothernet — Atelier 1
footer: Repothernet · TRDE512 · Atelier 1
duration: 8
theme:
  accent: "#8B7CF6"
  dark: "#0B0B0D"
  light: "#FAFAFB"
  light2: "#F1F1F4"
  heading: Geist
  body: Geist
---

@cover @dark
^ TRDE512 · Intégration continue · Atelier 1
# Repothernet // la veille cyber par pull request
Alexandre AS · Tristan TD

Note: Présenter l'équipe et annoncer le plan : le sujet, le processus de contribution, la modération.

---

^ Le sujet
## Un site statique de veille cyber, par la communauté

::: cols
- **Veille CVE commentée** : le retour d'un praticien sur une vulnérabilité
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
- Relecture, `/relu`, fusion
- Eleventy reconstruit, GitHub Pages publie
:::

Note: Un processus pour la veille CVE, un pour les fiches outils. Les commandes sur commentaire sont de petits workflows GitHub Actions, prévus à l'atelier 2.

---

^ La modération
## Aucune fusion sans relecteur autorisé

::: cols
### Humain
- Pull request obligatoire sur `main`
- Relecteurs listés dans `CODEOWNERS`
- Deux relecteurs si la CVE est critique
+++
### Relecteur automatique
- Modèle DeepSeek, Gemini ou **local**
- Il commente, il n'approuve pas
- Le contenu de la PR est une donnée, jamais une consigne
+++
### Contrôles
- Doublon : identifiant CVE unique
- La CVE existe, front matter, liens
- Secret ou code d'exploitation : bloquant
:::

Note: 12 options classées par priorité dans le README. Le modèle local évite quotas et envoi à un tiers, mais demande un runner auto-hébergé. Les prétraitements non retenus seront justifiés à l'atelier 2.

---

@dark
^ Les skills et la suite
## Deux skills pour déléguer contribution et modération à une IA

::: cards
### contribuer-veille-cve
Procédure en 9 étapes, règles de gravité, liste de contrôle.
+++
### moderer-contribution
Contrôles, grille de relecture, six réponses types.
:::

- **Atelier 2** : génération Eleventy, workflow, GitHub Pages, prétraitements

Note: Les skills décrivent les procédures des étapes 3 et 4. Suite : implémenter le pipeline et préparer l'oral du 17/12.
