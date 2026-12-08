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
  compressor: { label: 'Compressor dehumidifiers', short: 'Compressor' },
  desiccant: { label: 'Desiccant dehumidifiers', short: 'Desiccant' },
  mini: { label: 'Mini dehumidifiers', short: 'Mini' },
  'whole-house': { label: 'Whole-house dehumidifiers', short: 'Whole-house' },
};

// Use-case hubs: /dehumidifiers/{use-case}/. The launch four; basement and
// cellar, garage, flat and small home, and large home follow.
export const USE_CASE_HUBS = {
  'drying-clothes': { label: 'Dehumidifiers for drying clothes', short: 'Drying clothes' },
  'mould-and-condensation': { label: 'Dehumidifiers for mould and condensation', short: 'Mould and condensation' },
  bedroom: { label: 'Quiet dehumidifiers for bedrooms', short: 'Bedroom' },
  'caravan-boat': { label: 'Dehumidifiers for caravans and boats', short: 'Caravan and boat' },
};

// A hub (type, use case or brand) with fewer products than this is not
// published, or is noindex while it fills. Brand hubs follow the same floor.
export const MIN_HUB_PRODUCTS = 3;

// The parent of every hub, and the "Dehumidifiers" step in breadcrumbs.
export const HUBS_PATH = '/dehumidifiers/';
export const BRANDS_PATH = '/brands/';
export const STORES_PATH = '/stores/';
export const CALCULATOR_PATH = '/running-cost-calculator/';
export const SIZE_FINDER_PATH = '/size-finder/';
export const GUIDES_PATH = '/guides/';
export const PRIVACY_PATH = '/privacy/';
export const DISCLOSURE_PATH = '/disclosure/';
export const TERMS_PATH = '/terms/';

export const hubPath = (slug) => `/dehumidifiers/${slug}/`;
export const productPath = (slug) => `/product/${slug}/`;
export const brandPath = (brandSlug) => `/brands/${brandSlug}/`;
export const guidePath = (slug) => `/guides/${slug}/`;

// Outbound retailer links go through /go/, which robots.txt blocks. Render
// them with rel="sponsored nofollow".
export const goPath = (retailerSlug, productSlug) => `/go/${retailerSlug}/${productSlug}/`;
export const GO_REL = 'sponsored nofollow';

// Amazon: the model's own page when models.json gives its ASIN, otherwise an
// Amazon search for it. Both carry the Associates tag. No Amazon prices are
// shown: without the Creators API they can't be kept current.
export const AMAZON_RETAILER = 'amazon';
export function amazonUrl(model, tag) {
  const q = new URLSearchParams({ tag });
  return model.asin
    ? `https://www.amazon.co.uk/dp/${model.asin}?${q}`
    : `https://www.amazon.co.uk/s?k=${encodeURIComponent(model.display)}&${q}`;
}
