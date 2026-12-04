import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getModels } from '../../lib/data';
import { getHubs, byPrice } from '../../lib/catalogue';
import { HUB_COPY } from '../../lib/hub-copy';
import { HUBS_PATH } from '../../lib/urls';
import { Breadcrumbs } from '../../components/breadcrumbs';
import { ModelRow } from '../../components/model-row';

export const metadata = {
  title: 'All dehumidifiers',
  description: 'Every dehumidifier we compare, by problem, by type and by price at UK retailers.',
  alternates: { canonical: HUBS_PATH },
};

// The parent of every hub: the hubs that are published, then every model.
// Exported as a not-found page while the catalogue is empty.
export default function AllDehumidifiers() {
  const models = [...getModels()].sort(byPrice);
  if (!models.length) notFound();
  const hubs = getHubs();
  const useCases = hubs.filter((h) => h.kind === 'use-case');
  const types = hubs.filter((h) => h.kind === 'type');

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
      <section className="band">
        <div className="wrap band-inner">
          <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Dehumidifiers' }]} />
          <h1>All dehumidifiers</h1>
          <p className="lead">Start with the problem you need to fix, or the type you want. Every list shows prices from UK retailers side by side.</p>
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
          <h2>By type</h2>
          {tiles(types)}
        </section>
      )}

      <section className="wrap section">
        <h2>Every model</h2>
        <div className="list-head">
          <span><strong>{models.length}</strong> dehumidifiers, {models.filter((m) => m.best).length} in stock</span>
          <span>Cheapest in stock first</span>
        </div>
        <div className="rows">
          {models.map((m) => <ModelRow key={m.slug} model={m} />)}
        </div>
      </section>
    </>
  );
}
