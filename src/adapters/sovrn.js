// adapters/sovrn.js
// Offers from UK retailers that DehumidiFinder reaches through Sovrn Commerce,
// an affiliate network, via its Price Comparisons API (v3.5):
//
//   GET https://comparisons.sovrn.com/api/affiliate/v3.5/sites/{site key}
//       /compare/prices/gbp_en/by/accuracy?barcode={EAN}
//   authorization: secret {secret key}
//
// Unlike the Shopify adapter, this one is not one shop: it looks up every EAN
// in data/models.json and returns the best listing per merchant, so a single
// source brings in B&Q, Currys, John Lewis and the rest. Each result becomes an
// offer in the same shape productsToOffers() outputs, with the merchant as the
// retailer, and goes through src/match.js like any other offer: the EAN it was
// found under is its barcode, and a title naming another model overrules it
// (Sovrn's results by EAN sometimes include a neighbouring size).
//
// Only EAN lookups are used. Keyword search returns unrelated products
// (cosmetics, golf and cycling shops for dehumidifier names), and a model with
// no EAN is not looked up at all.
//
// Two things Sovrn does not give, which the rest of the site allows for:
//   - Stock. The API has no availability field, so every offer has
//     inStock: null ("not confirmed"). See rankOffers() in build-site-data.js.
//   - The shop's own product URL. `deeplink` is Sovrn's tracked redirect, with
//     the target encoded, so it is the offer's url. Never request a deeplink
//     from the build: that would record a click.
//
// Merchants are an allowlist (MERCHANTS in sources.config.js): Sovrn covers
// tens of thousands of merchants, most of them irrelevant, and some ruled out
// on purpose (Back Market sells refurbished units; makers with an Awin
// programme wait until the owner approaches them). A result from any other
// merchant is counted in the log and dropped.

import { sleep } from './shopify.js';
import { isSellableUnit } from '../filter.js';

const API = 'https://comparisons.sovrn.com/api/affiliate/v3.5/sites';
const MARKET = 'gbp_en';

// Looks up every EAN of every model. Returns { offers, raw, lookups, held },
// where `raw` is { ean: results[] } for the product cache and `held` counts
// results from merchants outside the allowlist, by name.
export async function fetchSovrnOffers(models, opts) {
  const { siteKey, secretKey, merchants, fetchImpl = fetch, delayMs = 120, cached = null } = opts;
  if (!siteKey) throw new Error('SOVRN_SITE_KEY is not set');
  const raw = cached ? { ...cached } : {};
  let lookups = 0;

  for (const m of models) {
    for (const ean of m.eans || []) {
      if (raw[ean]) continue;
      const url = `${API}/${encodeURIComponent(siteKey)}/compare/prices/${MARKET}/by/accuracy?` +
        new URLSearchParams({ barcode: ean, limit: '20' });
      raw[ean] = await fetchJson(fetchImpl, url, secretKey);
      lookups += 1;
      await sleep(delayMs); // the account allows 100 requests a second; stay far below it
    }
  }

  const { offers, held } = resultsToOffers(raw, merchants);
  return { offers, raw, lookups, held };
}

// Sovrn results, keyed by the EAN they were found under, to offers. Pure, so
// it can be tested with a fixture.
export function resultsToOffers(raw, merchants) {
  const offers = [];
  const held = {};
  for (const [ean, results] of Object.entries(raw)) {
    for (const p of results || []) {
      const name = p.merchant?.name || '';
      const shop = merchants[name];
      if (!shop) { held[name] = (held[name] || 0) + 1; continue; }
      // A UK merchant answering in another currency would be printed as
      // pounds, so stop rather than misprice (as the Shopify adapter does).
      if (p.currency !== 'GBP') throw new Error(`Sovrn: ${name} answered in ${p.currency} for EAN ${ean}`);
      const price = Number(p.salePrice);
      if (!(price > 0) || !p.deeplink) continue;
      // The shared rules the shops' pulls get: a maker's own shop (Pro Breeze)
      // lists refurbished units under the new unit's EAN, and the cheaper one
      // would win as the shop's price.
      if (!isSellableUnit({ title: p.name })) continue;
      offers.push({
        retailer: shop.name,
        retailerSku: String(p.id),
        title: p.name,
        listing: p.name,
        vendor: '',
        barcode: ean,
        price,
        inStock: null,
        url: p.deeplink,
        shopUrl: shop.home,
        network: 'sovrn',
        productType: '',
        tags: [],
        image: p.image || p.thumbnail || null,
      });
    }
  }
  return { offers, held };
}

// One lookup, retried on a 5xx, a 429 or a dropped connection, like the
// Shopify adapter's fetchPage(). Sovrn answers a bad or missing secret key
// with a 500 whose message is "authorization error", which no retry fixes.
export async function fetchJson(fetchImpl, url, secretKey, retries = [2000, 8000, 30000]) {
  // Without a key in the environment the request goes out with a placeholder,
  // which a Claude Code cloud session's proxy replaces with the saved network
  // secret. In CI the workflow passes SOVRN_SECRET_KEY.
  const headers = { authorization: `secret ${secretKey || 'placeholder'}`, accept: 'application/json' };
  for (let attempt = 0; ; attempt++) {
    let res = null, err = null, body = '';
    try {
      res = await fetchImpl(url, { headers });
      body = await res.text();
    } catch (e) { err = e; }
    if (res && res.ok) {
      const data = JSON.parse(body);
      if (!Array.isArray(data)) throw new Error(`Sovrn: expected a list, got ${body.slice(0, 120)}`);
      return data;
    }
    if (/authorization error/i.test(body)) {
      throw new Error('Sovrn refused the secret key (authorization error). Check SOVRN_SECRET_KEY and SOVRN_SITE_KEY');
    }
    const safeUrl = url.replace(/sites\/[^/]+/, 'sites/…');
    if (res && res.status < 500 && res.status !== 429) throw new Error(`${safeUrl} -> HTTP ${res.status}`);
    if (attempt >= retries.length) throw err || new Error(`${safeUrl} -> HTTP ${res.status}`);
    await sleep(retries[attempt]);
  }
}
