// lib/data.js — the front end's only data source.
// site.json is produced by `node build-site-data.js` at the project root. It is
// generated, not committed: run that first, or `next build` has nothing to read.

import site from '../data/site.json';
import meta from '../data/meta.json';

export function getModels() {
  return site;
}

export function getModel(slug) {
  return site.find((m) => m.slug === slug) || null;
}

// When build-site-data.js last pulled live prices, as an ISO timestamp.
export function getUpdatedAt() {
  return meta.updatedAt;
}

// The affiliate link to a shop's home page, by retailer slug, for the Stores
// menu: { home, url, network }, or null for a shop with no programme (its
// home page is linked directly).
export function getShopLink(slug) {
  return meta.shops?.[slug] || null;
}

export function getShopLinks() {
  return meta.shops || {};
}

export { gbp } from './format';

// Used for canonicals, the sitemap and robots.txt.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://dehumidifinder.co.uk').replace(/\/$/, '');
