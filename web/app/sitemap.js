import { SITE_URL } from '../lib/data';

export const dynamic = 'force-static';

// Every route that exists goes here as it is built. Product pages
// (/product/<slug>/, from site.json) join it in build step 4 along with the
// route that renders them: listing a URL before its page exists would send
// crawlers to a 404.
export default function sitemap() {
  const now = new Date();
  const urls = [''];
  return urls.map((u) => ({ url: `${SITE_URL}${u}/`, lastModified: now, changeFrequency: 'daily' }));
}
