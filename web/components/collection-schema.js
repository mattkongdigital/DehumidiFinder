import { SITE_URL } from '../lib/data';

// CollectionPage JSON-LD for a list page (a brand or a hub). Its description
// is the page's meta description, so the two always match.
export function CollectionSchema({ name, description, path, about }) {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url: `${SITE_URL}${path}`,
    inLanguage: 'en-GB',
  };
  if (about) ld.about = about;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />;
}
