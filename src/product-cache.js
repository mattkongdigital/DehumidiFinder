// product-cache.js
// Saves each shop's raw products for the length of one refresh, so a second
// step that needs the same shop's products (Filmproof had a catalogue step
// and a price step) reuses one pull instead of hitting the shop twice. Both
// steps then see exactly the same data. Only build-site-data.js reads it for
// now.
//
// Only a fresh file counts. A cache left over from an earlier local run is
// stale prices, so anything older than MAX_AGE_MS is ignored and the shop is
// fetched live. In CI the checkout is clean, so the only cache there is the
// one this run just wrote.

import { readFileSync, writeFileSync, mkdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'products');
const MAX_AGE_MS = 3 * 60 * 60 * 1000;

const fileFor = (retailer) =>
  join(DIR, `${retailer.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.json`);

export function saveProducts(retailer, products) {
  mkdirSync(DIR, { recursive: true });
  writeFileSync(fileFor(retailer), JSON.stringify(products));
}

export function loadProducts(retailer) {
  const file = fileFor(retailer);
  try {
    if (Date.now() - statSync(file).mtimeMs > MAX_AGE_MS) return null;
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}
