// Affiliate links for shops the site reads directly. A source in
// sources.config.js may name its Awin programme (`awin: { mid }`) or ask for
// Sovrn links (`sovrn: true`). Its prices and stock still come from its own
// catalogue; only the link changes, to the same product page.
//
// - Awin: once the owner's Awin publisher ID is set (AWIN_PUBLISHER_ID, a
//   repository variable in the workflow), each offer link becomes an Awin
//   deep link. Awin wins where a source has both, as it is the shop's own
//   programme.
// - Sovrn: with SOVRN_SITE_KEY set (the workflow always sets it), each offer
//   link becomes a Sovrn hand-made link, redirect.viglink.com with the
//   product URL as `u`. The offer is marked `linkOnly`, so the pages that say
//   whose prices come through Sovrn leave it out.
//
// Unset, links go straight to the shop and earn nothing.

export function awinUrl(mid, publisherId, url) {
  return `https://www.awin1.com/cread.php?awinmid=${encodeURIComponent(mid)}` +
    `&awinaffid=${encodeURIComponent(publisherId)}&ued=${encodeURIComponent(url)}`;
}

export function sovrnUrl(siteKey, url) {
  return `https://redirect.viglink.com?key=${encodeURIComponent(siteKey)}&u=${encodeURIComponent(url)}`;
}

export function affiliateOffers(src, offers, env = process.env) {
  const awinId = (env.AWIN_PUBLISHER_ID || '').trim();
  if (src.awin && awinId) {
    return offers.map((o) => ({ ...o, shopUrl: o.shopUrl || src.baseUrl, url: awinUrl(src.awin.mid, awinId, o.url), network: 'awin' }));
  }
  const sovrnKey = (env.SOVRN_SITE_KEY || '').trim();
  if (src.sovrn && sovrnKey) {
    return offers.map((o) => ({ ...o, shopUrl: o.shopUrl || src.baseUrl, url: sovrnUrl(sovrnKey, o.url), network: 'sovrn', linkOnly: true }));
  }
  return offers;
}
