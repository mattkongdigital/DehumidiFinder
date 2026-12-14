// tools/sovrn-discover.js
// Finds dehumidifiers that the allowlisted Sovrn merchants sell and that
// data/models.json does not list yet, so the owner can pick which to add.
//
//   NODE_USE_ENV_PROXY=1 SOVRN_SITE_KEY=... node tools/sovrn-discover.js
//
// It searches Sovrn by keyword ("<brand> dehumidifier" for each brand in
// BRANDS, plus a plain "dehumidifier"), keeps results whose title says
// dehumidifier and whose merchant is in the Sovrn source's `merchants`
// allowlist, drops any that src/match.js already matches to a model, and
// groups the rest by the model code in the title. It prints a shortlist and
// writes data/discover.json (gitignored).
//
// This is a research tool, not part of the build: keyword results are loose
// (the build uses EAN lookups only), so a candidate still needs its EAN from
// two sources and its maker's figures before it goes into models.json.
// It never requests a result's deeplink: following one records a click.
// The secret key is read as the build reads it (SOVRN_SECRET_KEY, or the
// cloud session proxy's placeholder).

import { writeFileSync, readFileSync } from 'node:fs';
import { SOURCES } from '../sources.config.js';
import { fetchJson } from '../src/adapters/sovrn.js';
import { buildMatcher, normalise } from '../src/match.js';
import { sleep } from '../src/adapters/shopify.js';

const API = 'https://comparisons.sovrn.com/api/affiliate/v3.5/sites';
const BRANDS = [
  "De'Longhi", 'Russell Hobbs', 'Midea', 'Tristar', 'Pro Breeze', 'Black+Decker',
  'Ebac', 'EcoAir', 'Meaco', 'Igenix', 'Inventor', 'Princess', 'Swan', 'Beldray',
  'Dimplex', 'Honeywell', 'Electrolux', 'Daewoo', 'Morphy Richards', 'Duronic',
  'VonHaus', 'Homcom', 'Woods', 'Trotec', 'Olimpia Splendid', 'Prem-I-Air',
  'Clarke', 'Sealey', 'Draper', 'Hisense', 'Philips', 'Dyson', 'Breville',
  'Salter', 'Tower', 'Bionaire', 'Challenge', 'Devola', 'Lakeland', 'Kenwood',
];
// Makers whose own sites wait on the owner's Awin approach (CLAUDE.md, Specs).
const AWIN_BRANDS = /\b(meaco|duux|dlux)\b/i;
// Words that are not a model code even though they hold a digit.
const NOT_CODE = /^(\d+(l|ltr|ltrs|litre|litres|w|m2|db|ml|pt|pints?|pc)?|\d+l\d*|\d+v|mk\d+|r290|gb|uk|2in1|3in1)$/;

const src = SOURCES.find((s) => s.kind === 'sovrn');
const siteKey = process.env.SOVRN_SITE_KEY;
if (!siteKey) { console.error('SOVRN_SITE_KEY is not set'); process.exit(1); }
const models = JSON.parse(readFileSync(new URL('../data/models.json', import.meta.url)));
const match = buildMatcher(models);

const queries = [...BRANDS.map((b) => `${b} dehumidifier`), 'dehumidifier', 'dehumidifier 12L', 'dehumidifier 20L', 'mini dehumidifier', 'desiccant dehumidifier'];
const seen = new Map(); // merchant|name -> result
const otherMerchants = {};
for (const q of queries) {
  const url = `${API}/${encodeURIComponent(siteKey)}/compare/prices/gbp_en/by/accuracy?` +
    new URLSearchParams({ 'search-keywords': q, limit: '50' });
  let results = [];
  try { results = await fetchJson(fetch, url, process.env.SOVRN_SECRET_KEY); }
  catch (e) { console.error(`"${q}": ${e.message}`); }
  for (const p of results) {
    if (!/dehumid/i.test(p.name || '')) continue;
    const merchant = p.merchant?.name || '';
    if (!src.merchants[merchant]) { otherMerchants[merchant] = (otherMerchants[merchant] || 0) + 1; continue; }
    const key = `${merchant}|${p.name}`;
    if (!seen.has(key)) seen.set(key, { query: q, merchant: src.merchants[merchant].name, name: p.name, price: Number(p.salePrice), currency: p.currency });
  }
  await sleep(200);
}

// The model code in a title: words mixing letters and digits that are not a
// size, a wattage or "MK2". Falls back to the normalised title.
function codeOf(name) {
  const words = normalise(name).trim().split(/\s+/);
  const codes = words.filter((w) => /[a-z]/.test(w) && /\d/.test(w) && w.length >= 4 && !NOT_CODE.test(w));
  return codes.length ? codes.join(' ') : null;
}

const known = [];
const groups = new Map();
for (const r of seen.values()) {
  const slug = match({ title: r.name, vendor: '', barcode: null }).model?.slug;
  if (slug) { known.push({ ...r, slug }); continue; }
  const code = codeOf(r.name);
  const key = code || normalise(r.name).trim();
  if (!groups.has(key)) groups.set(key, { code, listings: [] });
  groups.get(key).listings.push(r);
}

const candidates = [...groups.values()].map((g) => {
  const prices = g.listings.map((l) => l.price).filter((p) => p > 0);
  const name = g.listings[0].name;
  const flags = [];
  if (!g.code) flags.push('no model code');
  if (/\bmini\b|\b\d{3,4} ?ml\b|\b[0-2](\.\d)? ?l(itre)?\b/i.test(name)) flags.push('mini?');
  if (/desiccant/i.test(name)) flags.push('desiccant');
  if (prices.some((p) => p < 30)) flags.push('price under £30');
  if (AWIN_BRANDS.test(name)) flags.push('Awin brand, maybe a listed model under another title');
  if (/refurb|graded|ex.?display|filter|spare|replacement/i.test(name)) flags.push('not a new unit?');
  return {
    code: g.code,
    name,
    shops: [...new Set(g.listings.map((l) => l.merchant))].sort(),
    low: prices.length ? Math.min(...prices) : null,
    high: prices.length ? Math.max(...prices) : null,
    flags,
    listings: g.listings,
  };
}).sort((a, b) => b.shops.length - a.shops.length || (a.flags.length - b.flags.length) || a.name.localeCompare(b.name));

writeFileSync(new URL('../data/discover.json', import.meta.url), JSON.stringify({
  ranAt: new Date().toISOString(), queries: queries.length, candidates, known, otherMerchants,
}, null, 2) + '\n');

const money = (p) => (p == null ? '?' : `£${p.toFixed(2)}`);
console.log(`${queries.length} searches, ${seen.size} dehumidifier listings at allowlisted shops: ` +
  `${known.length} already in models.json, ${candidates.length} candidate models.\n`);
for (const c of candidates) {
  const price = c.low === c.high ? money(c.low) : `${money(c.low)} to ${money(c.high)}`;
  console.log(`${c.shops.length}  ${c.name}\n   ${c.code || '(no code)'} | ${c.shops.join(', ')} | ${price}${c.flags.length ? ' | ' + c.flags.join(', ') : ''}`);
}
const others = Object.entries(otherMerchants).sort((a, b) => b[1] - a[1]).slice(0, 15);
console.log(`\nDehumidifier results from merchants not in the allowlist: ${others.map(([m, n]) => `${m} ${n}`).join(', ')}`);
