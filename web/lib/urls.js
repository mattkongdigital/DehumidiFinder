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
  // Moisture traps: crystals in a tub or tray, with no electricity.
  disposable: { label: 'Disposable dehumidifiers', short: 'Disposable' },
  'whole-house': { label: 'Whole-house dehumidifiers', short: 'Whole-house' },
};

// Use-case hubs: /dehumidifiers/{use-case}/. The launch four; basement and
// cellar, garage, flat and small home, and large home follow.
export const USE_CASE_HUBS = {
  'drying-clothes': { label: 'Dehumidifiers for drying clothes', short: 'Drying clothes' },
  'mould-and-condensation': { label: 'Dehumidifiers for mould and condensation', short: 'Mould and condensation' },
  bedroom: { label: 'Quiet dehumidifiers for bedrooms', short: 'Bedroom' },
  'caravan-boat': { label: 'Dehumidifiers for caravans and boats', short: 'Caravan and boat' },
  commercial: { label: 'Commercial and industrial dehumidifiers', short: 'Commercial and industrial' },
};

// Feature hubs: /dehumidifiers/{feature}/, for a feature people shop by.
// `smart` lists the models with a Wi-Fi app (features.wifi in specs.json).
export const FEATURE_HUBS = {
  smart: { label: 'Smart dehumidifiers', short: 'Smart (Wi-Fi)' },
};

// Size hubs: /dehumidifiers/{n}l/, the taxonomy's capacity hubs. A model sits
// in the band its headline litres a day falls in (the highest rating its
// maker gives, the figure shops sell it by), with `min` inclusive and `max`
// exclusive (null means no top). Minis have their own hub and sit in none.
// Pure data, so client code (the size finder) can read the bands too.
// `short` says "dehumidifiers" for sizes, since a bare "10 L" makes weak
// anchor text, and "L/day", since a bare "10 L" reads as the tank.
export const SIZE_HUBS = {
  'under-10l': { label: 'Dehumidifiers under 10 litres', short: 'Under 10 L/day dehumidifiers', min: 0, max: 10 },
  '10l': { label: '10 litre dehumidifiers', short: '10 L/day dehumidifiers', min: 10, max: 12 },
  '12l': { label: '12 litre dehumidifiers', short: '12 L/day dehumidifiers', min: 12, max: 15 },
  '15l-to-18l': { label: '15 to 18 litre dehumidifiers', short: '15 to 18 L/day dehumidifiers', min: 15, max: 19 },
  '20l': { label: '20 litre dehumidifiers', short: '20 L/day dehumidifiers', min: 19, max: 25 },
  '25l-plus': { label: '25 litre and larger dehumidifiers', short: '25 L/day and over dehumidifiers', min: 25, max: null },
};

// The size hub a headline capacity falls in, or null.
export function sizeHubOf(litres) {
  if (litres == null || !(litres > 0)) return null;
  const hit = Object.entries(SIZE_HUBS).find(([, b]) => litres >= b.min && (b.max == null || litres < b.max));
  return hit ? hit[0] : null;
}

// The size hubs that overlap a range of litres a day ([min, max], max null
// for "or more"), for the size finder's links.
export function sizeHubsFor([min, max]) {
  return Object.keys(SIZE_HUBS).filter((k) => {
    const b = SIZE_HUBS[k];
    return (max == null || b.min <= max) && (b.max == null || b.max > min);
  });
}

// A hub (type, use case, size or brand) with fewer products than this is not
// published, or is noindex while it fills. Brand hubs follow the same floor.
export const MIN_HUB_PRODUCTS = 3;

// The parent of every hub, and the "Dehumidifiers" step in breadcrumbs.
export const HUBS_PATH = '/dehumidifiers/';
export const BRANDS_PATH = '/brands/';
export const STORES_PATH = '/stores/';
export const CALCULATOR_PATH = '/running-cost-calculator/';
export const SIZE_FINDER_PATH = '/size-finder/';
export const DRYING_COST_PATH = '/clothes-drying-cost-calculator/';
export const GUIDES_PATH = '/guides/';
export const PRIVACY_PATH = '/privacy/';
export const DISCLOSURE_PATH = '/disclosure/';
export const TERMS_PATH = '/terms/';
export const ABOUT_PATH = '/about/';

export const hubPath = (slug) => `/dehumidifiers/${slug}/`;
export const productPath = (slug) => `/product/${slug}/`;
export const brandPath = (brandSlug) => `/brands/${brandSlug}/`;
export const guidePath = (slug) => `/guides/${slug}/`;

// Outbound retailer links go through /go/, which robots.txt blocks. Render
// them with rel="sponsored nofollow".
export const goPath = (retailerSlug, productSlug) => `/go/${retailerSlug}/${productSlug}/`;
export const GO_REL = 'sponsored nofollow';
// A shop's home page, through its affiliate link (the Stores menu).
export const shopGoPath = (retailerSlug) => `/go/${retailerSlug}/`;

// Data attributes for a /go/ link, read by components/click-tracking.js for
// the GA4 affiliate_click event. `placement` names where the link sits
// (offers, buy-bar, amazon, ebay); an offer adds its shop, price, stock and network.
export const goData = (placement, o) => ({
  'data-go-placement': placement,
  ...(o && {
    'data-go-retailer': o.retailer,
    ...(o.price != null && { 'data-go-price': String(o.price) }),
    ...('inStock' in o && { 'data-go-stock': o.inStock === true ? 'confirmed' : o.inStock === false ? 'out' : 'unconfirmed' }),
    ...(o.network && { 'data-go-network': o.network }),
  }),
});

// Amazon: the model's own page when models.json gives its ASIN, otherwise an
// Amazon search for it. Both carry the Associates tag. No Amazon prices are
// shown: without the Creators API they can't be kept current. A model with
// "amazon": false in models.json gets no Amazon row at all, for one whose
// Amazon listing can't be told apart from another size's yet.
export const AMAZON_RETAILER = 'amazon';
export function showAmazon(model, tag) {
  return Boolean(tag) && model.amazon !== false;
}
export function amazonUrl(model, tag) {
  const q = new URLSearchParams({ tag });
  return model.asin
    ? `https://www.amazon.co.uk/dp/${model.asin}?${q}`
    : `https://www.amazon.co.uk/s?k=${encodeURIComponent(model.display)}&${q}`;
}

// eBay: always a search, never one listing, since listings end when they
// sell. The search is for new, Buy It Now items in the UK, and carries eBay
// Partner Network's tracking parameters (mkrid is eBay UK's rotation ID;
// customid, the model's slug, shows in EPN's reports). No eBay prices are
// shown. In models.json, "ebay": false drops a model's eBay row, and "ebay":
// "some words" replaces the words searched for.
export const EBAY_RETAILER = 'ebay';
const EBAY_DEHUMIDIFIERS = '79621'; // eBay UK's Dehumidifiers category
export function showEbay(model, campaign) {
  return Boolean(campaign) && model.ebay !== false;
}
export function ebayUrl(model, campaign) {
  // Household units are searched within the category, which keeps out filters
  // and spares. Sellers file moisture traps and site units elsewhere.
  const anywhere = model.specs?.type === 'disposable' || model.specs?.commercial === true;
  // eBay wants every word in the title, and sellers write Meaco or MeacoDry;
  // (a,b) is its "either word".
  const words = model.ebay || model.display.replace(/^Meaco MeacoDry /, '(Meaco,MeacoDry) ').replace(/^DLUX DLUX-/, 'DLUX-').replace(/\+/g, ' ');
  const q = new URLSearchParams({
    _nkw: words,
    ...(!anywhere && { _sacat: EBAY_DEHUMIDIFIERS }),
    LH_BIN: '1',
    LH_ItemCondition: '1000',
    LH_PrefLoc: '1',
    mkevt: '1',
    mkcid: '1',
    mkrid: '710-53481-19255-0',
    campid: campaign,
    toolid: '10001',
    customid: model.slug,
  });
  return `https://www.ebay.co.uk/sch/i.html?${q}`;
}
