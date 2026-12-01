# Grille de relecture

Pour chaque critère : conforme, à corriger ou bloquant. Les critères valent pour une veille CVE ; la section « Fiche outil » complète pour les fiches.

| Critère | Questions |
|---|---|
| Exactitude | Les versions, la gravité et le statut d'exploitation sont-ils corrects et sourcés ? |
| Apport | L'analyse dit-elle plus que l'avis officiel (détection, contournement, retour du terrain) ? |
| Sources | Au moins une source officielle ? Liens valides ? |
| Clarté | Texte en français, structuré, sans jargon inutile ? |
| Modèle | Front matter et sections du modèle respectés ? |
| Sécurité | Secret, donnée personnelle ou code d'exploitation complet présents ? (**bloquant**) |
| Originalité | Texte rédigé par l'auteur, pas recopié de l'avis ? |
| Doublon | L'identifiant `CVE-AAAA-NNNN` (front matter, identique au nom du fichier) apparaît-il déjà dans `veille/`, une PR ouverte ou une issue ? Pour un tutoriel : la même CVE et le même environnement ? Pour une fiche outil : le même nom d'outil ? |

## Fiche outil

| Critère | Questions |
|---|---|
| Utilité | La fiche tient-elle en une page et répond-elle à un besoin courant ? |
| Commandes | Les commandes sont-elles exactes, testées, et expliquées en une ligne ? |
| Installation | La méthode et la vérification de version sont-elles indiquées ? |
| Pièges | Au moins un piège réel (droits, option dangereuse, faux positifs) ? |
| Légalité | Rappel d'utiliser l'outil seulement sur des systèmes autorisés, si l'outil est offensif ? |
| Sources | Lien vers la documentation officielle ? |
