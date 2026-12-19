import { notFound } from 'next/navigation';
import { getUpdatedAt } from '../../lib/data';
import { getRetailers } from '../../lib/catalogue';
import { STORES_PATH } from '../../lib/urls';
import { plural, longDate, shopLine } from '../../lib/format';
import { CollectionSchema } from '../../components/collection-schema';
import { Breadcrumbs } from '../../components/breadcrumbs';

export const metadata = {
  title: 'The stores we compare',
  description: 'The UK retailers whose dehumidifier prices we compare, and how we collect and check them.',
  alternates: { canonical: STORES_PATH },
};

const listWords = (w) => (w.length < 2 ? w.join('') : `${w.slice(0, -1).join(', ')} and ${w[w.length - 1]}`);

export default function Stores() {
  const shops = getRetailers();
  if (!shops.length) notFound();
  const updated = getUpdatedAt();
  const viaSovrn = shops.filter((s) => s.network === 'sovrn').map((s) => s.name);
  const direct = shops.length - viaSovrn.length;

  return (
    <>
      <CollectionSchema name={metadata.title} description={metadata.description} path={STORES_PATH} />
      <section className="band">
        <div className="wrap band-inner">
          <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Stores' }]} />
          <h1>The stores we compare</h1>
          <p className="lead">
            DehumidiFinder lists dehumidifier prices from {plural(shops.length, 'UK retailer')}. Here’s who they are and how their prices reach this site.
          </p>
        </div>
      </section>

      <section className="wrap section">
        <div className="stores">
          {shops.map((s) => (
            <div key={s.slug} className="store">
              <h3>{s.name}</h3>
              <p className="small muted">{shopLine(s)}</p>
              {s.network === 'sovrn' && <p className="small muted">Prices through Sovrn</p>}
              <p className="small" style={{ marginTop: 'var(--space-2)' }}>
                <a href={s.home} rel="nofollow noopener" target="_blank">{s.home.replace(/^https?:\/\//, '')}</a>
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap section prose">
        <h2>How prices get here</h2>
        <ul>
          {viaSovrn.length > 0 ? (
            <>
              {direct > 0 && <li>We read {direct === 1 ? 'one store’s' : 'some stores’'} own public product catalogue once a day{updated ? `. The last check was on ${longDate(updated)}` : ''}.</li>}
              <li>Prices from {listWords(viaSovrn)} come through Sovrn, an affiliate network that collects them from each store’s product feed. We fetch them once a day too, by each model’s barcode. Sovrn doesn’t tell us whether a store has a model in stock, so those prices say “Stock not confirmed”.</li>
            </>
          ) : (
            <li>We read each store’s own public product catalogue once a day{updated ? `. The last check was on ${longDate(updated)}` : ''}.</li>
          )}
          <li>A store that would rather not be listed can ask us, and we’ll take it off the site.</li>
          <li>Each listing is matched to a model by its barcode, or by the model code in its title. Listings we can’t match with confidence are left out.</li>
          <li>On each product page the cheapest price comes first, then the other stores in price order. Listings we know are out of stock come last.</li>
          <li>Specs come from the maker’s own spec sheet where we can read it. Where we can’t yet, we take them from a store’s own listing and say so on the product page.</li>
          <li>Stores can change prices at any time, so check the final price on their site before you buy.</li>
        </ul>
      </section>
    </>
  );
}
