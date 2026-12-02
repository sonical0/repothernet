#!/usr/bin/env node
// Contrôles automatiques des contributions (README, « Modération des contributions », options 4 à 9).
//
//   node scripts/verifier-contributions.mjs --base origin/dev        fichiers modifiés depuis dev
//   node scripts/verifier-contributions.mjs veille/CVE-2024-3094.md  fichiers donnés
//   option --hors-ligne : sans appel réseau (existence de la CVE, liens, PR concurrentes)
//
// Erreur = bloquant (le workflow échoue). Avertissement = signalé au relecteur, jamais bloquant.
// Aucune dépendance : Node.js seul, pour que le contrôle reste rapide et lisible.

import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DOSSIERS = ["veille", "tutoriels", "fiches"];

// ---------------------------------------------------------------------------------------------
// Règles par type de contenu : champs obligatoires, valeurs permises, nom de fichier attendu.
// ---------------------------------------------------------------------------------------------

const ENVIRONNEMENTS = ["windows", "linux", "web", "reseau", "cloud", "autre"];

export const TYPES = {
  veille: {
    modele: "modeles/veille-cve.md",
    champs: ["titre", "cve", "auteur", "date", "environnement", "domaines", "gravite", "exploitee", "produits", "sources"],
    valeurs: {
      environnement: ENVIRONNEMENTS,
      gravite: ["faible", "moyenne", "haute", "critique"],
      exploitee: ["oui", "non", "inconnu"],
    },
    nomAttendu: (d) => `${d.cve}.md`,
  },
  tutoriels: {
    modele: "modeles/tutoriel-correction.md",
    champs: ["titre", "cve", "environnement", "domaines", "auteur", "date", "teste_sur", "sources"],
    valeurs: { environnement: ENVIRONNEMENTS },
    nomAttendu: (d) => `${d.cve}-${d.environnement}.md`,
  },
  fiches: {
    modele: "modeles/fiche-outil.md",
    champs: ["titre", "outil", "auteur", "date", "categorie", "domaines", "sources"],
    valeurs: { categorie: ["reseau", "web", "forensic", "systeme", "autre"] },
    nomAttendu: (d) => `${d.outil}.md`,
  },
};

// Sources reconnues comme officielles pour une analyse de CVE.
const SOURCES_OFFICIELLES = ["cert.ssi.gouv.fr", "cve.org", "nvd.nist.gov", "cisa.gov", "github.com/advisories"];

// Valeurs laissées telles quelles depuis un modèle.
const RESTES_DU_MODELE = /AAAA|NNNN|^pseudo$|Nom de l'outil|nom-de-l-outil|exemple\.org/;

// Motifs de secrets : bloquants (README : le relecteur bloque « s'il trouve un secret »).
const SECRETS = [
  [/-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/, "clé privée"],
  [/\bAKIA[0-9A-Z]{16}\b/, "clé d'accès AWS"],
  [/\bgh[pousr]_[A-Za-z0-9]{36,}\b/, "jeton GitHub"],
  [/\bxox[abprs]-[A-Za-z0-9-]{10,}\b/, "jeton Slack"],
  [/\b(?:api[_-]?key|secret|token|password|passwd|mot de passe)\s*[:=]\s*["']?[A-Za-z0-9_\-+/]{12,}/i, "secret en clair"],
];

// Données personnelles : signalées (RGPD), jamais bloquantes.
const DONNEES_PERSONNELLES = [
  [/[A-Za-z0-9._%+-]+@(?!(?:exemple|example)\.(?:org|com|fr)\b)[A-Za-z0-9.-]+\.[A-Za-z]{2,}/, "adresse e-mail"],
  [/(?:\+33\s?|\b0)[1-9](?:[\s.-]?\d{2}){4}\b/, "numéro de téléphone"],
];

// Au-delà, un bloc de code peut être un code d'exploitation complet : à regarder de près.
const LIGNES_CODE_MAX = 60;

// ---------------------------------------------------------------------------------------------
// Lecture du front matter (sous-ensemble YAML des modèles : clé: valeur, ["a", "b"], listes « - »).
// ---------------------------------------------------------------------------------------------

function valeurYaml(brut) {
  let v = brut.replace(/\s+#.*$/, "").trim(); // commentaire de fin de ligne
  if (v.startsWith("[") && v.endsWith("]")) {
    const interieur = v.slice(1, -1).trim();
    return interieur ? interieur.split(",").map((x) => valeurYaml(x)) : [];
  }
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
  return v;
}

export function lireFrontMatter(texte) {
  const m = texte.replace(/^﻿/, "").match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return null;
  const data = {};
  let liste = null;
  for (const ligne of m[1].split(/\r?\n/)) {
    if (!ligne.trim() || ligne.trim().startsWith("#")) continue;
    const element = ligne.match(/^\s+-\s+(.*)$/);
    if (element && liste) {
      data[liste].push(valeurYaml(element[1]));
      continue;
    }
    const paire = ligne.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
    if (!paire) continue;
    const [, cle, brut] = paire;
    if (brut.replace(/\s+#.*$/, "").trim() === "") {
      data[cle] = [];
      liste = cle;
    } else {
      data[cle] = valeurYaml(brut);
      liste = null;
    }
  }
  return { data, corps: m[2] };
}

// ---------------------------------------------------------------------------------------------
// Contrôles sans réseau.
// ---------------------------------------------------------------------------------------------

const vide = (v) => v === undefined || v === "" || (Array.isArray(v) && v.length === 0);
const titresDeSection = (corps) => [...corps.matchAll(/^##\s+(.+?)\s*$/gm)].map((m) => m[1]);

/** Domaines déjà employés sur le site, indexés par leur forme en minuscules. */
export function domainesExistants(racine = RACINE) {
  const connus = new Map();
  for (const dossier of DOSSIERS) {
    const rep = path.join(racine, dossier);
    if (!existsSync(rep)) continue;
    for (const f of readdirSync(rep).filter((f) => f.endsWith(".md"))) {
      const fm = lireFrontMatter(readFileSync(path.join(rep, f), "utf8"));
      for (const d of fm?.data.domaines ?? []) if (!connus.has(d.toLowerCase())) connus.set(d.toLowerCase(), d);
    }
  }
  return connus;
}

/**
 * Vérifie un contenu. `chemin` est relatif à la racine du dépôt (ex. « veille/CVE-2024-3094.md »).
 * Retourne { erreurs, avertissements, data, corps }.
 */
export function verifierContenu(chemin, texte, { racine = RACINE, domaines = domainesExistants(racine) } = {}) {
  const erreurs = [];
  const avertissements = [];
  const [dossier, nom] = chemin.split("/");
  const type = TYPES[dossier];

  const fm = lireFrontMatter(texte);
  if (!fm) {
    erreurs.push("Front matter absent : le fichier doit commencer par le bloc « --- » du modèle.");
    return { erreurs, avertissements };
  }
  const { data, corps } = fm;

  // Champs obligatoires et valeurs permises.
  for (const champ of type.champs) {
    if (vide(data[champ])) erreurs.push(`Champ « ${champ} » manquant ou vide (voir ${type.modele}).`);
  }
  for (const [champ, permises] of Object.entries(type.valeurs)) {
    if (!vide(data[champ]) && !permises.includes(data[champ])) {
      erreurs.push(`Champ « ${champ} » : « ${data[champ]} » n'est pas permis. Valeurs possibles : ${permises.join(", ")}.`);
    }
  }
  for (const [champ, valeur] of Object.entries(data)) {
    for (const v of [valeur].flat()) {
      if (typeof v === "string" && RESTES_DU_MODELE.test(v)) erreurs.push(`Champ « ${champ} » : « ${v} » vient du modèle, à remplacer.`);
    }
  }

  // Formats.
  if (!vide(data.date) && !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) erreurs.push(`Date « ${data.date} » : format attendu AAAA-MM-JJ.`);
  if (!vide(data.cve) && !/^CVE-\d{4}-\d{4,}$/.test(data.cve)) erreurs.push(`Identifiant « ${data.cve} » : format attendu CVE-AAAA-NNNN.`);
  if (!vide(data.outil) && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(data.outil)) {
    erreurs.push(`Outil « ${data.outil} » : minuscules, chiffres et tirets seulement (ex. « volatility-3 »).`);
  }
  if (Array.isArray(data.sources)) {
    for (const s of data.sources) if (!/^https:\/\/\S+$/.test(s)) erreurs.push(`Source « ${s} » : une adresse en https:// est attendue.`);
    if (dossier === "veille" && !data.sources.some((s) => SOURCES_OFFICIELLES.some((o) => s.includes(o)))) {
      avertissements.push(`Aucune source officielle (${SOURCES_OFFICIELLES.join(", ")}) : en ajouter une si possible.`);
    }
  }

  // Domaines : 1 à 5, orthographe alignée sur celle déjà employée sur le site.
  if (!vide(data.domaines)) {
    if (!Array.isArray(data.domaines) || data.domaines.length > 5) erreurs.push("Champ « domaines » : une liste de 1 à 5 domaines est attendue.");
    for (const d of [data.domaines].flat()) {
      const connu = domaines.get(String(d).toLowerCase());
      if (connu && connu !== d) avertissements.push(`Domaine « ${d} » : le site emploie déjà l'orthographe « ${connu} ».`);
    }
  }

  // Nom de fichier = identifiant (une CVE = une analyse ; une CVE et un environnement = un tutoriel).
  if (type.champs.every((c) => !vide(data[c]))) {
    const attendu = type.nomAttendu(data);
    if (nom !== attendu) erreurs.push(`Nom de fichier « ${nom} » : « ${attendu} » attendu, d'après le front matter.`);
  }

  // Un tutoriel complète une analyse publiée.
  if (dossier === "tutoriels" && !vide(data.cve) && !existsSync(path.join(racine, "veille", `${data.cve}.md`))) {
    erreurs.push(`Aucune analyse « veille/${data.cve}.md » : le tutoriel vient après l'analyse de sa CVE.`);
  }

  // Sections du modèle.
  const modele = path.join(racine, type.modele);
  if (existsSync(modele)) {
    const presentes = titresDeSection(corps);
    const absentes = titresDeSection(readFileSync(modele, "utf8")).filter((t) => !presentes.includes(t));
    if (absentes.length) avertissements.push(`Sections du modèle absentes : ${absentes.map((t) => `« ${t} »`).join(", ")}.`);
  }

  // Contenu dangereux : secrets (bloquant), données personnelles et longs blocs de code (signalés).
  for (const [motif, quoi] of SECRETS) if (motif.test(texte)) erreurs.push(`Secret probable (${quoi}) : le retirer, et le révoquer s'il est réel.`);
  for (const [motif, quoi] of DONNEES_PERSONNELLES) {
    const m = texte.match(motif);
    if (m) avertissements.push(`Donnée personnelle possible (${quoi}) : « ${m[0]} ». À retirer si elle identifie quelqu'un.`);
  }
  for (const bloc of corps.matchAll(/```[^\n]*\n([\s\S]*?)```/g)) {
    const lignes = bloc[1].split("\n").length - 1;
    if (lignes > LIGNES_CODE_MAX) avertissements.push(`Bloc de code de ${lignes} lignes : vérifier qu'il ne s'agit pas d'un code d'exploitation complet.`);
  }

  // Mots signalés (liste modifiable par les modérateurs).
  const fichierMots = path.join(racine, "scripts", "mots-signales.txt");
  if (existsSync(fichierMots)) {
    const mots = readFileSync(fichierMots, "utf8").split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
    const trouves = mots.filter((mot) => new RegExp(`(?<![\\p{L}])${mot.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`, "iu").test(texte));
    if (trouves.length) avertissements.push(`Mots signalés : ${trouves.join(", ")}. À reformuler.`);
  }

  return { erreurs, avertissements, data, corps };
}

// ---------------------------------------------------------------------------------------------
// Contrôles en ligne : existence de la CVE, liens, PR concurrentes.
// ---------------------------------------------------------------------------------------------

async function requete(url, methode = "HEAD") {
  const reponse = await fetch(url, {
    method: methode,
    redirect: "follow",
    signal: AbortSignal.timeout(10_000),
    headers: { "user-agent": "repothernet-controles (+https://github.com/sonical0/repothernet)" },
  });
  return reponse.status;
}

export async function cveExiste(cve) {
  try {
    const reponse = await fetch(`https://cveawg.mitre.org/api/cve/${cve}`, { signal: AbortSignal.timeout(10_000) });
    const statut = reponse.status;
    if (statut === 200) {
      const etat = (await reponse.json())?.cveMetadata?.state;
      if (etat === "REJECTED") return { ok: false, erreur: `${cve} a été rejetée par le registre CVE (doublon ou erreur) : pas d'analyse possible.` };
      return { ok: true };
    }
    if (statut === 404) return { ok: false, erreur: `${cve} est inconnue du registre CVE (cve.org) : identifiant à vérifier.` };
    return { ok: true, avertissement: `Registre CVE indisponible (statut ${statut}) : existence de ${cve} non vérifiée.` };
  } catch {
    return { ok: true, avertissement: `Registre CVE injoignable : existence de ${cve} non vérifiée.` };
  }
}

export function liensDe(data, corps) {
  const liens = new Set([data.sources ?? []].flat());
  for (const m of corps.matchAll(/https?:\/\/[^\s)<>"'`\]]+/g)) liens.add(m[0].replace(/[.,;:]+$/, ""));
  return [...liens].filter((l) => /^https?:\/\//.test(l)).slice(0, 30);
}

async function verifierLien(url) {
  try {
    let statut = await requete(url);
    if (statut === 403 || statut === 405 || statut === 501) statut = await requete(url, "GET"); // HEAD refusé
    if (statut === 404 || statut === 410) return { erreur: `Lien mort (${statut}) : ${url}` };
    if (statut >= 400) return { avertissement: `Lien à vérifier (statut ${statut}) : ${url}` };
    return {};
  } catch {
    return { avertissement: `Lien injoignable : ${url}` };
  }
}

/** Autres PR ouvertes qui touchent le même fichier (dédoublonnage, option 8). */
async function prConcurrentes(chemins) {
  const { GITHUB_TOKEN, GITHUB_REPOSITORY, PR_NUMERO } = process.env;
  if (!GITHUB_TOKEN || !GITHUB_REPOSITORY) return new Map();
  const api = async (url) => {
    const r = await fetch(`https://api.github.com/repos/${GITHUB_REPOSITORY}/${url}`, {
      headers: { authorization: `Bearer ${GITHUB_TOKEN}`, accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(15_000),
    });
    if (!r.ok) throw new Error(`API GitHub : ${r.status}`);
    return r.json();
  };
  const trouvees = new Map();
  try {
    for (const pr of await api("pulls?state=open&per_page=100")) {
      if (String(pr.number) === String(PR_NUMERO)) continue;
      for (const f of await api(`pulls/${pr.number}/files?per_page=100`)) {
        if (chemins.includes(f.filename)) trouvees.set(f.filename, [...(trouvees.get(f.filename) ?? []), pr.number]);
      }
    }
  } catch (e) {
    console.log(`Dédoublonnage avec les PR ouvertes non vérifié (${e.message}).`);
  }
  return trouvees;
}

// ---------------------------------------------------------------------------------------------
// Programme principal.
// ---------------------------------------------------------------------------------------------

/** Fichiers ajoutés, modifiés, renommés ou supprimés depuis la branche de base. */
function fichiersModifies(base) {
  const sortie = execFileSync("git", ["diff", "--name-status", "-z", "--no-renames", `${base}...HEAD`], { cwd: RACINE, encoding: "utf8" });
  const champs = sortie.split("\0").filter(Boolean);
  const fichiers = [];
  for (let i = 0; i < champs.length; i += 2) fichiers.push({ statut: champs[i], chemin: champs[i + 1] });
  return fichiers;
}

// Les noms de fichiers et les valeurs viennent du contributeur : un saut de ligne lui permettrait
// d'écrire une ligne « ::commande:: » interprétée par GitHub Actions. On les met donc sur une seule ligne.
const uneLigne = (texte) => String(texte).replace(/[\r\n]+/g, " ");

function annoter(niveau, chemin, message) {
  // Annotations GitHub : le message s'affiche sur le fichier, dans l'onglet « Files changed » de la PR.
  if (process.env.GITHUB_ACTIONS) console.log(`::${niveau} file=${uneLigne(chemin).replace(/[,:]/g, "_")}::${uneLigne(message)}`);
  else console.log(`  ${niveau === "error" ? "✗" : "!"} ${uneLigne(message)}`);
}

async function principal(args) {
  const horsLigne = args.includes("--hors-ligne");
  const iBase = args.indexOf("--base");
  let fichiers;
  if (iBase >= 0) fichiers = fichiersModifies(args[iBase + 1]);
  else fichiers = args.filter((a) => !a.startsWith("--")).map((chemin) => ({ statut: "M", chemin }));

  const rapport = []; // { chemin, erreurs, avertissements }
  const contenu = (c) => DOSSIERS.includes(c.split("/")[0]);

  // Périmètre : une contribution ne touche que veille/, tutoriels/ et fiches/, un fichier .md par contenu.
  const perimetre = { chemin: "(pull request)", erreurs: [], avertissements: [] };
  const horsContenu = fichiers.filter((f) => !contenu(f.chemin));
  if (horsContenu.length && horsContenu.length < fichiers.length) {
    perimetre.erreurs.push(`Une contribution ne modifie que veille/, tutoriels/ ou fiches/. Hors périmètre : ${horsContenu.map((f) => f.chemin).join(", ")}.`);
  }
  for (const f of fichiers.filter((f) => contenu(f.chemin))) {
    if (f.statut === "D") perimetre.avertissements.push(`Suppression de ${f.chemin} : à confirmer par un modérateur.`);
    else if (!/^(veille|tutoriels|fiches)\/[^/]+\.md$/.test(f.chemin) || f.chemin.endsWith(".11tydata.md")) {
      perimetre.erreurs.push(`${f.chemin} : seul un fichier Markdown directement dans veille/, tutoriels/ ou fiches/ est accepté.`);
    }
  }
  if (perimetre.erreurs.length || perimetre.avertissements.length) rapport.push(perimetre);

  const aVerifier = fichiers.filter((f) => f.statut !== "D" && /^(veille|tutoriels|fiches)\/[^/]+\.md$/.test(f.chemin));
  const domaines = domainesExistants();
  const concurrentes = horsLigne ? new Map() : await prConcurrentes(aVerifier.map((f) => f.chemin));

  for (const { chemin } of aVerifier) {
    const resultat = verifierContenu(chemin, readFileSync(path.join(RACINE, chemin), "utf8"), { domaines });
    const { erreurs, avertissements, data, corps } = resultat;
    for (const n of concurrentes.get(chemin) ?? []) {
      avertissements.push(`La PR #${n} modifie déjà ce fichier : se coordonner pour éviter le travail en double.`);
    }
    if (!horsLigne && data) {
      if (data.cve && /^CVE-\d{4}-\d{4,}$/.test(data.cve)) {
        const r = await cveExiste(data.cve);
        if (r.erreur) erreurs.push(r.erreur);
        if (r.avertissement) avertissements.push(r.avertissement);
      }
      for (const r of await Promise.all(liensDe(data, corps).map(verifierLien))) {
        if (r.erreur) erreurs.push(r.erreur);
        if (r.avertissement) avertissements.push(r.avertissement);
      }
    }
    rapport.push({ chemin, erreurs, avertissements });
  }

  // Affichage, résumé de l'exécution et code de sortie.
  let nbErreurs = 0;
  let nbAvertissements = 0;
  const lignesResume = ["## Contrôles des contributions", "", "| Fichier | Erreurs | Avertissements |", "|---|---|---|"];
  for (const { chemin, erreurs, avertissements } of rapport) {
    console.log(`\n${uneLigne(chemin)} : ${erreurs.length ? `${erreurs.length} erreur(s)` : "conforme"}${avertissements.length ? `, ${avertissements.length} avertissement(s)` : ""}`);
    erreurs.forEach((m) => annoter("error", chemin, m));
    avertissements.forEach((m) => annoter("warning", chemin, m));
    nbErreurs += erreurs.length;
    nbAvertissements += avertissements.length;
    const cellule = (l) => (l.length ? l.map((m) => m.replace(/\|/g, "\\|")).join("<br>") : "—");
    lignesResume.push(`| \`${chemin}\` | ${cellule(erreurs)} | ${cellule(avertissements)} |`);
  }
  if (!rapport.length) console.log("Aucune contribution à vérifier.");
  console.log(`\nBilan : ${nbErreurs} erreur(s), ${nbAvertissements} avertissement(s).`);
  if (process.env.GITHUB_STEP_SUMMARY && rapport.length) appendFileSync(process.env.GITHUB_STEP_SUMMARY, lignesResume.join("\n") + "\n");
  return nbErreurs ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = await principal(process.argv.slice(2));
}
