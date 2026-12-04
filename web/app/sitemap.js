import { SITE_URL } from '../lib/data';
import { publishedPaths } from '../lib/guides';

export const dynamic = 'force-static';

// Every route that exists, and nothing else: a URL listed before its page
// exists sends crawlers to a 404. /go/ is left out (robots.txt blocks it).
export default function sitemap() {
  const now = new Date();
  return publishedPaths().map((p) => ({ url: `${SITE_URL}${p}`, lastModified: now, changeFrequency: 'daily' }));
}
