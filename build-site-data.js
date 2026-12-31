// build-site-data.js
// Resolve every source in sources.config.js, keep the dehumidifiers, match
// them to data/models.json, join data/specs.json, and write web/data/site.json,
// the single file the front end reads. This is the one command the refresh
// workflow runs before `next build`.
//
//   node build-site-data.js                  # every source, approved or not
//   DF_APPROVED_ONLY=1 node build-site-data.js   # approved sources only (CI)
//   DF_OFFLINE=1 node build-site-data.js     # no network (sample or empty build)
//
// Offers that match no model go to data/review.json (gitignored) and never
// reach a page. The plan is in CLAUDE.md under "Data pipeline".

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { SOURCES } from './sources.config.js';
import { fetchAllProducts, productsToOffers } from './src/adapters/shopify.js';
import { affiliateOffers, shopHomeLinks } from './src/affiliate.js';
import { fetchAllProducts as fetchWooProducts } from './src/adapters/woocommerce.js';
import { fetchSovrnOffers } from './src/adapters/sovrn.js';
import { loadProducts, saveProducts } from './src/product-cache.js';
import { addBarcodes } from './src/barcodes.js';
import { keepProduct } from './src/filter.js';
import { buildMatcher } from './src/match.js';
import { loadHistory, saveHistory, recordDay, summarise, ukDay } from './src/history.js';

const OFFLINE = process.env.DF_OFFLINE === '1';

// Shops that have not yet given permission are pulled in local builds only.
// The refresh workflow sets DF_APPROVED_ONLY=1, and any GitHub Actions run
// defaults to it, so an unapproved shop's prices never deploy.
const APPROVED_ONLY = process.env.DF_APPROVED_ONLY
  ? process.env.DF_APPROVED_ONLY === '1'
  : process.env.GITHUB_ACTIONS === 'true';

// What a healthy live build looks like. A run under the floor is treated as a
// fetch failure, not as the shops having sold out. Raise it as the catalogue
// grows (Filmproof's partial outage at its largest shop halved the site while
// every page still rendered, which is worse than a failed build). It stays 0
// while no shop is approved, since the deployed build then has no sources.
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

const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const readJson = (f, fallback) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : fallback);

const fetchProducts = (src) => (src.kind === 'woocommerce'
  ? fetchWooProducts(src.baseUrl, { category: src.category })
  : fetchAllProducts(src.baseUrl));

// Returns { offers, live }. `live` is true only when the offers came from a
// live fetch just now.
async function resolveOffers(src, catalogue) {
  try {
    if (src.kind === 'sovrn') {
      if (OFFLINE) return { offers: [], live: false, products: 0 };
      // Fatal on failure, unlike a shop's live fetch: Sovrn has no sample to
      // fall back on, and the per-shop guard would stop the build anyway.
      const cached = loadProducts(src.retailer);
      const r = await fetchSovrnOffers(catalogue, {
        siteKey: process.env.SOVRN_SITE_KEY,
        secretKey: process.env.SOVRN_SECRET_KEY,
        merchants: src.merchants,
        cached,
      });
      saveProducts(src.retailer, r.raw);
      const byShop = {};
      for (const o of r.offers) byShop[o.retailer] = (byShop[o.retailer] || 0) + 1;
      const heldOut = Object.values(r.held).reduce((a, b) => a + b, 0);
      console.log(
        `  ${src.retailer}: live${r.lookups ? '' : ' (cached pull)'}, ${Object.keys(r.raw).length} EANs looked up, ` +
        `${r.offers.length} offers from ${Object.keys(byShop).length} merchants` +
        (heldOut ? `, ${heldOut} results from merchants not in its list left out` : '')
      );
      for (const [shop, n] of Object.entries(byShop).sort((a, b) => b[1] - a[1])) console.log(`    ${shop}: ${n}`);
      return { offers: r.offers, live: true, products: r.offers.length };
    }
    if (src.kind === 'shopify' || src.kind === 'woocommerce') {
      if (!OFFLINE && src.baseUrl) {
        try {
          const cached = loadProducts(src.retailer);
          const all = cached || await fetchProducts(src);
          if (!cached) saveProducts(src.retailer, all);
          const kept = all.filter((p) => keepProduct(src, p));
          // Only Shopify has the single-product endpoint with barcodes.
          const bc = src.kind === 'shopify'
            ? await addBarcodes(kept, { retailer: src.retailer, baseUrl: src.baseUrl })
            : { fetched: 0, failed: 0 };
          const offers = productsToOffers(kept, { retailer: src.retailer, baseUrl: src.baseUrl });
          console.log(
            `  ${src.retailer}: live${cached ? ' (cached pull)' : ''}, ${all.length} products, ` +
            `${kept.length} dehumidifiers, ${offers.length} offers` +
            (bc.fetched || bc.failed ? ` (${bc.fetched} barcode lookups${bc.failed ? `, ${bc.failed} failed` : ''})` : '')
          );
          return { offers, live: true, products: kept.length };
        } catch (e) {
          console.warn(`  ${src.retailer}: live fetch failed (${e.message})`);
        }
      }
      if (src.sample) {
        const products = JSON.parse(readFileSync(src.sample, 'utf8')).products.filter((p) => keepProduct(src, p));
        const offers = productsToOffers(products, { retailer: src.retailer, baseUrl: src.baseUrl || 'https://example.com' });
        return { offers, live: false, products: products.length };
      }
      return { offers: [], live: false, products: 0 };
    }
    console.warn(`  ${src.retailer}: no adapter for kind "${src.kind}"; skipping`);
    return { offers: [], live: false, products: 0 };
  } catch (e) {
    if (src.kind === 'sovrn') throw e;
    console.warn(`  ${src.retailer}: source error (${e.message}); skipping`);
    return { offers: [], live: false, products: 0 };
  }
}

// An offer's stock is true, false, or null when the source doesn't say
// (every Sovrn offer). Unconfirmed offers count as available: they rank with
// the in-stock ones, cheapest first (a confirmed one first on a tie), and can
// be the best price, which then carries stockConfirmed: false so pages can
// say so. Out-of-stock offers come last, and a model with nothing available
// has no best price.
const available = (o) => o.inStock !== false;
const rankOffers = (a, b) =>
  (available(b) - available(a)) || (a.price - b.price) || ((b.inStock === true) - (a.inStock === true));

// Prices that can't be right. Sovrn once gave a £299.99 John Lewis listing as
// £8. An offer under the floor, or under half the median of at least three
// other offers for the same model, goes to review instead of the page. No
// domestic dehumidifier we list sells for under £30 (the cheapest was £64.96
// when this was written).
// Disposable moisture traps do sell for a few pounds, so their floor is £1.
const PRICE_FLOOR = 30;
const DISPOSABLE_FLOOR = 1;
function implausiblePrice(o, all, floor) {
  if (o.price < floor) return `price £${o.price} is under £${floor}`;
  const others = all.filter((x) => x !== o).map((x) => x.price).sort((a, b) => a - b);
  if (others.length < 3) return null;
  const median = others[Math.floor(others.length / 2)];
  return o.price < median / 2 ? `price £${o.price} is under half the median of other offers (£${median})` : null;
}

// One offer per shop per model. A shop that lists a model twice (Aircare does)
// or once per colour keeps its cheapest in-stock listing.
function onePerShop(offers) {
  const byShop = new Map();
  for (const o of [...offers].sort(rankOffers)) if (!byShop.has(o.retailer)) byShop.set(o.retailer, o);
  return [...byShop.values()].sort(rankOffers);
}

async function run() {
  const sources = SOURCES.filter((s) => !APPROVED_ONLY || s.approved);
  const held = SOURCES.length - sources.length;
  console.log(
    `Resolving ${sources.length} sources${OFFLINE ? ' (offline mode)' : ''}` +
    (held ? ` (${held} not yet approved, left out: DF_APPROVED_ONLY)` : '') + '...'
  );

  const catalogue = readJson('./data/models.json', []);
  const offers = [];
  const empty = [];
  const perShop = [];
  for (const src of sources) {
    if (src.requiresEnv && !process.env[src.requiresEnv]) {
      console.log(`  ${src.retailer}: skipped, ${src.requiresEnv} is not set`);
      continue;
    }
    const resolved = await resolveOffers(src, catalogue);
    const srcOffers = affiliateOffers(src, resolved.offers);
    const { products } = resolved;
    offers.push(...srcOffers);
    // A network's offers carry their merchant's name, so it is counted by the
    // names it brought in.
    const names = new Set(srcOffers.map((o) => o.retailer).concat(src.retailer));
    perShop.push({ retailer: src.retailer, names, approved: !!src.approved, products, offers: srcOffers.length });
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

  // --- match ----------------------------------------------------------------
  const specs = readJson('./data/specs.json', { models: {} }).models || {};
  const match = buildMatcher(catalogue);

  const matched = new Map();   // slug -> offers
  const review = [];
  const conflicts = [];
  for (const o of offers) {
    const r = match(o);
    if (r.model) {
      if (!matched.has(r.model.slug)) matched.set(r.model.slug, []);
      matched.get(r.model.slug).push({ ...o, matchedVia: r.via });
      if (r.conflict) conflicts.push({ retailer: o.retailer, title: o.title, url: o.url, matchedTo: r.model.slug, conflict: r.conflict });
    } else {
      review.push({
        retailer: o.retailer, title: o.title, vendor: o.vendor, barcode: o.barcode,
        price: o.price, inStock: o.inStock, productType: o.productType, url: o.url, reason: r.reason,
      });
    }
  }

  // Drop prices that can't be right, before choosing one offer per shop.
  for (const [slug, mo] of matched) {
    const floor = specs[slug]?.type === 'disposable' ? DISPOSABLE_FLOOR : PRICE_FLOOR;
    const bad = mo.map((o) => [o, implausiblePrice(o, mo, floor)]).filter(([, why]) => why);
    for (const [o, why] of bad) {
      review.push({
        retailer: o.retailer, title: o.title, vendor: o.vendor, barcode: o.barcode,
        price: o.price, inStock: o.inStock, productType: o.productType, url: o.url, reason: `${slug}: ${why}`,
      });
    }
    if (bad.length) matched.set(slug, mo.filter((o) => !bad.some(([b]) => b === o)));
  }

  const models = [];
  for (const m of catalogue) {
    const mo = matched.get(m.slug);
    if (!mo?.length) continue;
    const ranked = onePerShop(mo).map((o) => ({
      retailer: o.retailer,
      retailerSlug: slugify(o.retailer),
      title: o.title,
      price: o.price,
      inStock: o.inStock,
      url: o.url,
      // The shop's home page, where the offer's url is a network's redirect.
      ...(o.shopUrl ? { shopUrl: o.shopUrl } : {}),
      ...(o.network ? { network: o.network } : {}),
      // A shop read directly whose link alone goes through the network.
      ...(o.linkOnly ? { linkOnly: true } : {}),
      barcode: o.barcode,
      image: o.image,
      matchedVia: o.matchedVia,
    }));
    const inStock = ranked.filter(available);
    models.push({
      slug: m.slug,
      path: `/product/${m.slug}/`,
      brand: m.brand,
      brandSlug: slugify(m.brand),
      model: m.model,
      mpn: m.mpn || null,
      display: `${m.brand} ${m.model}`,
      eans: m.eans || [],
      asin: m.asin || null,
      amazon: m.amazon !== false,
      // false for no eBay row, or the words to search eBay for.
      ebay: m.ebay ?? null,
      image: ranked.find((o) => o.image)?.image || null,
      specs: specs[m.slug] || null,
      offers: ranked,
      best: inStock[0] ? { price: inStock[0].price, retailer: inStock[0].retailer, stockConfirmed: inStock[0].inStock === true } : null,
      priceRange: inStock.length ? { low: inStock[0].price, high: inStock[inStock.length - 1].price } : null,
    });
  }

  if (!OFFLINE && models.length < MIN_MODELS) {
    console.error(
      `ERROR: ${models.length} models with offers, expected ${MIN_MODELS}+. ` +
      `This looks like a live-fetch failure, not a real catalogue. ` +
      `Set DF_MIN_MODELS to lower the floor for a one-off.`
    );
    process.exit(1);
  }

  // --- price history ----------------------------------------------------------
  // A live run records today's best prices on the state branch (seeding
  // history.json on a first run); an offline run only reads it. Each model
  // carries its own summary into site.json for the chart and the flag.
  const today = ukDay();
  const history = loadHistory(STATE_DIR);
  if (!OFFLINE) {
    const n = recordDay(history, models, today);
    saveHistory(STATE_DIR, history);
    console.log(`Price history: recorded ${n} models for ${today} in ${join(STATE_DIR, 'history.json')}.`);
  }
  for (const m of models) m.history = summarise(history, m.slug, today);

  mkdirSync('./web/data', { recursive: true });
  writeFileSync('./web/data/site.json', JSON.stringify(models, null, 2) + '\n');
  // When these prices were pulled, for a "prices checked" line. Stamped here
  // rather than at `next build` so it dates the data, not the deploy.
  // `shops`: affiliate links to the home page of each shop that has a
  // programme, for the Stores menu (src/affiliate.js).
  writeFileSync('./web/data/meta.json', JSON.stringify({
    updatedAt: new Date().toISOString(),
    shops: shopHomeLinks(sources, process.env, slugify),
  }) + '\n');
  // Lean index for client-side search (no offers, keeps it small).
  const searchIndex = models.map((m) => ({ slug: m.slug, path: m.path, display: m.display, brand: m.brand, best: m.best }));
  writeFileSync('./web/data/search-index.json', JSON.stringify(searchIndex) + '\n');

  mkdirSync('./data', { recursive: true });
  review.sort((a, b) => a.retailer.localeCompare(b.retailer) || a.title.localeCompare(b.title));
  // `unmatched` never reaches a page; `conflicts` did match, on the title, but
  // carry an EAN that belongs to another model, which is worth a look.
  writeFileSync('./data/review.json', JSON.stringify({ unmatched: review, conflicts }, null, 2) + '\n');

  // --- report ---------------------------------------------------------------
  console.log('\nPer shop:');
  for (const s of perShop) {
    const n = models.filter((m) => m.offers.some((o) => s.names.has(o.retailer))).length;
    const unmatched = review.filter((r) => s.names.has(r.retailer)).length;
    console.log(`  ${s.retailer}${s.approved ? '' : ' (not approved)'}: ${s.products} dehumidifiers, ` +
      `${s.offers} offers, ${n} models matched, ${unmatched} offers to review`);
  }
  const multi = models.filter((m) => m.offers.length >= 2);
  console.log(`\nModels at two or more shops: ${multi.length}`);
  for (const m of multi) console.log(`  ${m.display}: ${m.offers.map((o) => `${o.retailer} £${o.price.toFixed(2)}${o.inStock === false ? ' (out)' : o.inStock == null ? ' (?)' : ''}`).join(', ')}`);
  if (conflicts.length) {
    console.log(`\nEAN conflicts, matched on the title instead: ${conflicts.length}`);
    for (const c of conflicts) console.log(`  ${c.retailer}: ${c.title} (${c.conflict})`);
  }
  console.log(`\nWrote web/data/site.json: ${models.length} models, ${offers.length} offers fetched, ` +
    `${review.length} unmatched and ${conflicts.length} EAN conflicts in data/review.json.`);
}

run().catch((e) => { console.error(e); process.exit(1); });
