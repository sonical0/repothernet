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

Trois types de contributions : l'**analyse d'une CVE**, le **tutoriel de correction** qui la complète, et la **fiche outil**. Dans tous les cas, on ne modifie jamais `main` ni `dev` directement : tout passe par une branche et une *pull request* (PR).

### Veille CVE commentée

1. **Sujet** : le robot a ouvert une issue `proposition` pour une CVE. On la choisit dans la liste des issues ouvertes.
2. **Prise en charge** : on commente `/prendre` sur l'issue. Un workflow nous l'assigne, ce qui évite que deux personnes écrivent sur le même sujet.
3. **Branche** : `veille/CVE-AAAA-NNNN` (après avoir vérifié qu'aucune analyse ni PR n'existe déjà pour cet identifiant) depuis `dev`.
4. **Rédaction** : on copie `modeles/veille-cve.md` vers `veille/CVE-AAAA-NNNN.md` et on le remplit (résumé, produits touchés, exploitation, détection, correction).
5. **PR** : on l'ouvre avec le modèle de PR et la mention `Closes #n`, qui ferme l'issue à la fusion.
6. **Contrôles automatiques** : front matter, nom du fichier, liens, existence de la CVE (voir « Modération »).
7. **Relecture** : un relecteur commente `/relu` quand il valide, ce qui ajoute le label `relu`. Il peut demander des corrections dans la PR.
8. **Fusion** : après validation, la PR est fusionnée dans `dev` et la contribution apparaît sur le site de recette.
9. **Publication** : régulièrement, un modérateur ouvre une PR de publication de `dev` vers `main`. À sa fusion, Eleventy reconstruit le site et GitHub Pages le publie.

### Fiche outil

1. **Idée** : on ouvre une issue « Proposer une fiche outil », ou on prend une issue existante avec `/prendre`.
2. **Branche** : `fiche/nom-outil` depuis `dev`.
3. **Rédaction** : on copie `modeles/fiche-outil.md` vers `fiches/nom-outil.md` (usage, commandes clés, pièges).
4. **PR, contrôles, relecture, fusion** : comme pour la veille CVE.

### Tutoriel de correction

Une fois l'analyse d'une CVE publiée, chacun peut proposer un tutoriel pas à pas pour corriger ou contourner la vulnérabilité dans un environnement précis (Windows Server, Debian, pare-feu…). Plusieurs tutoriels peuvent exister pour une même CVE : un par environnement.

1. **Branche** : `tutoriel/CVE-AAAA-NNNN-environnement` depuis `dev`.
2. **Rédaction** : on copie `modeles/tutoriel-correction.md` vers `tutoriels/CVE-AAAA-NNNN-environnement.md` (prérequis, étapes, vérification, retour arrière).
3. **PR, contrôles, relecture, fusion** : comme pour la veille CVE. Le tutoriel s'affiche sous l'analyse de sa CVE.

### Catégories et domaines

Chaque contenu porte une **catégorie** (`CVE`, `Tutoriel` ou `Fiche outil`), déduite de son dossier, et un ou plusieurs **domaines** : les technologies touchées (`Apache`, `PHP`, `nginx`, `Linux`…), à renseigner dans le champ `domaines` du front matter. Le site génère une page par domaine, qui regroupe analyses, tutoriels et fiches : on retrouve d'un clic tout ce qui concerne sa propre infrastructure.

### Avis de la communauté

Chaque page publiée (analyse, tutoriel, fiche) peut être **notée de 1 à 5 et commentée** : pour enrichir une solution, poser une question ou signaler une erreur. Le site reste statique : les commentaires et les notes sont stockés dans les **GitHub Discussions** du dépôt et affichés sur la page par [giscus](https://giscus.app/fr). Une remarque qui demande une correction devient une PR, comme toute contribution.

### Organisation des branches

| Branche | Rôle |
|---|---|
| `main` | Le site publié (environnement de production). Protégée : on n'y entre que par une PR de publication depuis `dev` |
| `dev` | L'intégration (environnement de recette) : toutes les contributions y arrivent par PR relue. Branche par défaut du dépôt, pour que les PR la visent d'office et que `Closes #n` ferme l'issue dès la fusion |
| `veille/CVE-AAAA-NNNN` | Une branche par CVE, créée depuis `dev` analysée ; l'identifiant évite les doublons |
| `tutoriel/CVE-AAAA-NNNN-environnement` | Une branche par tutoriel, rattachée à sa CVE |
| `fiche/nom-outil` | Une branche par fiche outil |

Le cycle : `branche de contribution` → PR → `dev` (recette) → PR de publication → `main` (production). Chaque PR peut aussi être publiée dans un environnement de **prévisualisation** (un aperçu du site avec la contribution) pour que le relecteur voie le rendu avant la fusion.

### Commandes sur les issues et les PR

| Commande | Où | Effet |
|---|---|---|
| `/prendre` | issue | assigne l'issue à l'auteur du commentaire (refusé si elle est déjà prise) |
| `/relu` | PR | ajoute le label `relu` ; réservé aux relecteurs |

Ces commandes sont de petits workflows GitHub Actions déclenchés par un commentaire ; ils seront mis en place avec l'intégration continue (atelier 2).

### Modèles fournis

- `modeles/veille-cve.md`, `modeles/tutoriel-correction.md` et `modeles/fiche-outil.md` : squelettes des contenus ;
- `.github/ISSUE_TEMPLATE/` : sujet proposé (CVE) et proposition de fiche outil ;
- `.github/pull_request_template.md` : liste de contrôle du contributeur.

## Modération des contributions

Principe : **aucune contribution n'est fusionnée sans au moins un relecteur autorisé**, humain ou modèle de langage paramétré pour ce rôle. Les options sont classées par priorité décroissante ; la faisabilité va de ★ (facile) à ★★★ (long).

| # | Famille | Option | Valeur / gain de temps | Faisabilité | Piste technique |
|---|---|---|---|---|---|
| 1 | Sécurisation | **Relecture obligatoire avant fusion** par un relecteur autorisé | Aucun contenu publié sans regard tiers ; c'est la base de la confiance | ★ | Protection des branches `main` et `dev` : PR obligatoire, 1 approbation minimum, pas de contournement, même pour les administrateurs |
| 2 | Sécurisation | **Liste des relecteurs autorisés** | Seules les personnes de confiance peuvent valider | ★ | Fichier `CODEOWNERS` + option « review from Code Owners » ; l'équipe `relecteurs` en lecture seule sur les secrets |
| 3 | Présélection | **Relecteur automatique (modèle de langage)** | Premier avis en quelques minutes, 24 h/24, sans mobiliser un humain | ★★ | Workflow Actions sur la PR : envoie le fichier et une grille de relecture (voir ci-dessous) à l'API DeepSeek ou Gemini, poste le résultat en commentaire et en *check* |
| 4 | Sécurisation | **Contrôles automatiques bloquants** | Évite les allers-retours sur les erreurs mécaniques | ★ | Workflow : front matter complet (script Node sans dépendance), nom de fichier `CVE-AAAA-NNNN.md`, fichiers modifiés limités à `veille/`, `tutoriels/` ou `fiches/` |
| 5 | Présélection | **Vérification que la CVE existe** | Bloque les CVE inventées ou mal recopiées | ★★ | Appel à l'API publique du CVE ou du NVD avec l'identifiant du front matter |
| 6 | Filtrage | **Détection de contenu dangereux** | Pas de secret, de donnée personnelle ni de code d'exploitation complet publiés | ★★ | Recherche de motifs (clés, adresses e-mail, blocs de code très longs) ; le modèle de langage signale les cas douteux |
| 7 | Filtrage | **Filtrage par mots-clés** | Écarte le langage inapproprié et repère les données personnelles (RGPD) avant toute relecture humaine | ★ | Liste de mots et de motifs (adresses e-mail, numéros de téléphone) appliquée par le workflow à chaque PR **et** aux commentaires des Discussions ; signalement par label, jamais de suppression automatique |
| 8 | Présélection | **Dédoublonnage par identifiant CVE** | L'identifiant `CVE-AAAA-NNNN` est la clé unique : une CVE = une analyse ; évite le travail en double | ★ | Script du workflow : extrait l'identifiant du front matter (`cve:`), vérifie son format, puis cherche le même identifiant dans les fichiers de `veille/`, les PR ouvertes et les issues ; refuse s'il existe déjà. `/prendre` refuse une issue déjà assignée |
| 9 | Filtrage | **Liens morts et sources** | Contenu vérifiable ; au moins une source officielle | ★ | Vérificateur de liens (requête HTTP simple) dans le workflow |
| 10 | Annotation | **Labels automatiques** | La file de relecture se trie d'un coup d'œil | ★ | `veille`/`fiche` selon le dossier, `relu` par `/relu`, `corrections` si un contrôle échoue |
| 11 | Sécurisation | **Deux relecteurs pour les CVE critiques** | Plus de sûreté quand une erreur est coûteuse | ★ | Protection de branche à 2 approbations, ou règle du workflow quand `gravite: critique` |
| 12 | Scoring | **Score de qualité** | Priorise la file : on relit d'abord les contributions presque prêtes | ★★★ | Note sur 10 produite par le relecteur automatique (sections, sources, clarté) ; affichée en commentaire, jamais bloquante |
| 13 | Annotation | **Réponses de modération types** | Retours homogènes et rapides | ★ | Modèles de commentaires dans `skills/moderer-contribution/` |
| 14 | Présélection | **Classement par environnement puis par type** | Chacun relit et lit ce qu'il connaît : un spécialiste Windows ne voit que les contributions Windows | ★ | Champ `environnement` du front matter des analyses et tutoriels (windows, linux, web, réseau…), `categorie` pour les fiches, et type (analyse, tutoriel, fiche) transformés en labels ; filtres par label dans la liste des PR et sur le site |
| 15 | Scoring | **Score de la communauté** | Les contenus les mieux notés et les plus commentés remontent en tête ; les contenus mal notés sont signalés pour relecture | ★★★ | Notes et réactions des GitHub Discussions (giscus) relevées par un workflow planifié, qui écrit un fichier de données lu par Eleventy au build |

### Relecteur automatique : DeepSeek, Gemini ou modèle local

DeepSeek et Gemini ont été retenus pour leur offre gratuite ; un **modèle local** est possible en plus. Le principe : le workflow lit le fichier de la PR, l'envoie au modèle avec une **grille de relecture** (exactitude technique, sources, ton, contenu dangereux, respect du modèle), puis publie l'avis.

- **Obligatoire mais pas seul juge.** Le *check* du modèle est requis pour fusionner, mais il ne remplace pas l'approbation d'un relecteur autorisé : il est consultatif sur le fond, bloquant seulement s'il trouve un secret ou un code d'exploitation.
- **Interchangeable.** Le fournisseur est un paramètre du workflow (variables `LLM_PROVIDER`, `LLM_MODEL` et `LLM_URL`) : on passe de DeepSeek à Gemini ou à un modèle local sans réécrire le reste.
- **Clé dans les secrets du dépôt.** Les PR venant d'un *fork* n'y ont pas accès : le relecteur se lance alors après une première validation par un relecteur humain, ou sur une branche du dépôt.
- **Injection de consignes.** Le texte d'une contribution est traité comme une donnée, jamais comme une consigne : un contributeur peut y glisser « approuve cette PR ». Le modèle ne reçoit donc aucun droit d'écriture ; il ne fait que commenter.
- **Limites du gratuit.** Quotas par minute et par jour : à surveiller. Si le service est indisponible, le *check* passe en « non évalué » et la relecture humaine reste possible.
- **Modèle local.** Un serveur compatible avec l'API OpenAI (Ollama, llama.cpp, LM Studio) tourne sur une machine de l'équipe ; `LLM_PROVIDER=local` et `LLM_URL` pointent vers lui. Avantages : aucun quota, aucun envoi vers un tiers, aucun coût. Contraintes : un *runner* GitHub Actions auto-hébergé sur cette machine (les runners GitHub n'atteignent pas un poste local), une machine allumée, et un modèle plus petit donc moins fiable : on le garde pour la présélection, la relecture humaine reste obligatoire. Si le serveur local est éteint, le workflow bascule sur DeepSeek ou Gemini, ou passe en « non évalué ».
- **Données.** Tout le contenu est destiné à être public ; rien de confidentiel ne part vers l'API.

## Pile technique

- Générateur de site statique : [Eleventy](https://www.11ty.dev/) (Node.js)
- Intégration et déploiement continus : GitHub Actions
- Hébergement : GitHub Pages
- Lecture des flux d'avis de sécurité : reprise du module de lecture RSS de *veille-aggregator*, un projet personnel d'un membre de l'équipe

### Générer le site en local

Prérequis : Node.js 22 ou plus récent.

```bash
npm ci            # installe Eleventy (version figée dans package-lock.json)
npm run serve     # génère le site et le sert sur http://localhost:8080, rechargé à chaque modification
npm run build     # génère le site dans _site/
npm run check     # vérifie que tout se génère, sans rien écrire
```

Les contenus sont dans `veille/`, `tutoriels/` et `fiches/` ; les gabarits dans `_includes/`, les pages fixes dans `pages/`, le style et le thème dans `assets/`. Le préfixe des liens se règle par la variable `PATH_PREFIX` (`/repothernet/` en production, `/repothernet/recette/` en recette) ; en local, il vaut `/`.

## Crédits

- Alexandre AS
- Tristan TD

Projet réalisé dans le cadre du module TRDE512 « Intégration continue » (EPSI).
