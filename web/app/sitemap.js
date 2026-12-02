import { SITE_URL, getModels } from '../lib/data';

export const dynamic = 'force-static';

// Every route that exists goes here as it is built. Model pages are listed
// from site.json, so a model that leaves the catalogue leaves the sitemap.
export default function sitemap() {
  const now = new Date();
  const urls = [''];
  for (const m of getModels()) urls.push(`/dehumidifier/${m.slug}`);
  return urls.map((u) => ({ url: `${SITE_URL}${u}/`, lastModified: now, changeFrequency: 'daily' }));
}
