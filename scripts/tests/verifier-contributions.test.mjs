// Tests des contrôles automatiques : node --test (ou npm test).
// Les fichiers d'exemple sont dans tests/exemples/ ; chacun est vérifié sous le chemin qu'il aurait
// dans le dépôt. Aucun appel réseau : seuls les contrôles hors ligne sont testés ici.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { lireFrontMatter, liensDe, verifierContenu } from "../verifier-contributions.mjs";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, "../..");
const exemple = (nom) => readFileSync(path.join(ICI, "exemples", nom), "utf8");
const verifier = (chemin, nom) => verifierContenu(chemin, exemple(nom), { racine: RACINE });
const contient = (liste, fragment) => liste.some((m) => m.includes(fragment));

test("front matter : valeurs simples, listes en ligne, listes à tirets, commentaires", () => {
  const { data, corps } = lireFrontMatter(exemple("veille-valide.md"));
  assert.equal(data.cve, "CVE-2024-3094");
  assert.equal(data.environnement, "linux");
  assert.deepEqual(data.domaines, ["Linux", "SSH"]);
  assert.equal(data.sources.length, 2);
  assert.match(corps, /^## Résumé/m);
  assert.equal(lireFrontMatter("pas de front matter"), null);
});

test("analyse conforme : aucune erreur, aucun avertissement", () => {
  const r = verifier("veille/CVE-2024-3094.md", "veille-valide.md");
  assert.deepEqual(r.erreurs, []);
  assert.deepEqual(r.avertissements, []);
});

test("analyse non conforme : champ manquant, valeurs non permises, formats, restes du modèle", () => {
  const r = verifier("veille/CVE-2024-3094.md", "veille-invalide.md");
  assert.ok(contient(r.erreurs, "« gravite » manquant"));
  assert.ok(contient(r.erreurs, "« environnement » : « serveur »"));
  assert.ok(contient(r.erreurs, "« exploitee » : « peut-être »"));
  assert.ok(contient(r.erreurs, "AAAA-MM-JJ"));
  assert.ok(contient(r.erreurs, "https://"));
  assert.ok(contient(r.erreurs, "« pseudo » vient du modèle"));
  assert.ok(contient(r.erreurs, "« titre » : « CVE-AAAA-NNNN"));
  assert.ok(contient(r.avertissements, "Aucune source officielle"));
  assert.ok(contient(r.avertissements, "Sections du modèle absentes"));
});

test("nom de fichier = identifiant", () => {
  const analyse = verifier("veille/CVE-2024-9999.md", "veille-valide.md");
  assert.ok(contient(analyse.erreurs, "« CVE-2024-3094.md » attendu"));
  const fiche = verifier("fiches/nmap2.md", "fiche-nom-incorrect.md");
  assert.ok(contient(fiche.erreurs, "« nmap-avance.md » attendu"));
});

test("tutoriel : rattaché à une analyse existante, nommé CVE-environnement", () => {
  assert.deepEqual(verifier("tutoriels/CVE-2026-39104-windows.md", "tutoriel-valide.md").erreurs, []);
  const orphelin = verifier("tutoriels/CVE-2025-0001-linux.md", "tutoriel-sans-analyse.md");
  assert.ok(contient(orphelin.erreurs, "Aucune analyse « veille/CVE-2025-0001.md »"));
});

test("domaines : 5 au plus, orthographe alignée sur le site", () => {
  const r = verifier("fiches/nmap-avance.md", "fiche-nom-incorrect.md");
  assert.ok(contient(r.erreurs, "de 1 à 5 domaines"));
  assert.ok(contient(r.avertissements, "« réseau » : le site emploie déjà l'orthographe « Réseau »"));
});

test("contenu dangereux : secret bloquant ; données personnelles, mots et long code signalés", () => {
  // La clé est assemblée ici, et non écrite dans un fichier, pour ne pas déclencher la détection
  // de secrets de GitHub sur le dépôt lui-même.
  const cle = ["-----BEGIN ", "OPENSSH PRIVATE KEY-----\nAAAA\n-----END ", "OPENSSH PRIVATE KEY-----"].join("");
  const r = verifierContenu("fiches/netcat.md", exemple("fiche-dangereuse.md") + "\n" + cle + "\n", { racine: RACINE });
  assert.ok(contient(r.erreurs, "Secret probable (clé privée)"));
  assert.ok(contient(r.avertissements, "adresse e-mail"));
  assert.ok(contient(r.avertissements, "numéro de téléphone"));
  assert.ok(contient(r.avertissements, "Mots signalés : débile"));
  assert.ok(contient(r.avertissements, "Bloc de code de 70 lignes"));
});

test("liens : sources et liens du texte, sans doublon ni ponctuation finale", () => {
  const { data, corps } = lireFrontMatter(exemple("veille-valide.md"));
  const liens = liensDe(data, corps + "\nVoir https://nvd.nist.gov/vuln/detail/CVE-2024-3094. Et https://xz.tukaani.org/.");
  assert.equal(liens.filter((l) => l.includes("nvd.nist.gov")).length, 1);
  assert.ok(liens.includes("https://xz.tukaani.org/"));
});

test("le contenu d'exemple du site passe les contrôles (hors ligne)", () => {
  const fichiers = ["veille", "tutoriels", "fiches"].flatMap((d) =>
    execFileSync("git", ["ls-files", `${d}/*.md`], { cwd: RACINE, encoding: "utf8" }).split("\n").filter(Boolean),
  );
  assert.ok(fichiers.length >= 5);
  // Lève une exception (code de sortie 1) si une erreur est trouvée.
  execFileSync(process.execPath, ["scripts/verifier-contributions.mjs", "--hors-ligne", ...fichiers], { cwd: RACINE });
});
