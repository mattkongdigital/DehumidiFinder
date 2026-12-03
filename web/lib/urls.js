// lib/urls.js
// The site's URL structure, from the DehumidiFinder site taxonomy. Every page
// and link builds its path here, so the structure lives in one place. Where
// the build brief and the taxonomy disagree, the taxonomy wins.
//
// Rules: lowercase hyphenated slugs, trailing slash everywhere (next.config
// sets trailingSlash: true), and never a category in a product URL, so a
// product can sit in several hubs at one address.

// Type hubs: /dehumidifiers/{type}/. Keys match `type` in data/specs.json.
export const TYPE_HUBS = {
  compressor: { label: 'Compressor dehumidifiers' },
  desiccant: { label: 'Desiccant dehumidifiers' },
  mini: { label: 'Mini dehumidifiers' },
  'whole-house': { label: 'Whole-house dehumidifiers' },
};

// Use-case hubs: /dehumidifiers/{use-case}/. The launch four; basement and
// cellar, garage, flat and small home, and large home follow.
export const USE_CASE_HUBS = {
  'drying-clothes': { label: 'Dehumidifiers for drying clothes' },
  'mould-and-condensation': { label: 'Dehumidifiers for mould and condensation' },
  bedroom: { label: 'Quiet dehumidifiers for bedrooms' },
  'caravan-boat': { label: 'Dehumidifiers for caravans and boats' },
};

// A hub (type, use case or brand) with fewer products than this is not
// published, or is noindex while it fills. Brand hubs follow the same floor.
export const MIN_HUB_PRODUCTS = 3;

export const hubPath = (slug) => `/dehumidifiers/${slug}/`;
export const productPath = (slug) => `/product/${slug}/`;
export const brandPath = (brandSlug) => `/brands/${brandSlug}/`;
export const guidePath = (slug) => `/guides/${slug}/`;

// Outbound retailer links go through /go/, which robots.txt blocks. Render
// them with rel="sponsored nofollow".
export const goPath = (retailerSlug, productSlug) => `/go/${retailerSlug}/${productSlug}/`;
export const GO_REL = 'sponsored nofollow';
