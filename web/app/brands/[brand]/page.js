import { notFound } from 'next/navigation';
import { getPublishedBrands, getBrand } from '../../../lib/catalogue';
import { BRANDS_PATH } from '../../../lib/urls';
import { SITE_URL } from '../../../lib/data';
import { plural } from '../../../lib/format';
import { Breadcrumbs } from '../../../components/breadcrumbs';
import { ModelRow } from '../../../components/model-row';
import { staticParams } from '../../../lib/static-params';

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParams(getPublishedBrands().map((b) => ({ brand: b.slug })), 'brand');
}

// One sentence for the meta description and the schema alike.
function brandDescription(b) {
  return `Compare ${plural(b.models.length, `${b.name} dehumidifier`)} and their prices at UK retailers.`;
}

function brandSchema(b) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${b.name} dehumidifiers`,
    description: brandDescription(b),
    url: `${SITE_URL}${b.path}`,
    about: { '@type': 'Brand', name: b.name },
  };
}

export function generateMetadata({ params }) {
  const b = getBrand(params.brand);
  if (!b) return {};
  return {
    title: `${b.name} dehumidifiers`,
    description: brandDescription(b),
    alternates: { canonical: b.path },
  };
}

export default function BrandPage({ params }) {
  const b = getBrand(params.brand);
  if (!b) notFound();
  const shops = new Set(b.models.flatMap((m) => m.offers.map((o) => o.retailer)));
  const priced = b.models.filter((m) => m.best).length;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(brandSchema(b)) }} />
      <section className="band">
        <div className="wrap band-inner">
          <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Brands', href: BRANDS_PATH }, { name: b.name }]} />
          <p className="eyebrow">Brand</p>
          <h1>{b.name} dehumidifiers</h1>
          <p className="lead">
            We compare {plural(b.models.length, `${b.name} model`)} across {plural(shops.size, 'UK retailer')}. Specs come from {b.name}’s own spec sheets where we’ve checked them, otherwise from a retailer’s listing.
          </p>
        </div>
      </section>

      <section className="wrap section">
        <div className="list-head">
          <span><strong>{b.models.length}</strong> models, {priced} with a price</span>
          <span>Cheapest first</span>
        </div>
        <div className="rows">
          {b.models.map((m) => <ModelRow key={m.slug} model={m} />)}
        </div>
      </section>
    </>
  );
}
