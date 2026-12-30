// lib/catalogue.js — everything the pages derive from site.json: which hubs a
// model belongs to, which hubs and brand pages are published, and the order
// models are listed in. Pages read the catalogue through here and data.js only.

import { getModels, getShopLink } from './data';
import { TYPE_HUBS, USE_CASE_HUBS, SIZE_HUBS, FEATURE_HUBS, TANK_HUBS, MIN_HUB_PRODUCTS, hubPath, productPath, brandPath, sizeHubOf, tankHubOf } from './urls';
import { maxLitres } from './format';

export { maxLitres };

// Use cases come from the specs, so a model with an empty spec entry sits in
// no use-case hub until its specs are filled. A rule only ever reads a value
// the maker published: null never counts as yes. Commercial units (specs
// `commercial: true`, sold by their maker as commercial, industrial or site
// units) sit in the commercial hub alone among the use cases: the others are
// for rooms in a home.
const USE_CASE_RULES = {
  // Laundry mode, as the maker names it.
  'drying-clothes': (s) => !s.commercial && s.features?.laundryMode === true,
  // Room dehumidifiers that hold a humidity level or take out 10 litres a day
  // or more. Minis are for cupboards, not damp rooms.
  'mould-and-condensation': (s) =>
    !s.commercial && s.type !== 'mini' && (s.features?.humidistat === true || (maxLitres(s) ?? 0) >= 10),
  // 40 dB or quieter at its quietest stated setting.
  bedroom: (s) => !s.commercial && s.noiseDb != null && s.noiseDb <= 40,
  // Desiccants keep working in the cold, and minis fit small spaces.
  'caravan-boat': (s) => !s.commercial && (s.type === 'desiccant' || s.type === 'mini'),
  // Sold by the maker as a commercial, industrial or site unit.
  commercial: (s) => s.commercial === true,
};

export function useCasesOf(model) {
  const s = model.specs;
  if (!s) return [];
  return Object.keys(USE_CASE_HUBS).filter((slug) => USE_CASE_RULES[slug](s));
}

// Disposable dehumidifiers (moisture traps) are a different kind of product:
// no motor, a few pounds, and no litres a day. They have their own hub, and
// stay out of lists that compare machines.
export const isDisposable = (m) => m.specs?.type === 'disposable';
export const electricModels = () => getModels().filter((m) => !isDisposable(m));

export function typeOf(model) {
  const t = model.specs?.type;
  return t && TYPE_HUBS[t] ? t : null;
}

// The size hub a model's headline litres a day puts it in. Minis are for
// cupboards and have their own hub, so they sit in no size band.
// The feature hubs a model is in: a Wi-Fi app makes it smart.
const FEATURE_RULES = {
  smart: (s) => s.features?.wifi === true,
};

export function featuresOf(model) {
  const s = model.specs;
  if (!s) return [];
  return Object.keys(FEATURE_HUBS).filter((slug) => FEATURE_RULES[slug](s));
}

export function sizeOf(model) {
  const s = model.specs;
  if (!s || s.type === 'mini') return null;
  return sizeHubOf(maxLitres(s));
}

// The tank hub a model's water tank puts it in. A disposable's tankLitres is
// what its tub holds, not a tank to empty, so it sits in none.
export function tankOf(model) {
  return isDisposable(model) ? null : tankHubOf(model.specs?.tankLitres);
}

// Models with an in-stock price first, cheapest first; then the rest by name.
export function byPrice(a, b) {
  if (a.best && b.best) return a.best.price - b.best.price || a.display.localeCompare(b.display);
  if (a.best) return -1;
  if (b.best) return 1;
  return a.display.localeCompare(b.display);
}

function hubModels(slug) {
  const models = getModels();
  if (TYPE_HUBS[slug]) return models.filter((m) => typeOf(m) === slug);
  if (USE_CASE_HUBS[slug]) return models.filter((m) => useCasesOf(m).includes(slug));
  if (SIZE_HUBS[slug]) return models.filter((m) => sizeOf(m) === slug);
  if (FEATURE_HUBS[slug]) return models.filter((m) => featuresOf(m).includes(slug));
  if (TANK_HUBS[slug]) return models.filter((m) => tankOf(m) === slug);
  return [];
}

// A hub is published only with MIN_HUB_PRODUCTS models or more, so there is
// never a thin or empty page. Use cases are listed first, then types, then
// sizes, smallest first, then features, then water tanks, smallest first.
export function getHubs() {
  const all = [
    ...Object.entries(USE_CASE_HUBS).map(([slug, h]) => ({ slug, kind: 'use-case', ...h })),
    ...Object.entries(TYPE_HUBS).map(([slug, h]) => ({ slug, kind: 'type', ...h })),
    ...Object.entries(SIZE_HUBS).map(([slug, h]) => ({ slug, kind: 'size', ...h })),
    ...Object.entries(FEATURE_HUBS).map(([slug, h]) => ({ slug, kind: 'feature', ...h })),
    ...Object.entries(TANK_HUBS).map(([slug, h]) => ({ slug, kind: 'tank', ...h })),
  ];
  return all
    .map((h) => ({ ...h, path: hubPath(h.slug), models: hubModels(h.slug).sort(byPrice) }))
    .filter((h) => h.models.length >= MIN_HUB_PRODUCTS);
}

export function getHub(slug) {
  return getHubs().find((h) => h.slug === slug) || null;
}

// The hubs a model appears in, use cases first, then its type, then its size,
// then its features, then its water tank.
export function hubsOf(model) {
  const mine = new Set([...useCasesOf(model), typeOf(model), sizeOf(model), ...featuresOf(model), tankOf(model)].filter(Boolean));
  return getHubs().filter((h) => mine.has(h.slug));
}

// Breadcrumbs go Home › Dehumidifiers › primary hub › product. The primary hub
// is the model's first published use case, else its type hub, else its size
// hub, else a feature hub, else a tank hub, else none.
export function primaryHub(model) {
  return hubsOf(model)[0] || null;
}

// Brand pages need MIN_HUB_PRODUCTS models too.
export function getBrands() {
  const by = new Map();
  for (const m of getModels()) {
    if (!by.has(m.brandSlug)) by.set(m.brandSlug, { slug: m.brandSlug, name: m.brand, models: [] });
    by.get(m.brandSlug).models.push(m);
  }
  return [...by.values()]
    .map((b) => ({ ...b, path: brandPath(b.slug), models: b.models.sort(byPrice) }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function getPublishedBrands() {
  return getBrands().filter((b) => b.models.length >= MIN_HUB_PRODUCTS);
}

export function getBrand(slug) {
  return getPublishedBrands().find((b) => b.slug === slug) || null;
}

// The shops whose prices are in this build, with how many models each lists.
export function getRetailers() {
  const by = new Map();
  for (const m of getModels()) {
    for (const o of m.offers) {
      // A network's offer links to its redirect, so it brings the shop's own
      // home page as shopUrl.
      if (!by.has(o.retailerSlug)) {
        by.set(o.retailerSlug, {
          slug: o.retailerSlug, name: o.retailer, models: 0, inStock: 0, unconfirmed: 0,
          home: o.shopUrl || new URL(o.url).origin,
          // `network` here says where the prices come from: a shop read
          // directly whose links go through Sovrn still counts as direct.
          network: o.linkOnly ? null : o.network || null,
          // An affiliate link to its home page, where it has a programme.
          link: getShopLink(o.retailerSlug),
        });
      }
      const r = by.get(o.retailerSlug);
      r.models += 1;
      if (o.inStock === true) r.inStock += 1;
      if (o.inStock == null) r.unconfirmed += 1;
    }
  }
  return [...by.values()].sort((a, b) => a.name.localeCompare(b.name));
}

// Whether any price in this build came through Sovrn, for the pages that
// say how prices are collected and how we're paid.
export function usesSovrn() {
  return getModels().some((m) => m.offers.some((o) => o.network === 'sovrn' && !o.linkOnly));
}

// The shops read directly whose links go through Sovrn (Pro Breeze), by name,
// for the pages that say how we're paid.
export function sovrnLinkedShops() {
  const names = new Set();
  for (const m of getModels()) for (const o of m.offers) if (o.network === 'sovrn' && o.linkOnly) names.add(o.retailer);
  return [...names].sort();
}

// True once any offer links through Awin (AWIN_PUBLISHER_ID set at build).
export function usesAwin() {
  return getModels().some((m) => m.offers.some((o) => o.network === 'awin'));
}

// A model with at least one offer confirmed in stock.
export const confirmedInStock = (m) => m.offers.some((o) => o.inStock === true);

// Other models worth a look: from the same primary hub, nearest in capacity.
export function alternativesTo(model, n = 3) {
  const hub = primaryHub(model);
  if (!hub) return [];
  const litres = maxLitres(model.specs);
  return hub.models
    .filter((m) => m.slug !== model.slug && m.best)
    .map((m) => ({ m, d: litres == null || maxLitres(m.specs) == null ? 99 : Math.abs(maxLitres(m.specs) - litres) }))
    .sort((a, b) => a.d - b.d || byPrice(a.m, b.m))
    .slice(0, n)
    .map((x) => x.m);
}

export { productPath };

// What a client component needs to list and filter a model, and no more:
// the full model (every offer, the price history) would be serialised into
// each hub page's payload.
export function leanModel(m) {
  const { source, notes, ...specs } = m.specs || {};
  return {
    slug: m.slug,
    path: m.path,
    display: m.display,
    brand: m.brand,
    image: m.image,
    specs: m.specs ? specs : null,
    best: m.best,
    inStock: confirmedInStock(m),
    shops: m.offers.length,
    lowestSince: m.history?.lowestSince || null,
  };
}
