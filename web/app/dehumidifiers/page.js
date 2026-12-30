import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getModels } from '../../lib/data';
import { getHubs, byPrice, leanModel, electricModels } from '../../lib/catalogue';
import { HUB_COPY } from '../../lib/hub-copy';
import { HUBS_PATH } from '../../lib/urls';
import { CollectionSchema } from '../../components/collection-schema';
import { Breadcrumbs } from '../../components/breadcrumbs';
import { ModelBrowser } from '../../components/model-browser';

export const metadata = {
  title: 'All dehumidifiers',
  description: 'Every dehumidifier we compare, by problem, by type, by size, by water tank, by feature and by price at UK retailers.',
  alternates: { canonical: HUBS_PATH },
};

// The parent of every hub: the hubs that are published, then every model.
// Exported as a not-found page while the catalogue is empty.
export default function AllDehumidifiers() {
  if (!getModels().length) notFound();
  // Disposable moisture traps cost a few pounds and would fill the top of a
  // cheapest-first list of machines, so they keep to their own hub.
  const models = electricModels().sort(byPrice);
  const hubs = getHubs();
  const disposable = hubs.find((h) => h.slug === 'disposable');
  const useCases = hubs.filter((h) => h.kind === 'use-case');
  const types = hubs.filter((h) => h.kind === 'type' || h.kind === 'feature');
  const sizes = hubs.filter((h) => h.kind === 'size');
  const tanks = hubs.filter((h) => h.kind === 'tank');

  const tiles = (list) => (
    <div className="tiles">
      {list.map((h) => (
        <Link key={h.slug} href={h.path} className="tile">
          <strong>{h.short}</strong>
          <span>{HUB_COPY[h.slug].tagline}. {h.models.length} models.</span>
        </Link>
      ))}
    </div>
  );

  return (
    <>
      <CollectionSchema name={metadata.title} description={metadata.description} path={HUBS_PATH} />
      <section className="band">
        <div className="wrap band-inner">
          <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Dehumidifiers' }]} />
          <h1>All dehumidifiers</h1>
          <p className="lead">Start with the problem you need to fix, the type you want or the size you need. Every list shows prices from UK retailers side by side.</p>
        </div>
      </section>

      {useCases.length > 0 && (
        <section className="wrap section">
          <h2>By problem</h2>
          {tiles(useCases)}
        </section>
      )}
      {types.length > 0 && (
        <section className="wrap section">
          <h2>By type and feature</h2>
          {tiles(types)}
        </section>
      )}
      {sizes.length > 0 && (
        <section className="wrap section">
          <h2>By size</h2>
          {tiles(sizes)}
        </section>
      )}
      {tanks.length > 0 && (
        <section className="wrap section">
          <h2>By water tank size</h2>
          {tiles(tanks)}
        </section>
      )}

      <section className="wrap section">
        <h2>{disposable ? 'Every electric model' : 'Every model'}</h2>
        {disposable && (
          <p className="muted" style={{ marginBottom: 'var(--space-4)' }}>
            Moisture traps that need no electricity have their own list: <Link href={disposable.path}>disposable dehumidifiers</Link>.
          </p>
        )}
        <ModelBrowser models={models.map(leanModel)} noun={['dehumidifier', 'dehumidifiers']} />
      </section>
    </>
  );
}
