// build-site-data.js
// Resolve every source in sources.config.js, keep the dehumidifiers, and write
// web/data/site.json, the single file the front end reads. This is the one
// command the refresh workflow runs before `next build`.
//
//   node build-site-data.js            # live fetch for every source
//   DF_OFFLINE=1 node build-site-data.js   # no network (sample or empty build)
//
// Build step 1 (scaffold) stops at the offers: there is no model list yet, so
// site.json is an empty model list and the site is the holding page. Step 2
// adds data/models.json and src/match.js, step 3 data/specs.json, and step 5
// the price-history append. The plan is in CLAUDE.md under "Data pipeline".

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { SOURCES } from './sources.config.js';
import { fetchAllProducts, productsToOffers } from './src/adapters/shopify.js';
import { fetchAllProducts as fetchWooProducts } from './src/adapters/woocommerce.js';
import { loadProducts } from './src/product-cache.js';

const OFFLINE = process.env.DF_OFFLINE === '1';

// What a healthy live build looks like. A run under the floor is treated as a
// fetch failure, not as the shops having sold out. 0 until there is a model
// list to match against; raise it once the catalogue is real (Filmproof's
// partial outage at its largest shop halved the site while every page still
// rendered, which is worse than a failed build).
const MIN_MODELS = Number(process.env.DF_MIN_MODELS || 0);

// Shops allowed to contribute nothing, by retailer name, comma-separated: the
// escape hatch for a shop that has stopped selling dehumidifiers and is on its
// way out of SOURCES. The per-shop guard below is otherwise absolute.
const MAY_BE_EMPTY = new Set(
  (process.env.DF_ALLOW_EMPTY_SHOPS || '')
    .split(',').map((s) => s.trim()).filter(Boolean)
);

// The workflow extracts the catalogue-state branch here and commits it back
// after a successful deploy. See "State branch" in CLAUDE.md.
const STATE_DIR = process.env.DF_STATE_DIR || './state';

// Keep dehumidifiers, drop accessories (hoses, filters, spare tanks). Shops
// label their catalogues differently, so the product type, tags and title
// all count. Tightened per shop in build step 2.
const ACCESSORY = /\b(hose|filter|spare|replacement|tank only|bracket|remote|cover)\b/i;
const dehumidifierish = (o) =>
  (/dehumidifier/i.test(o.productType || '') ||
    (o.tags || []).some((t) => /dehumidifier/i.test(t)) ||
    /dehumidifier/i.test(o.title || '')) &&
  !ACCESSORY.test(o.title || '');

const fetchProducts = (src) => (src.kind === 'woocommerce'
  ? fetchWooProducts(src.baseUrl, { category: src.category })
  : fetchAllProducts(src.baseUrl));

// Returns { offers, live }. `live` is true only when the offers came from a
// live fetch just now.
async function resolveOffers(src) {
  try {
    if (src.kind === 'shopify' || src.kind === 'woocommerce') {
      if (!OFFLINE && src.baseUrl) {
        try {
          const cached = loadProducts(src.retailer);
          const products = cached || await fetchProducts(src);
          const offers = productsToOffers(products, { retailer: src.retailer, baseUrl: src.baseUrl }).filter(dehumidifierish);
          console.log(`  ${src.retailer}: live${cached ? ' (cached pull)' : ''}, ${offers.length} dehumidifier offers`);
          return { offers, live: true };
        } catch (e) {
          console.warn(`  ${src.retailer}: live fetch failed (${e.message})`);
        }
      }
      if (src.sample) {
        const products = JSON.parse(readFileSync(src.sample, 'utf8')).products;
        const offers = productsToOffers(products, { retailer: src.retailer, baseUrl: src.baseUrl || 'https://example.com' }).filter(dehumidifierish);
        return { offers, live: false };
      }
      return { offers: [], live: false };
    }
    console.warn(`  ${src.retailer}: no adapter for kind "${src.kind}"; skipping`);
    return { offers: [], live: false };
  } catch (e) {
    console.warn(`  ${src.retailer}: source error (${e.message}); skipping`);
    return { offers: [], live: false };
  }
}

// Seeds the state directory on a first run, and leaves an existing one as it
// is. Step 5 appends the day's lowest price per model to history.json here.
function seedState() {
  mkdirSync(STATE_DIR, { recursive: true });
  const file = join(STATE_DIR, 'history.json');
  if (!existsSync(file)) {
    writeFileSync(file, JSON.stringify({ version: 1, models: {} }, null, 2) + '\n');
    console.log(`Seeded ${file}.`);
  }
}

async function run() {
  console.log(`Resolving ${SOURCES.length} sources${OFFLINE ? ' (offline mode)' : ''}...`);
  const offers = [];
  const empty = [];
  for (const src of SOURCES) {
    const { offers: srcOffers } = await resolveOffers(src);
    offers.push(...srcOffers);
    if (srcOffers.length === 0 && !MAY_BE_EMPTY.has(src.retailer)) empty.push(src.retailer);
  }

  // Per-shop guard: a shop in SOURCES whose live pull yields nothing means the
  // fetch failed or the shop restructured its catalogue. Stop the build by
  // name rather than let the shop quietly vanish from the site.
  if (!OFFLINE && empty.length > 0) {
    console.error(
      `ERROR: ${empty.length} shop(s) contributed no dehumidifier offers: ${empty.join(', ')}. ` +
      `Check the per-source lines above. Set DF_ALLOW_EMPTY_SHOPS="${empty.join(',')}" if a ` +
      `shop really has stopped selling them, or DF_OFFLINE=1 for a build without the network.`
    );
    process.exit(1);
  }

  // No model list until build step 2, so nothing is matched yet and every
  // offer would go to the review file. The site renders the holding page.
  const models = [];

  if (!OFFLINE && models.length < MIN_MODELS) {
    console.error(
      `ERROR: ${models.length} models with offers, expected ${MIN_MODELS}+. ` +
      `This looks like a live-fetch failure, not a real catalogue. ` +
      `Set DF_MIN_MODELS to lower the floor for a one-off.`
    );
    process.exit(1);
  }

  mkdirSync('./web/data', { recursive: true });
  writeFileSync('./web/data/site.json', JSON.stringify(models, null, 2) + '\n');
  // When these prices were pulled, for a "prices checked" line. Stamped here
  // rather than at `next build` so it dates the data, not the deploy.
  writeFileSync('./web/data/meta.json', JSON.stringify({ updatedAt: new Date().toISOString() }) + '\n');
  // Lean index for client-side search (no offers, keeps it small).
  const searchIndex = models.map((m) => ({ slug: m.slug, display: m.display, brand: m.brand, best: m.best }));
  writeFileSync('./web/data/search-index.json', JSON.stringify(searchIndex) + '\n');

  if (!OFFLINE) seedState();

  console.log(`Wrote web/data/site.json: ${models.length} models, ${offers.length} offers fetched.`);
}

run().catch((e) => { console.error(e); process.exit(1); });
