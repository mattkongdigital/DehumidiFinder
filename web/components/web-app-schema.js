import { SITE_URL } from '../lib/data';

// WebApplication JSON-LD for a free tool that runs in the browser (the size
// finder and the two cost calculators). Its description is the page's meta
// description, so the two always match.
export function WebAppSchema({ name, description, path }) {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name,
    description,
    url: `${SITE_URL}${path}`,
    inLanguage: 'en-GB',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'GBP' },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />;
}
