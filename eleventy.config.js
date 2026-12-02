// Configuration d'Eleventy pour Repothernet.
// Entrée : la racine du dépôt (dossiers veille/, tutoriels/, fiches/ et pages/). Sortie : _site/.
import { HtmlBasePlugin } from "@11ty/eleventy";

const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const GRAVITES = { critique: "crit", haute: "high", moyenne: "med", faible: "low" };

// Tri du plus récent au plus ancien.
const parDate = (a, b) => b.date - a.date;

// Texte brut d'un fragment HTML (pour les extraits et le temps de lecture).
const texte = (html = "") => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

export default function (config) {
  // Préfixe des liens : « / » en local, « /repothernet/ » en production, « /repothernet/recette/ » en recette.
  // Le plugin réécrit tous les liens absolus du HTML généré (href="/veille/" → href="/repothernet/veille/").
  config.addPlugin(HtmlBasePlugin);

  // Contenus qui ne sont pas des pages du site.
  for (const chemin of ["docs/", "doc/", "modeles/", "skills/", "scripts/", ".github/", "README.md", "node_modules/"]) {
    config.ignores.add(chemin);
  }

  // Feuille de style, script du thème et polices, copiés tels quels.
  config.addPassthroughCopy("assets");

  // Collections, du plus récent au plus ancien.
  config.addCollection("veille", (api) => api.getFilteredByGlob("veille/*.md").sort(parDate));
  config.addCollection("tutoriels", (api) => api.getFilteredByGlob("tutoriels/*.md").sort(parDate));
  config.addCollection("fiches", (api) => api.getFilteredByGlob("fiches/*.md").sort(parDate));

  // Domaines (tags secondaires : Apache, PHP, nginx…) : un domaine par valeur distincte du champ
  // « domaines » des contenus, avec la liste de ses contenus. Sert à générer une page par domaine.
  config.addCollection("domaines", (api) => {
    const slugify = config.getFilter("slugify");
    const parSlug = new Map();
    for (const page of api.getFilteredByGlob(["veille/*.md", "tutoriels/*.md", "fiches/*.md"]).sort(parDate)) {
      for (const nom of page.data.domaines ?? []) {
        const slug = slugify(nom);
        if (!parSlug.has(slug)) parSlug.set(slug, { nom, slug, pages: [] });
        parSlug.get(slug).pages.push(page);
      }
    }
    return [...parSlug.values()].sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
  });

  // Les n premiers éléments d'une liste (Nunjucks n'a pas ce filtre).
  config.addFilter("head", (liste = [], n) => liste.slice(0, n));

  // Rattachement d'un tutoriel à l'analyse de sa CVE, et inversement.
  config.addFilter("pourCve", (pages = [], cve) => pages.filter((p) => p.data.cve === cve));

  // « 28 nov. 2026 »
  config.addFilter("dateFr", (d) => `${d.getUTCDate()} ${MOIS[d.getUTCMonth()]} ${d.getUTCFullYear()}`);
  // « 2026-11-28 », pour l'attribut datetime.
  config.addFilter("dateIso", (d) => d.toISOString().slice(0, 10));

  // Classe CSS de l'étiquette de gravité.
  config.addFilter("classeGravite", (g) => GRAVITES[g] ?? "low");

  // Temps de lecture estimé à 200 mots par minute.
  config.addFilter("lecture", (html) => Math.max(1, Math.round(texte(html).split(" ").length / 200)));

  // Premier paragraphe d'un contenu, pour les cartes.
  config.addFilter("extrait", (html = "") => {
    const p = html.match(/<p>([\s\S]*?)<\/p>/);
    return p ? texte(p[1]) : "";
  });

  // Première ligne du premier bloc de code de la section « Commandes clés » d'une fiche
  // (à défaut, du premier bloc de code), sans son commentaire : la commande mise en avant.
  config.addFilter("premiereCommande", (html = "") => {
    const debut = html.search(/<h2[^>]*>Commandes clés<\/h2>/);
    const code = html.slice(Math.max(debut, 0)).match(/<pre><code[^>]*>([\s\S]*?)<\/code><\/pre>/);
    return code ? code[1].split("\n")[0].replace(/\s+#.*$/, "") : "";
  });

  // Nombre de contributeurs distincts, toutes contributions confondues.
  config.addFilter("contributeurs", (...listes) => new Set(listes.flat().map((p) => p.data.auteur)).size);

  return {
    dir: { input: ".", includes: "_includes", data: "_data", output: "_site" },
    // Le Markdown des contributions n'est pas interprété comme un gabarit : un « {{ » dans un bloc
    // de code ne casse pas la génération, et un contributeur ne peut pas exécuter de code au build.
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
    pathPrefix: process.env.PATH_PREFIX || "/",
  };
}
