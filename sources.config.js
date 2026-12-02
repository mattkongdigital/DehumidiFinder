// sources.config.js
// The shops the site pulls prices from. One entry per shop:
//
//   { retailer: 'Shop Name', kind: 'shopify', baseUrl: 'https://shop.co.uk' }
//
// kind is 'shopify' (a public /products.json) or 'woocommerce' (the public
// Store API at /wp-json/wc/store/v1/products; give it a `category`, the shop's
// dehumidifier category slug). An Awin feed (`kind: 'awin'`) comes later.
//
// Empty until build step 2. Ask each shop's permission before adding it, and
// skip any whose terms ban it (Pro Breeze requires its Awin feed).

export const SOURCES = [];
