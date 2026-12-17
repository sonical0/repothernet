# Repothernet — document de soutenance orale

TRDE512 « Intégration continue » (EPSI) · ateliers 1 et 2 · 10 minutes, deux intervenants · Alexandre AS et Tristan TD

Support visuel : `docs/slides/repothernet-atelier1.html` (10 slides, touche **P** pour les notes). Site : <https://sonical0.github.io/repothernet/> · recette : <https://sonical0.github.io/repothernet/recette/>.

## L'essentiel en 30 secondes

Repothernet est un **site statique** de veille cyber en français, **écrit par la communauté par pull request**. Un robot propose chaque matin des CVE à analyser ; tout contenu passe par des contrôles automatiques, une relecture, puis une chaîne **dev (recette) → main (production)** publiée par GitHub Actions sur GitHub Pages. Aucun serveur, aucune base de données : Git est le back-office.

## Répartition de la parole

| Qui | Slides | Parties | Durée |
|---|---|---|---|
| **Alexandre** | 1 à 3 | Sujet, processus de contribution | 3 min |
| **Tristan** | 4 à 5 | Communauté et branches, modération | 2 min 30 |
| **Alexandre** | 6 à 7 | Site généré, pipeline | 2 min 30 |
| **Tristan** | 8 à 10 | Prétraitements, difficultés, démo et suite | 2 min |

Le découpage suit ce que chacun a construit : Alexandre, la génération Eleventy, la publication et le robot CERT-FR ; Tristan, le script de contrôle, les tests, les commandes `/prendre` et `/relu` et les labels. L'ordre de l'énoncé est respecté : sujet, processus, prétraitements, pipeline et difficultés.

## Déroulé minuté

### 1. Couverture et plan — Alexandre — 0 min 30

> « Nous sommes Alexandre et Tristan. Repothernet est un site de veille cyber écrit par la communauté. Nous allons voir le sujet, le processus de contribution, la modération, puis le pipeline, ce que nous avons automatisé ou non, et les difficultés rencontrées. »

### 2. Le sujet — Alexandre — 1 min

- Trois contenus : **analyse de CVE** commentée, **tutoriel de correction** (un par environnement), **fiche outil** (nmap, Wireshark…).
- Public : analystes SOC, pentesteurs, administrateurs, RSSI. Valeur : le **retour du terrain**, que l'avis brut ne donne pas.
- **Statique** : un fichier Markdown par contribution, pas de compte, pas de base. Montrer la maquette.
- **Pourquoi Git ?** Historique, relecture avant publication, attribution des auteurs, correction de n'importe quelle page par une PR.
- Les CVE du robot ne sont **jamais publiées telles quelles** : ce sont des sujets proposés.

### 3. Le processus de contribution — Alexandre — 1 min 30

Dérouler la chaîne de la slide, d'une traite :
1. le robot ouvre une issue `proposition` par CVE ;
2. `/prendre` assigne l'issue (refusé si déjà prise) ;
3. branche `veille/CVE-AAAA-NNNN`, fichier issu du modèle ;
4. PR avec `Closes #n` ;
5. contrôles automatiques, relecture, `/relu`, fusion dans `dev` ;
6. PR de publication `dev` → `main`, Eleventy reconstruit, Pages publie.

À dire : **même circuit pour les trois types de contribution**. L'identifiant CVE sert de clé unique, donc pas de doublon.

### 4. Communauté et branches — Tristan — 1 min

- Chaque page se **note de 1 à 5 et se commente** ; le site reste statique grâce aux GitHub Discussions affichées par giscus (**prévu, pas encore déployé**, le dire franchement).
- Une remarque qui demande une correction devient une PR.
- Branches : `main` = production protégée, `dev` = recette et cible de toutes les PR, une branche par CVE, par tutoriel, par fiche.

### 5. La modération — Tristan — 1 min 30

- Principe : **aucune fusion sans relecteur autorisé** (`CODEOWNERS`).
- Nous avons classé **15 options** par priorité dans le README, chacune avec valeur, faisabilité et piste technique.
- Contrôles **déjà actifs** : doublon, existence de la CVE, liens, secrets.
- **Axe d'amélioration future** : un relecteur automatique par modèle de langage (DeepSeek, Gemini, ou **local**). Il est **conçu mais pas déployé** : il commenterait sans approuver et traiterait le contenu de la PR comme une donnée, jamais comme une consigne. Le dire clairement : conçu, documenté, non activé.

### 6. Le site généré — Alexandre — 1 min

- **Eleventy** transforme chaque Markdown en page. Catégorie déduite du dossier ; pages par **domaine** (Apache, PHP, Linux…) ; chaque analyse liste ses tutoriels.
- Modes clair et sombre repris de la maquette. En local : `npm ci` puis `npm run serve`.
- Sécurité de la génération : le Markdown n'est pas interprété comme un gabarit, donc une contribution ne peut pas exécuter de code.

### 7. Le pipeline — Alexandre — 1 min 30

- **Six workflows** : `publier`, `controles`, `commandes`, `robot-cert-fr`, `etiqueter`, `labels`.
- Un push sur `dev` publie la **recette** (`/recette/`), un push sur `main` la **production**, dans la branche `gh-pages`. Chaque publication est un commit : on retrouve toute version publiée.
- Robot : chaque matin à 6 h UTC, au plus **10 issues par jour**, une CVE par avis.
- Sécurité : actions épinglées par SHA, droits minimaux par workflow.

### 8. Les prétraitements — Tristan — 1 min

**Intégrés** : contrôle du front matter, du nom de fichier et du périmètre ; la CVE existe (cve.org) ; liens morts ; secrets **bloquants** ; données personnelles et mots signalés ; labels automatiques ; `CODEOWNERS` ; dédoublonnage. **13 tests** passent.

**Non intégrés, avec la raison** (c'est ce que l'énoncé demande de justifier) :

| Option | Pourquoi pas |
|---|---|
| Relecteur LLM et score de qualité (**axe d'amélioration future**) | Clé d'API à garder en secret, quotas gratuits, et les PR de fork n'ont pas accès aux secrets |
| Deux relecteurs (CVE critiques) | Nous sommes deux, l'auteur ne peut pas se relire |
| giscus et score de la communauté | Dépôt public, Discussions et application à installer, workflow planifié ; hors de portée du délai |
| Aperçu par PR | Pages ne sert qu'un site par dépôt ; la recette en tient lieu |

### 9. Les difficultés — Tristan — 45 s

Choisir **trois lignes** du tableau, pas les six :
- publier la recette **sans écraser la production** → `rsync --delete` dans le seul dossier visé ;
- un contributeur qui **modifie le script de contrôle** dans sa PR → le script de `dev` est remis avant de contrôler ;
- `/prendre $(commande)` dans un commentaire → le texte n'est jamais passé au shell.

Phrase de conclusion : « chaque difficulté a laissé une règle dans le pipeline ».

### 10. Démo et suite — Tristan — 15 s, puis démo

- QR code et adresse du site. **Axes d'amélioration** : relecteur automatique par modèle de langage, giscus et score de la communauté. Skills `contribuer-veille-cve` et `moderer-contribution` pour déléguer à une IA.

## Démo (si le temps le permet, 2 minutes)

1. Ouvrir la production, puis la recette : même site, deux environnements.
2. Montrer une issue `proposition` ouverte par le robot.
3. Commenter `/prendre` : le bot assigne.
4. Montrer une PR dont un contrôle échoue : label `corrections`, message du contrôle.
5. Après correction, `/relu`, fusion dans `dev`, la recette se met à jour.

**Plan B** si le réseau ou GitHub ne répond pas : slide 10 et captures ; en dernier recours `npm run serve` en local.

## Questions probables

| Question | Réponse courte |
|---|---|
| Pourquoi un site statique ? | Pas de serveur à maintenir ni à sécuriser, hébergement gratuit, tout est versionné. Le dynamique (notes, commentaires) passe par les Discussions GitHub. |
| Pourquoi deux branches `dev` et `main` ? | `dev` est la recette où l'on voit une contribution en ligne avant de la publier ; `main` n'est mise à jour que par une PR de publication. |
| Que se passe-t-il si un contributeur triche ? | Le workflow de contrôle remet tous les fichiers sauf le contenu à l'état de `dev` avant de lancer le script : il ne peut pas l'affaiblir dans sa PR. |
| Une contribution peut-elle exécuter du code ? | Non : le Markdown n'est pas interprété comme un gabarit, et les workflows de PR n'ont pas de droits d'écriture sur le code. |
| Pourquoi ne pas avoir fait le relecteur LLM ? | C'est notre premier axe d'amélioration : conçu et documenté, pas encore activé. Freins : clé d'API à garder en secret, quotas gratuits, PR de fork sans secrets, gain limité à deux membres. La skill de modération permet déjà une relecture assistée. |
| Et si le modèle est trompé par un texte piégé ? | Le texte de la PR est une donnée, le modèle n'a aucun droit d'écriture et n'approuve pas : il ne fait que commenter. |
| Comment évitez-vous les doublons ? | L'identifiant CVE est la clé : nom de fichier = identifiant, le robot ne propose pas une CVE déjà analysée ou proposée, `/prendre` refuse une issue prise. |
| Pourquoi le robot limite à 10 issues ? | Un bulletin mensuel cite des centaines de CVE et noierait la file ; on garde des sujets variés, les suivants arrivent les jours d'après. |
| Comment retrouver une version passée du site ? | Chaque publication est un commit de la branche `gh-pages`, avec le commit source dans son message. |
| Les skills, à quoi servent-elles ? | À déléguer à une IA la contribution et la modération en suivant les procédures du README, avec checklist, grille de relecture et réponses types. |

## Chiffres à retenir

- **3** types de contenu · **15** options de modération étudiées · **6** workflows · **13** tests automatiques.
- **10** issues par jour au plus · robot à **6 h UTC** · **2** environnements (production, recette).
- Dépôt : environ **57** commits, deux auteurs.

## À vérifier avant de passer

- [ ] Les deux sites répondent (contrôlé ce matin : production et recette en 200).
- [ ] Les protections de `main` et `dev` : le README les décrit comme un **réglage à activer** ; ne dire « actif » que si c'est vérifié dans Settings → Branches.
- [ ] Relecteur LLM, giscus et score de la communauté : présentés comme **axes d'amélioration**, pas comme du fait. Aucun workflow de relecteur par modèle n'existe sur le dépôt (vérifié).
- [ ] Le contenu d'exemple du site est **fictif** : le dire si on vous le demande.
- [ ] Démo préparée : une issue disponible et une PR de test avec une erreur volontaire.
- [ ] Les deux interlocuteurs savent quelles slides ils portent ; chronométrer une fois.
