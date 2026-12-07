// sources.config.js
// The shops the site pulls prices from. One entry per shop:
//
//   {
//     retailer: 'Shop Name',
//     kind: 'shopify',             // or 'woocommerce' (give it a `category`)
//     baseUrl: 'https://shop.co.uk',
//     approved: true,              // false keeps it out of the deployed site
//     keep: (product) => boolean,  // which raw products are dehumidifiers
//   }
//
// `keep` sees the raw Shopify product (product_type, tags, title, vendor), so
// each shop is filtered on whatever it labels reliably. The rules every shop
// shares (no accessories, spares, graded or returned units, or anything tagged
// Discontinued) live in src/filter.js and run after it.
//
// `approved` gates the deployed site. A shop with approved: false is pulled in
// local builds only: the refresh workflow sets DF_APPROVED_ONLY=1 and leaves
// it out entirely, so its prices never go live. The three launch shops went
// live on 7 December 2026, before replying to the permission email (the
// owner's call); set a shop back to false if it asks to be removed.

const hasTag = (p, re) => (p.tags || []).some((t) => re.test(t));

export const SOURCES = [
  {
    retailer: 'Aircare Appliances',
    kind: 'shopify',
    baseUrl: 'https://aircareappliances.co.uk',
    approved: true,
    // Product types are "Compressor Dehumidifier", "Desiccant Dehumidifier",
    // "Peltier Dehumidifier" and so on. "Dehumidifier Accessory" and the
    // "Commercial Dehumidifier" range (trade units at £1,000+) are left out.
    keep: (p) => {
      const t = p.product_type || '';
      return /dehumidifier/i.test(t) && !/accessory/i.test(t) && !/^commercial dehumidifier$/i.test(t.trim());
    },
  },
  {
    retailer: 'Atlantic Electrics',
    kind: 'shopify',
    baseUrl: 'https://www.atlanticelectrics.co.uk',
    approved: true,
    // product_type is empty here. The "Dehumidifiers" tag marks real
    // dehumidifiers; portable air conditioners with a dehumidify mode carry
    // "Air Conditioners" instead and are left out.
    keep: (p) => hasTag(p, /^dehumidifiers$/i),
  },
  {
    retailer: 'Stuart Westmoreland',
    kind: 'shopify',
    baseUrl: 'https://stuartwestmoreland.co.uk',
    approved: true,
    // Everything in the range is product_type "Dehumidifiers", replacement
    // filters included; src/filter.js drops those by title.
    keep: (p) => /^dehumidifiers?$/i.test((p.product_type || '').trim()),
  },
  {
    retailer: 'Fyfe & McGrouther',
    kind: 'shopify',
    baseUrl: 'https://www.fyfeandmcgrouther.co.uk',
    // Added and put live on 7 December 2026, before the shop replied to the
    // permission email (the owner's call, as with the launch shops).
    approved: true,
    // A Glasgow tool and hardware shop (about 500 products). Its few
    // dehumidifiers are all product_type "Dehumidifier"; nothing else uses it.
    keep: (p) => /^dehumidifiers?$/i.test((p.product_type || '').trim()),
  },
];
