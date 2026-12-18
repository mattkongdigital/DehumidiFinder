// Affiliate links for shops the site reads directly. A source in
// sources.config.js may name its Awin programme (`awin: { mid }`); once the
// owner's Awin publisher ID is set (AWIN_PUBLISHER_ID, a repository variable
// in the workflow), each of that shop's offer links becomes an Awin deep link
// to the same product page. Unset, links go straight to the shop and earn
// nothing, which is how a shop runs until its programme approves the site.

export function awinUrl(mid, publisherId, url) {
  return `https://www.awin1.com/cread.php?awinmid=${encodeURIComponent(mid)}` +
    `&awinaffid=${encodeURIComponent(publisherId)}&ued=${encodeURIComponent(url)}`;
}

export function affiliateOffers(src, offers, env = process.env) {
  const id = (env.AWIN_PUBLISHER_ID || '').trim();
  if (!src.awin || !id) return offers;
  return offers.map((o) => ({ ...o, shopUrl: o.shopUrl || src.baseUrl, url: awinUrl(src.awin.mid, id, o.url), network: 'awin' }));
}
