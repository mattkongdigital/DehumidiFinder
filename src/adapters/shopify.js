// adapters/shopify.js
// Every Shopify storefront exposes a public, read-only list of its published
// products at  https://the-shop.com/products.json  — no API key, no login.
// It's the same catalogue data the shop's own storefront runs on.
//
// This adapter does two separable jobs:
//   1. fetchAllProducts() — page through that endpoint and collect raw products
//   2. productsToOffers()  — flatten each product's variants into the one
//                            offer shape every adapter outputs
// Keeping them separate means the mapping can be unit-tested with a fixture,
// no network required.

// --- 1. fetch -------------------------------------------------------------
// fetchImpl is injectable so tests can pass a fake; in real use it's global
// fetch (Node 18+). limit maxes out at 250 per Shopify's rules.
//
// country=GB is not optional. A shop on Shopify Markets prices products.json
// in the visitor's local currency, picked from their IP, and the deploy runs
// on a GitHub runner in the US. On Filmproof four shops answered in rounded
// US dollars that the site then printed as pounds. Shops without Markets
// ignore the parameter. It must be country, not currency=GBP: the latter also
// shifted prices at a shop that was already in sterling.
export async function fetchAllProducts(baseUrl, opts = {}) {
  const { fetchImpl = fetch, limit = 250, maxPages = 40, delayMs = 500, retries = [2000, 8000, 30000] } = opts;
  const clean = baseUrl.replace(/\/+$/, '');
  const all = [];

  for (let page = 1; page <= maxPages; page++) {
    const url = `${clean}/products.json?limit=${limit}&page=${page}&country=GB`;
    const res = await fetchPage(fetchImpl, url, retries);

    const body = await res.json();
    const batch = body.products || [];
    if (batch.length === 0) break;      // ran past the last page
    all.push(...batch);
    if (batch.length < limit) break;    // partial page = last page
    await sleep(delayMs);               // be a polite guest
  }
  return all;
}

// One page, retried on a 5xx, a 429 or a dropped connection. Shopify
// storefronts throw the odd one-off 500 that answers normally seconds later,
// and one failed request used to cost the whole deploy, because
// build-site-data rightly refuses to publish with a shop missing. Any other
// 4xx is not retried: that is the shop telling us something, not a blip.
// Throws once the retries run out, so a shop that is really down still stops
// the build.
export async function fetchPage(fetchImpl, url, retries = [2000, 8000, 30000]) {
  for (let attempt = 0; ; attempt++) {
    let res = null, err = null;
    try {
      res = await fetchImpl(url, {
        headers: { 'User-Agent': 'DehumidiFinderBot/0.1 (+https://dehumidifinder.co.uk)' },
      });
    } catch (e) { err = e; }
    if (res && res.ok) return res;
    if (res && res.status < 500 && res.status !== 429) throw new Error(`${url} -> HTTP ${res.status}`);
    if (attempt >= retries.length) throw err || new Error(`${url} -> HTTP ${res.status}`);
    await sleep(backoff(res, retries[attempt]));
  }
}

// A 429 is the shop asking us to slow down, and the default retries are too
// short for it: a big shop can throttle around page 10. Honour Retry-After
// when the shop sends one, and otherwise wait far longer than for a 5xx blip.
function backoff(res, base) {
  if (!res || res.status !== 429) return base;
  const after = Number(res.headers?.get?.('retry-after'));
  if (Number.isFinite(after) && after > 0) return Math.min(after, 120) * 1000;
  return Math.max(base * 4, 15000);
}

// --- 2. map ---------------------------------------------------------------
// A Shopify product holds one or more variants (a colour, a bundle with a
// spare filter). Each sellable variant is one offer, in the shape every
// adapter outputs so the matcher never needs to know where an offer came from.
// The matcher (src/match.js, build step 2) reads `barcode` first, as the EAN,
// then a model number from `title`.
export function productsToOffers(products, { retailer, baseUrl }) {
  const clean = baseUrl.replace(/\/+$/, '');
  const offers = [];

  for (const p of products) {
    const vendor = p.vendor || '';
    const startsWithVendor =
      vendor && p.title.toLowerCase().startsWith(vendor.toLowerCase());
    const namePrefix = startsWithVendor ? '' : (vendor ? vendor + ' ' : '');

    for (const v of p.variants || []) {
      const label = v.title && v.title.toLowerCase() !== 'default title' ? ' ' + v.title : '';
      offers.push({
        retailer,
        retailerSku: v.sku || `${p.id}-${v.id}`,
        title: `${namePrefix}${p.title}${label}`.trim(),
        // The shop's own product name, without the variant.
        listing: `${namePrefix}${p.title}`.trim(),
        vendor,
        // Shopify's variant barcode field. Most shops put the EAN here; some
        // leave it empty or put their own code in it, so the matcher checks
        // it is 13 digits before trusting it.
        barcode: (v.barcode || '').trim() || null,
        price: parseFloat(v.price),
        inStock: v.available !== false,
        // A variant reshaped from another platform (./woocommerce.js) brings
        // its own URL, since only Shopify serves /products/<handle>.
        url: v.url || `${clean}/products/${p.handle}?variant=${v.id}`,
        productType: p.product_type || '',
        tags: p.tags || [],
        image: p.images?.[0]?.src || null,
      });
    }
  }
  return offers;
}

export function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
