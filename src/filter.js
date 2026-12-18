// filter.js
// Which raw products count as dehumidifiers. Each shop's own `keep` rule in
// sources.config.js picks its dehumidifier range by whatever the shop labels
// reliably; isSellableUnit() then applies the rules every shop shares.
//
// Runs on raw Shopify products (the WooCommerce adapter reshapes into the same
// shape), before they become offers, so tags and product_type are still there.

// Accessories and spares, by title. A dehumidifier's own title can mention a
// filter ("with HEPA filter"), so only titles that are *about* the part are
// dropped: "Replacement Filters", "Spare Tank", "Drain Hose" and the like.
const PART = /\b(replacement|spare|spares)\b|\bfilters?\b.*\b(pack|set) of\b|\b(drain|condensate) (hose|pump)\b|\bhose (kit|extension)\b|\bwall bracket\b|\bremote humidistat\b|\baccessor(y|ies)\b/i;

// Graded, returned, refurbished or ex-display stock: not the product a buyer
// gets at the listed price elsewhere, so never a comparable offer.
const NOT_NEW = /\b(graded|grade [abc]|b[- ]grade|returned|refurb(ished)?|ex[- ]display|open[- ]box|pre[- ]owned)\b/i;

// Hire listings: a week's rent, not a price to buy (Aircare lists a Welsch
// LGR for hire at £120, which the under-£30 price guard wouldn't catch). Its
// title doesn't always say so, so the handle counts too.
const HIRE = /\bhire\b/i;

export function isSellableUnit(p) {
  const title = p.title || '';
  if (HIRE.test(title) || /(^|-)hire(-|$)/i.test(p.handle || '')) return false;
  const tags = p.tags || [];
  if (tags.some((t) => /discontinued/i.test(t))) return false;
  if (tags.some((t) => NOT_NEW.test(t))) return false;
  if (PART.test(title)) return false;
  if (NOT_NEW.test(title)) return false;
  return true;
}

// The whole test for one source: its own rule, then the shared ones.
export function keepProduct(src, p) {
  const own = src.keep ? src.keep(p) : /dehumidifier/i.test(`${p.product_type} ${(p.tags || []).join(' ')} ${p.title}`);
  return own && isSellableUnit(p);
}
