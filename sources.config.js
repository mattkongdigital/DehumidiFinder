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
  {
    retailer: 'Pro Breeze',
    kind: 'shopify',
    baseUrl: 'https://probreeze.com',
    // The maker's own shop, read directly from 16 December 2026 (it was a
    // Sovrn merchant first; see the Sovrn entry). Put live the same day,
    // before asking its permission, the owner's call as with the others.
    approved: true,
    // Its "Dehumidifiers" tag misses half the range and product_type is
    // empty, so the title decides. Air conditioners "with dehumidification"
    // and protection plans are left out; src/filter.js drops the
    // refurbished units, and the minis and the 50L Industrial, which aren't
    // in models.json, go to review.
    keep: (p) => /\bdehumidifier\b/i.test(p.title || '') && !/air conditioner|protection plan/i.test(p.title || ''),
    // Its affiliate programme is on Awin (merchant 19716), which takes over
    // once AWIN_PUBLISHER_ID is set. Until then its links go through Sovrn
    // (from 18 December 2026, at the owner's request): a hand-made Sovrn link
    // to the same product page, while prices and stock still come from its
    // own catalogue (src/affiliate.js).
    awin: { mid: 19716 },
    sovrn: true,
  },
  {
    // Not one shop: UK retailers reached through Sovrn Commerce, an affiliate
    // network, looked up by EAN (src/adapters/sovrn.js). Joined December 2026.
    // Runs only when SOVRN_SITE_KEY is set (the workflow reads the repository
    // variable of that name, and the secret SOVRN_SECRET_KEY); without it the
    // build carries on with the other shops and says so.
    retailer: 'Sovrn',
    kind: 'sovrn',
    approved: true,
    requiresEnv: 'SOVRN_SITE_KEY',
    // Sovrn's merchant name -> the name the site shows and the shop's home
    // page (its offers' links are Sovrn redirects, so the stores page needs
    // the real address from here). Only these merchants' results are used.
    // Left out on purpose: Back Market (refurbished), Meaco and any other
    // maker with an Awin programme (not until the owner approaches them).
    merchants: {
      'B&Q': { name: 'B&Q', home: 'https://www.diy.com' },
      'Currys': { name: 'Currys', home: 'https://www.currys.co.uk' },
      'Very': { name: 'Very', home: 'https://www.very.co.uk' },
      'John Lewis & Partners': { name: 'John Lewis', home: 'https://www.johnlewis.com' },
      'Hughes': { name: 'Hughes', home: 'https://www.hughes.co.uk' },
      'Machine Mart': { name: 'Machine Mart', home: 'https://www.machinemart.co.uk' },
      'Dunelm': { name: 'Dunelm', home: 'https://www.dunelm.com' },
      'Argos': { name: 'Argos', home: 'https://www.argos.co.uk' },
      'AO.com': { name: 'AO.com', home: 'https://ao.com' },
      'Appliances Direct (BID)': { name: 'Appliances Direct', home: 'https://www.appliancesdirect.co.uk' },
      // Pro Breeze and VonHaus were here from 16 December 2026 and came out
      // the same day: Sovrn passes their clicks on to another network
      // (r.linksprf.com), which ESET blocks, and lands on the shop's home
      // page. Pro Breeze is now read directly (above), its links wrapped as
      // Sovrn hand-made links to the product page (`sovrn: true`).
    },
  },
];
