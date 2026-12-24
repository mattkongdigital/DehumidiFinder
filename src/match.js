// match.js
// Matches each offer to one model in data/models.json, or to none.
//
// Order of trust:
//   1. EAN. The variant barcode, from the single-product endpoint (see
//      src/barcodes.js), trusted only when it is 13 digits. A model lists every
//      EAN it is sold under: makers re-issue them (Aircare sells the EcoAir
//      DC12 MK3 under a different EAN from the other shops).
//   2. Model code in the title, normalised ("DD1 Classic MK6", "DC12 MK3",
//      "Arete One 20L"), and only when the brand agrees.
//
// SKUs are never used. Shops put their own codes there, an EAN, or the wrong
// model's code (Aircare lists a DC12 MK3 under SKU "DC12 MK2").
//
// Anything that matches nothing, or two models equally well, is returned
// unmatched with a reason, and build-site-data.js writes it to
// data/review.json. It never reaches a page.

// Brand spellings, normalised, mapped to one key. A model's `brand` in
// models.json goes through the same function, so add a spelling here when a
// shop writes a brand some new way.
const BRAND_ALIASES = {
  'ecoair': 'ecoair', 'eco air': 'ecoair',
  'meaco': 'meaco', 'meacodry': 'meaco',
  'black decker': 'black-decker', 'black and decker': 'black-decker', 'blackdecker': 'black-decker',
  'ebac': 'ebac',
  'duux': 'duux',
  'woods': 'woods',
  'igenix': 'igenix',
  'brolin': 'brolin',
  'prem i air': 'prem-i-air', 'premiair': 'prem-i-air',
  'dlux': 'dlux', 'dlux dehumidifiers': 'dlux',
  'olimpia splendid': 'olimpia-splendid',
  'clarke': 'clarke',
  'homcom': 'homcom',
  'pro breeze': 'pro-breeze', 'probreeze': 'pro-breeze',
  'delonghi': 'delonghi', 'de longhi': 'delonghi',
  'russell hobbs': 'russell-hobbs',
  'morphy richards': 'morphy-richards',
  'bosch': 'bosch',
  'midea': 'midea',
  'daewoo': 'daewoo',
  'electrolux': 'electrolux',
  'beldray': 'beldray',
  'swan': 'swan',
  'status': 'status',
  'tower': 'tower',
  'devola': 'devola',
  'dimplex': 'dimplex',
  'tcp': 'tcp', 'tcp smart': 'tcp',
  'vonhaus': 'vonhaus', 'von haus': 'vonhaus',
  'sealey': 'sealey',
  'draper': 'draper',
  'faithfull': 'faithfull', 'faithfull powerplus': 'faithfull', 'faithfull power plus': 'faithfull',
  'broughton': 'broughton',
  'trotec': 'trotec',
  'master': 'master',
  'dri eaz': 'dri-eaz', 'drieaz': 'dri-eaz',
  'heylo': 'heylo',
  'xpower': 'xpower',
  // SmartAir and Drew&Cole are both High Street TV's brands; B&Q lists the
  // SmartAir Dry Zone as a Drew&Cole.
  'smartair': 'smartair', 'smart air': 'smartair', 'drew cole': 'smartair',
};

// Lowercase words and numbers only. Joins the spellings shops vary on:
// "MK 6" / "Mk6" / "MK-6", "12 Litres" / "12L" / "12L/Day", "+" / "&" / "and".
export function normalise(s) {
  return ` ${String(s || '')} `
    .toLowerCase()
    .replace(/[+&]/g, ' ')
    .replace(/[^a-z0-9.]+/g, ' ')
    .replace(/(?<!\d)\.|\.(?!\d)/g, ' ')
    .replace(/\bmk\s+(\d)/g, 'mk$1')
    .replace(/\b(\d+(?:\.\d+)?)\s*(?:l|ltr|litre|litres|liter|liters)\b/g, '$1l')
    .replace(/\s+/g, ' ')
    .trim();
}

export function brandKey(s) {
  const n = normalise(s);
  if (BRAND_ALIASES[n]) return BRAND_ALIASES[n];
  // Longest alias found at the start of the string ("Black and Decker 12
  // Litre ..." -> black-decker).
  let best = null;
  for (const alias of Object.keys(BRAND_ALIASES)) {
    if ((n === alias || n.startsWith(alias + ' ')) && (!best || alias.length > best.length)) best = alias;
  }
  return best ? BRAND_ALIASES[best] : null;
}

const isEan = (b) => typeof b === 'string' && /^\d{13}$/.test(b);

// Does `needle` occur in `hay` as whole words?
const hasWords = (hay, needle) => ` ${hay} `.includes(` ${needle} `);

export function buildMatcher(models) {
  const byEan = new Map();
  for (const m of models) {
    for (const e of m.eans || []) {
      if (byEan.has(e) && byEan.get(e) !== m) throw new Error(`EAN ${e} is on two models: ${byEan.get(e).slug} and ${m.slug}`);
      byEan.set(e, m);
    }
  }
  const coded = models.map((m) => ({ m, brand: brandKey(m.brand), codes: (m.codes || []).map(normalise) }));

  // Returns { model, via: 'ean' | 'code', conflict? } or { model: null, reason }.
  //
  // An EAN match is overruled when the title names a different model on its
  // own. Shops copy barcodes between listings: Aircare gives its EcoAir Summit
  // S the DC12 MK3's EAN, and its DD3 Simple the DD3 Slimline's. The offer
  // then goes to the model its title names, and `conflict` records the clash
  // for data/review.json.
  return function match(offer) {
    const r = matchAny(offer);
    const why = r.model && titleRule(r.model, offer.title);
    return why ? { model: null, reason: `${r.model.slug}: ${why}` } : r;
  };

  // A model's optional `title: { needs, not }` in models.json, for products
  // whose refills and bigger packs are sold under near identical titles (the
  // disposable moisture traps): the title must hold one of `needs` and none
  // of `not`, as whole words. Sovrn's EAN search is loose, so without it a
  // pack of refills could be priced as the trap itself.
  function titleRule(m, offerTitle) {
    if (!m.title) return null;
    const title = normalise(offerTitle);
    const has = (w) => hasWords(title, normalise(w));
    if (m.title.needs?.length && !m.title.needs.some(has)) return `the title has none of "${m.title.needs.join('", "')}"`;
    const bad = (m.title.not || []).find(has);
    return bad ? `the title says "${bad}"` : null;
  }

  function matchAny(offer) {
    const byCode = matchCode(offer);
    if (isEan(offer.barcode) && byEan.has(offer.barcode)) {
      const m = byEan.get(offer.barcode);
      if (byCode.model && byCode.model !== m) {
        return { ...byCode, conflict: `EAN ${offer.barcode} is ${m.slug}, title says ${byCode.model.slug}` };
      }
      // A title that names another capacity, but no model code, can't be
      // trusted to be this model either. Sovrn gave John Lewis's "Arete One
      // Dehumidifier & Air Purifier, 25L" under the 20L's EAN.
      const wrongSize = sizeClash(m, offer.title);
      if (!byCode.model && wrongSize) {
        // The EAN still names the brand. When that brand has exactly one
        // model of the size the title gives, the offer is that model under a
        // sibling's barcode (Very lists Morphy Richards's only 30L under the
        // 25L's EAN). More than one, or none, and it goes to review.
        const sibling = sizeSibling(m, offer.title);
        if (sibling) {
          return { model: sibling, via: 'size', conflict: `EAN ${offer.barcode} is ${m.slug}, title gives the size of ${sibling.slug}` };
        }
        return { model: null, reason: `EAN ${offer.barcode} is ${m.slug}, but the title says ${wrongSize}` };
      }
      return { model: m, via: 'ean' };
    }
    return byCode;
  }

  // The litres a model's codes or name give as a word of their own ("arete
  // one 20l", not "dd8l" or "dh10l"), against those in the title. Returns the
  // title's figures when the model names one and the title names only others.
  // The name counts for models matched on EAN alone (most Pro Breeze, whose
  // smart and plain versions share every title word, so their codes are part
  // numbers that titles never carry).
  function sizeClash(m, title) {
    const litres = (s) => normalise(s).split(' ').filter((w) => /^\d+(\.\d+)?l$/.test(w));
    const own = new Set([...(m.codes || []), m.model || ''].flatMap(litres));
    if (!own.size) return null;
    const said = litres(title);
    return said.length && !said.some((w) => own.has(w)) ? said.join(', ') : null;
  }

  // The one other model of the same brand whose codes or name give every
  // litres figure the title gives, or null.
  function sizeSibling(m, title) {
    const litres = (s) => normalise(s).split(' ').filter((w) => /^\d+(\.\d+)?l$/.test(w));
    const said = litres(title);
    const brand = brandKey(m.brand);
    const fits = coded.filter(({ m: o, brand: ob }) => {
      if (o === m || ob !== brand) return false;
      const own = new Set([...(o.codes || []), o.model || ''].flatMap(litres));
      return said.every((w) => own.has(w));
    });
    return fits.length === 1 ? fits[0].m : null;
  }

  function matchCode(offer) {
    const title = normalise(offer.title);
    const brand = brandKey(offer.vendor) || brandKey(offer.title);
    let best = [];
    let bestLen = 0;
    for (const { m, brand: mb, codes } of coded) {
      if (brand && mb && brand !== mb) continue;
      if (!brand && !hasWords(title, normalise(m.brand))) continue;
      for (const c of codes) {
        if (!hasWords(title, c)) continue;
        const len = c.split(' ').length;
        if (len > bestLen) { best = [m]; bestLen = len; }
        else if (len === bestLen && !best.includes(m)) best.push(m);
      }
    }
    if (best.length === 1) return { model: best[0], via: 'code' };
    if (best.length > 1) return { model: null, reason: `ambiguous: ${best.map((m) => m.slug).join(', ')}` };
    return {
      model: null,
      reason: isEan(offer.barcode) ? `no model with EAN ${offer.barcode} or a matching code` : 'no EAN and no matching code',
    };
  }
}
