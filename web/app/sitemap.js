import { SITE_URL, getModels } from '../lib/data';
import { getHubs, getPublishedBrands } from '../lib/catalogue';
import { HUBS_PATH, BRANDS_PATH, STORES_PATH, CALCULATOR_PATH } from '../lib/urls';

export const dynamic = 'force-static';

// Every route that exists, and nothing else: a URL listed before its page
// exists sends crawlers to a 404. /go/ is left out (robots.txt blocks it).
export default function sitemap() {
  const now = new Date();
  const models = getModels();
  const paths = ['/'];
  if (models.length) {
    paths.push(HUBS_PATH, STORES_PATH, CALCULATOR_PATH);
    paths.push(...getHubs().map((h) => h.path));
    const brands = getPublishedBrands();
    if (brands.length) paths.push(BRANDS_PATH, ...brands.map((b) => b.path));
    paths.push(...models.map((m) => m.path));
  }
  return paths.map((p) => ({ url: `${SITE_URL}${p}`, lastModified: now, changeFrequency: 'daily' }));
}
