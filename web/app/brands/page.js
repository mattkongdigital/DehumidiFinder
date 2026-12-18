import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPublishedBrands, getBrands } from '../../lib/catalogue';
import { BRANDS_PATH, MIN_HUB_PRODUCTS } from '../../lib/urls';
import { plural } from '../../lib/format';
import { CollectionSchema } from '../../components/collection-schema';
import { Breadcrumbs } from '../../components/breadcrumbs';

export const metadata = {
  title: 'Dehumidifier brands',
  description: 'The dehumidifier makers we compare, with every model and its prices at UK retailers.',
  alternates: { canonical: BRANDS_PATH },
};

// Brands with MIN_HUB_PRODUCTS models or more get a page; the rest are named
// below, linked to their models through search and the hubs.
export default function Brands() {
  const brands = getPublishedBrands();
  if (!brands.length) notFound();
  const smaller = getBrands().filter((b) => b.models.length < MIN_HUB_PRODUCTS);

  return (
    <>
      <CollectionSchema name={metadata.title} description={metadata.description} path={BRANDS_PATH} />
      <section className="band">
        <div className="wrap band-inner">
          <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Brands' }]} />
          <h1>Dehumidifier brands</h1>
          <p className="lead">Every maker we compare, with each of its models and today’s prices.</p>
        </div>
      </section>
      <section className="wrap section">
        <div className="tiles">
          {brands.map((b) => (
            <Link key={b.slug} href={b.path} className="tile tile-line">
              <strong>{b.name}</strong>
              <span>{plural(b.models.length, 'model')}, {b.models.filter((m) => m.best).length} with a price</span>
            </Link>
          ))}
        </div>
        {smaller.length > 0 && (
          <p className="small muted" style={{ marginTop: 'var(--space-6)' }}>
            We also list {smaller.map((b) => b.name).join(', ')}. Find their models with the search box or in the lists by problem and type.
          </p>
        )}
      </section>
    </>
  );
}
