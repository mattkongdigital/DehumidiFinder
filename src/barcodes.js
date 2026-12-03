// barcodes.js
// Shopify's bulk /products.json leaves out every variant's barcode, but the
// single-product endpoint /products/<handle>.json includes it. The barcode is
// the EAN the matcher trusts most, so each kept dehumidifier's detail is
// fetched once and its barcodes copied onto the bulk pull's variants.
//
// Barcodes almost never change, so they are cached per shop in
// data/products/<shop>-barcodes.json (gitignored) for MAX_AGE_MS, keyed by
// variant id. A local rebuild re-fetches only new products. Prices and stock
// still come from the bulk pull: the detail endpoint has no `available` flag.
//
// A detail fetch that fails leaves that product without a barcode rather than
// failing the build; the matcher falls back to the model code in the title.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchPage, sleep } from './adapters/shopify.js';

const DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'products');
const MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const fileFor = (retailer) => join(DIR, `${slug(retailer)}-barcodes.json`);

function load(retailer) {
  try { return JSON.parse(readFileSync(fileFor(retailer), 'utf8')); } catch { return {}; }
}

// Mutates `products`: every variant gets `barcode` from the cache or a fresh
// detail fetch. Returns how many products were fetched and how many failed.
export async function addBarcodes(products, { retailer, baseUrl, fetchImpl = fetch, delayMs = 300 }) {
  const clean = baseUrl.replace(/\/+$/, '');
  const cache = load(retailer);
  const now = Date.now();
  let fetched = 0, failed = 0;

  for (const p of products) {
    const variants = p.variants || [];
    const fresh = variants.length > 0 && variants.every((v) => {
      const c = cache[v.id];
      return c && now - c.at < MAX_AGE_MS;
    });
    if (!fresh) {
      try {
        const res = await fetchPage(fetchImpl, `${clean}/products/${p.handle}.json?country=GB`, [2000, 8000]);
        const detail = (await res.json()).product || {};
        for (const v of detail.variants || []) cache[v.id] = { barcode: (v.barcode || '').trim() || null, at: now };
        fetched++;
      } catch (e) {
        failed++;
        console.warn(`    ${retailer}: no detail for ${p.handle} (${e.message})`);
      }
      await sleep(delayMs);
    }
    for (const v of variants) {
      if (!v.barcode && cache[v.id]?.barcode) v.barcode = cache[v.id].barcode;
    }
  }

  mkdirSync(DIR, { recursive: true });
  writeFileSync(fileFor(retailer), JSON.stringify(cache));
  return { fetched, failed };
}
