// Tests du robot CERT-FR : node --test scripts/tests/proposer-sujets.test.mjs (sans réseau).
import assert from "node:assert/strict";
import { test } from "node:test";
import { choisirSujets, dateFr, extraireItems, redigerIssue } from "../proposer-sujets.mjs";

// Extrait d'un flux réel du CERT-FR (forme du 2026-12-02), avec une entité HTML et un « & » non échappé.
const FLUX = `<?xml version='1.0' encoding='UTF-8'?>
<rss version="2.0"><channel><title>CERT-FR</title>
<item><title>Multiples vulnérabilités dans OpenSSL (24 novembre 2026)</title>
<link>https://www.cert.cyber.gouv.fr/avis/CERTFR-2026-AVI-1613/</link>
<description>De multiples vulnérabilités ont été découvertes dans OpenSSL &amp; LibreSSL&nbsp;: déni de service.</description>
<pubDate>Tue, 24 Nov 2026 00:00:00 +0000</pubDate></item>
<item><title>Vulnérabilité dans OpenSSH (01 juillet 2024)</title>
<link>https://www.cert.cyber.gouv.fr/alerte/CERTFR-2024-ALE-009/</link>
<description><![CDATA[La vulnérabilité critique CVE-2024-6387 permet une exécution de code & plus.]]></description>
<pubDate>Mon, 01 Jul 2024 00:00:00 +0000</pubDate></item>
</channel></rss>`;

const publication = (type, cves, jour = 24) => ({
  type,
  titre: `Multiples vulnérabilités dans OpenSSL (${jour} novembre 2026)`,
  lien: "https://www.cert.cyber.gouv.fr/avis/CERTFR-2026-AVI-1613/",
  date: new Date(Date.UTC(2026, 10, jour)),
  cves,
  produits: ["OpenSSL"],
  risques: ["Déni de service à distance"],
  resume: "De multiples vulnérabilités ont été découvertes dans OpenSSL.",
});

test("flux : titre, lien, date et description, entités décodées", () => {
  const items = extraireItems(FLUX);
  assert.equal(items.length, 2);
  assert.equal(items[0].titre, "Multiples vulnérabilités dans OpenSSL (24 novembre 2026)");
  assert.equal(items[0].lien, "https://www.cert.cyber.gouv.fr/avis/CERTFR-2026-AVI-1613/");
  assert.equal(items[0].date.toISOString(), "2026-11-24T00:00:00.000Z");
  assert.match(items[0].description, /OpenSSL & LibreSSL : déni/);
  assert.match(items[1].description, /CVE-2024-6387/);
});

test("sélection : CVE déjà vues écartées, doublons entre avis, limite par avis et par exécution", () => {
  const pubs = [publication("alerte", ["CVE-2026-1001", "CVE-2026-1002"]), publication("avis", ["CVE-2026-1002", "CVE-2026-1003", "CVE-2026-1004"])];
  const cves = (sujets) => sujets.map((s) => s.cve);
  assert.deepEqual(cves(choisirSujets(pubs, new Set())), ["CVE-2026-1001", "CVE-2026-1002"]);
  assert.deepEqual(cves(choisirSujets(pubs, new Set(["CVE-2026-1001"]))), ["CVE-2026-1002", "CVE-2026-1003"]);
  assert.deepEqual(cves(choisirSujets(pubs, new Set(), { maxParAvis: 5 })), ["CVE-2026-1001", "CVE-2026-1002", "CVE-2026-1003", "CVE-2026-1004"]);
  assert.deepEqual(cves(choisirSujets(pubs, new Set(), { max: 3, maxParAvis: 5 })), ["CVE-2026-1001", "CVE-2026-1002", "CVE-2026-1003"]);
});

test("issue : titre sans la date, lien vers l'avis, marche à suivre, alerte mise en avant", () => {
  const avis = redigerIssue({ cve: "CVE-2026-84785", pub: publication("avis", []) });
  assert.equal(avis.titre, "CVE-2026-84785 : Multiples vulnérabilités dans OpenSSL");
  assert.ok(avis.corps.includes("[Multiples vulnérabilités dans OpenSSL (24 novembre 2026)](https://www.cert.cyber.gouv.fr/avis/CERTFR-2026-AVI-1613/)"));
  assert.ok(avis.corps.includes("`veille/CVE-2026-84785.md`"));
  assert.ok(avis.corps.includes("**Domaines suggérés** : `OpenSSL`"));
  assert.ok(!avis.corps.includes("exploitation active"));
  const alerte = redigerIssue({ cve: "CVE-2026-84785", pub: publication("alerte", []) });
  assert.ok(alerte.corps.includes("exploitation active"));
});

test("dates en français, « 1er » pour le premier du mois", () => {
  assert.equal(dateFr(new Date(Date.UTC(2026, 11, 1))), "1er décembre 2026");
  assert.equal(dateFr(new Date(Date.UTC(2026, 10, 24))), "24 novembre 2026");
});
