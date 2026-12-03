import { SITE_URL } from '../lib/data';

export const dynamic = 'force-static';

// /go/ is the outbound redirect to a retailer (rel="sponsored nofollow"):
// nothing there for a crawler, and every hop would leak crawl budget.
export default function robots() {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: '/go/',
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
