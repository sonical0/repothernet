/**
 * Repris de veille-aggregator (src/feedxml.js), projet personnel d'un membre de l'équipe :
 * agrégateur de veille (dépôt privé), copié sans modification, hors ce commentaire d'en-tête.
 *
 * Lecture tolérante des flux .xml (RSS 0.9x / 1.0 RDF / 2.0, Atom) : décodage selon le bon jeu de
 * caractères, nettoyage des caractères interdits, entités HTML dans du XML, « & » non échappés,
 * et message clair quand l'adresse renvoie une page HTML au lieu d'un flux.
 */

/** Jeu de caractères d'une réponse : en-tête Content-Type, sinon BOM, sinon prologue <?xml encoding=…?>, sinon UTF-8. */
export function detectCharset(bytes, contentType = '') {
  const fromHeader = /charset\s*=\s*["']?([\w.:-]+)/i.exec(contentType)?.[1];
  if (fromHeader) return fromHeader.toLowerCase();
  if (bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) return 'utf-8';
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return 'utf-16le';
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return 'utf-16be';
  const head = Buffer.from(bytes.subarray(0, 300)).toString('latin1');
  return /<\?xml[^>]*\bencoding\s*=\s*["']([\w.:-]+)["']/i.exec(head)?.[1]?.toLowerCase() || 'utf-8';
}

/** Octets → texte, en respectant le jeu de caractères ; inconnu → UTF-8. */
export function decodeFeedBody(bytes, contentType = '') {
  const buf = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let label = detectCharset(buf, contentType);
  if (label === 'iso-8859-1' || label === 'latin1' || label === 'us-ascii') label = 'windows-1252'; // ce que les navigateurs font
  let text;
  try { text = new TextDecoder(label).decode(buf); } catch { text = new TextDecoder('utf-8').decode(buf); }
  // Le prologue annonce parfois un jeu de caractères que le texte décodé n'est plus : on le neutralise.
  return text.replace(/^﻿/, '').replace(/(<\?xml[^>]*\bencoding\s*=\s*)["'][\w.:-]+["']/i, '$1"UTF-8"');
}

const HTML_ENTITIES = {
  nbsp: 160, iexcl: 161, cent: 162, pound: 163, euro: 8364, copy: 169, reg: 174, deg: 176, plusmn: 177, times: 215, divide: 247,
  laquo: 171, raquo: 187, lsquo: 8216, rsquo: 8217, ldquo: 8220, rdquo: 8221, sbquo: 8218, bdquo: 8222, hellip: 8230,
  ndash: 8211, mdash: 8212, bull: 8226, middot: 183, trade: 8482, sect: 167, para: 182, oelig: 339, OElig: 338,
  agrave: 224, aacute: 225, acirc: 226, atilde: 227, auml: 228, aring: 229, aelig: 230, ccedil: 231,
  egrave: 232, eacute: 233, ecirc: 234, euml: 235, igrave: 236, iacute: 237, icirc: 238, iuml: 239,
  ograve: 242, oacute: 243, ocirc: 244, otilde: 245, ouml: 246, ugrave: 249, uacute: 250, ucirc: 251, uuml: 252,
  Agrave: 192, Aacute: 193, Acirc: 194, Auml: 196, Ccedil: 199, Egrave: 200, Eacute: 201, Ecirc: 202, Euml: 203,
  Icirc: 206, Iuml: 207, Ocirc: 212, Ouml: 214, Ugrave: 217, Ucirc: 219, Uuml: 220, szlig: 223, ntilde: 241,
};

/** Nettoie le texte hors sections CDATA : caractères interdits, entités HTML, « & » isolés. */
export function sanitizeXml(xml) {
  const clean = (s) => s
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, '')
    .replace(/&([A-Za-z][A-Za-z0-9]*);/g, (m, name) => {
      if (['amp', 'lt', 'gt', 'quot', 'apos'].includes(name)) return m;
      return name in HTML_ENTITIES ? String.fromCodePoint(HTML_ENTITIES[name]) : m;
    })
    .replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g, '&amp;');
  return String(xml).split(/(<!\[CDATA\[[\s\S]*?\]\]>)/).map((part, i) => (i % 2 ? part : clean(part))).join('');
}

/** Vrai si le texte ressemble à une page web et non à un flux (adresse qui renvoie du HTML). */
export function looksLikeHtml(text) {
  const head = String(text).slice(0, 600).replace(/^[﻿\s]+/, '');
  return /^<!doctype\s+html|^<html[\s>]/i.test(head) || (/<head[\s>]/i.test(head) && !/<(rss|feed|rdf:RDF)\b/i.test(head));
}
