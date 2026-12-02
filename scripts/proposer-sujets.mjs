#!/usr/bin/env node
// Robot CERT-FR : ouvre une issue « proposition » par CVE récente qui n'a encore ni analyse ni issue.
// Lancé chaque matin par .github/workflows/robot-cert-fr.yml (README, « Veille CVE commentée », étape 1).
//
//   node scripts/proposer-sujets.mjs --essai     affiche ce qui serait proposé, sans rien créer
//   node scripts/proposer-sujets.mjs             crée les issues (GITHUB_TOKEN et GITHUB_REPOSITORY requis)
//
// Réglages par variables d'environnement : JOURS (fenêtre, 7 par défaut), MAX (issues par exécution,
// 10 par défaut), MAX_PAR_AVIS (CVE prises dans un même avis, 1 par défaut :
// des sujets variés chaque jour ; les autres CVE de l'avis sont proposées les jours suivants).
// Aucune dépendance : Node.js seul. La lecture des flux reprend lib/feedxml.mjs (agrégateur de veille).

import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { decodeFeedBody, looksLikeHtml, sanitizeXml } from "./lib/feedxml.mjs";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Adresses vérifiées le 2026-12-02 : www.cert.ssi.gouv.fr redirige vers cert.cyber.gouv.fr.
// Les alertes (vulnérabilités exploitées) passent avant les avis.
export const FLUX = [
  { type: "alerte", url: "https://cert.cyber.gouv.fr/alerte/feed/" },
  { type: "avis", url: "https://cert.cyber.gouv.fr/avis/feed/" },
];

const ENTETES = { "user-agent": "repothernet-robot (+https://github.com/sonical0/repothernet)" };
const RE_CVE = /\bCVE-\d{4}-\d{4,}\b/g;

// ---------------------------------------------------------------------------------------------
// Lecture des flux (fetch, décodage et réparation repris de parseFeed() de l'agrégateur de veille,
// sans la bibliothèque rss-parser : quelques balises suffisent ici).
// ---------------------------------------------------------------------------------------------

const decoderEntites = (s) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
    .trim();

/** Items d'un flux RSS 2.0 : titre, lien, date, description. */
export function extraireItems(xml) {
  const items = [];
  for (const [, bloc] of sanitizeXml(xml).matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/g)) {
    const balise = (nom) => {
      const m = bloc.match(new RegExp(`<${nom}\\b[^>]*>([\\s\\S]*?)</${nom}>`));
      return m ? decoderEntites(m[1]) : "";
    };
    const date = new Date(balise("pubDate"));
    items.push({ titre: balise("title"), lien: balise("link"), date: isNaN(date) ? null : date, description: balise("description") });
  }
  return items;
}

async function lireFlux(url) {
  const reponse = await fetch(url, { headers: ENTETES, redirect: "follow", signal: AbortSignal.timeout(15_000) });
  if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`);
  const texte = decodeFeedBody(await reponse.arrayBuffer(), reponse.headers.get("content-type") || "");
  if (looksLikeHtml(texte)) throw new Error("page HTML et non un flux RSS (adresse à vérifier)");
  return extraireItems(texte);
}

/** Détail d'un avis ou d'une alerte : chaque publication du CERT-FR existe aussi en JSON. */
async function lireAvis(lien) {
  const reponse = await fetch(new URL("json/", lien.endsWith("/") ? lien : `${lien}/`), { headers: ENTETES, signal: AbortSignal.timeout(15_000) });
  if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`);
  return reponse.json();
}

// ---------------------------------------------------------------------------------------------
// Choix des sujets.
// ---------------------------------------------------------------------------------------------

/**
 * Sélectionne les CVE à proposer. `publications` : [{ type, titre, lien, date, cves, produits, risques, resume }],
 * dans l'ordre de priorité. `dejaVues` : Set des CVE qui ont déjà une analyse ou une issue.
 */
export function choisirSujets(publications, dejaVues, { max = 10, maxParAvis = 1 } = {}) {
  const choisis = [];
  const vues = new Set(dejaVues);
  for (const pub of publications) {
    let pris = 0;
    for (const cve of pub.cves) {
      if (choisis.length >= max) return choisis;
      if (pris >= maxParAvis) break;
      if (vues.has(cve)) continue;
      vues.add(cve);
      choisis.push({ cve, pub });
      pris++;
    }
  }
  return choisis;
}

export const dateFr = (d) =>
  d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).replace(/^1 /, "1er ");

/** Titre et corps de l'issue proposée. */
export function redigerIssue({ cve, pub }) {
  const nature = pub.type === "alerte" ? "alerte" : "avis";
  const lignes = [
    `Le robot a repéré **${cve}** dans l'${nature} du CERT-FR du ${dateFr(pub.date)} : [${pub.titre}](${pub.lien}).`,
    "",
  ];
  if (pub.type === "alerte") lignes.push("> **Alerte** : le CERT-FR signale une exploitation active. Sujet prioritaire.", "");
  if (pub.resume) lignes.push(`**Résumé du CERT-FR** : ${pub.resume}`, "");
  if (pub.risques.length) lignes.push(`**Risques** : ${pub.risques.join(", ")}.`, "");
  if (pub.produits.length) lignes.push(`**Domaines suggérés** : ${pub.produits.map((p) => `\`${p}\``).join(", ")}.`, "");
  lignes.push(
    "### Prendre ce sujet",
    "",
    "1. Commenter `/prendre` sur cette issue.",
    `2. Créer la branche \`veille/${cve}\` depuis \`dev\`.`,
    `3. Copier \`modeles/veille-cve.md\` vers \`veille/${cve}.md\` et le remplir.`,
    "4. Ouvrir la PR vers `dev` avec `Closes #<numéro de cette issue>`.",
    "",
    `Fiche de la CVE : https://www.cve.org/CVERecord?id=${cve}`,
    "",
    "<sub>Issue ouverte automatiquement par le robot CERT-FR (scripts/proposer-sujets.mjs). Ce sujet n'est pas publié : il attend une analyse.</sub>",
  );
  const titreAvis = pub.titre.replace(/\s*\(\d{1,2} \S+ \d{4}\)\s*$/, ""); // « (24 novembre 2026) » retiré
  return { titre: `${cve} : ${titreAvis}`.slice(0, 240), corps: lignes.join("\n") };
}

// ---------------------------------------------------------------------------------------------
// GitHub : issues déjà ouvertes par le robot, création des nouvelles.
// ---------------------------------------------------------------------------------------------

async function github(chemin, options = {}) {
  const { GITHUB_TOKEN, GITHUB_REPOSITORY } = process.env;
  const reponse = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}/${chemin}`, {
    ...options,
    headers: { authorization: `Bearer ${GITHUB_TOKEN}`, accept: "application/vnd.github+json", ...ENTETES },
    signal: AbortSignal.timeout(15_000),
  });
  if (!reponse.ok) throw new Error(`API GitHub ${chemin} : ${reponse.status} ${await reponse.text()}`);
  return reponse.json();
}

/** CVE déjà proposées : titres des issues « proposition », ouvertes ou fermées. */
async function cvesDesIssues() {
  const cves = new Set();
  for (let page = 1; page <= 10; page++) {
    const issues = await github(`issues?labels=proposition&state=all&per_page=100&page=${page}`);
    for (const issue of issues) for (const cve of issue.title.match(RE_CVE) ?? []) cves.add(cve);
    if (issues.length < 100) break;
  }
  return cves;
}

// ---------------------------------------------------------------------------------------------
// Programme principal.
// ---------------------------------------------------------------------------------------------

async function principal(args) {
  const essai = args.includes("--essai");
  const jours = Number(process.env.JOURS || 7);
  const max = Number(process.env.MAX || 10);
  const maxParAvis = Number(process.env.MAX_PAR_AVIS || 1);
  if (!essai && (!process.env.GITHUB_TOKEN || !process.env.GITHUB_REPOSITORY)) {
    console.error("GITHUB_TOKEN et GITHUB_REPOSITORY sont requis (ou --essai pour un essai sans création).");
    return 1;
  }

  // 1. Publications récentes du CERT-FR, alertes d'abord, puis du plus récent au plus ancien.
  const limite = Date.now() - jours * 24 * 3600 * 1000;
  const publications = [];
  for (const flux of FLUX) {
    let items;
    try {
      items = await lireFlux(flux.url);
    } catch (e) {
      console.log(`::warning::Flux ${flux.type} illisible (${flux.url}) : ${e.message}`);
      continue;
    }
    const recents = items.filter((i) => i.date && i.date.getTime() >= limite && i.lien).sort((a, b) => b.date - a.date);
    console.log(`Flux ${flux.type} : ${items.length} publications, ${recents.length} de moins de ${jours} jours.`);
    for (const item of recents) {
      let detail = {};
      try {
        detail = await lireAvis(item.lien);
      } catch (e) {
        console.log(`  ${item.lien} : détail illisible (${e.message}), CVE cherchées dans la description.`);
      }
      const cves = detail.cves?.map((c) => c.name) ?? item.description.match(RE_CVE) ?? [];
      publications.push({
        type: flux.type,
        titre: item.titre,
        lien: item.lien,
        date: item.date,
        cves: [...new Set(cves.filter((c) => /^CVE-\d{4}-\d{4,}$/.test(c)))],
        // Domaines suggérés : éditeurs puis produits touchés (« Foxit », « PDF Reader »…).
        produits: [
          ...new Set([
            ...(detail.affected_systems ?? []).map((s) => s.product?.vendor?.name),
            ...(detail.affected_systems ?? []).map((s) => s.product?.name),
          ].filter((nom) => nom && nom !== "N/A")),
        ].slice(0, 5),
        risques: (detail.risks ?? []).map((r) => r.description).filter(Boolean),
        resume: detail.summary || item.description,
      });
    }
  }

  // 2. CVE déjà traitées : une analyse dans veille/, ou une issue du robot (même fermée).
  const dejaVues = essai && !process.env.GITHUB_TOKEN ? new Set() : await cvesDesIssues();
  const total = publications.flatMap((p) => p.cves);
  for (const cve of total) if (existsSync(path.join(RACINE, "veille", `${cve}.md`))) dejaVues.add(cve);

  // 3. Sélection et création.
  const sujets = choisirSujets(publications, dejaVues, { max, maxParAvis });
  console.log(`${new Set(total).size} CVE citées, ${sujets.length} à proposer (au plus ${max}, ${maxParAvis} par avis).`);
  for (const sujet of sujets) {
    const { titre, corps } = redigerIssue(sujet);
    if (essai) {
      console.log(`\n--- ${titre}\n${corps}`);
      continue;
    }
    const issue = await github("issues", { method: "POST", body: JSON.stringify({ title: titre, body: corps, labels: ["proposition"] }) });
    console.log(`#${issue.number} ${titre}`);
  }
  return 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await principal(process.argv.slice(2));
}
