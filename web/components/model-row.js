import Link from 'next/link';
import { gbp, specSummary, plural, dayDate } from '../lib/format';
import { ProductImage } from './product-image';

// One model in a hub or brand list: photo, name, spec line, lowest in-stock
// price and how many shops list it.
export function ModelRow({ model, headingLevel = 3 }) {
  const H = `h${headingLevel}`;
  const summary = specSummary(model.specs);
  const shops = model.shops ?? model.offers.length;
  const since = model.lowestSince ?? model.history?.lowestSince;
  return (
    <article className="row">
      <div className="row-img"><ProductImage model={model} /></div>
      <div className="row-body">
        <H><Link href={model.path}>{model.display}</Link></H>
        <p className="row-specs">{summary || 'Specs not checked yet'}</p>
      </div>
      <div className="row-price">
        {model.best ? (
          <>
            <span className="small muted">from {plural(shops, 'retailer')}</span>
            <strong className="price">{gbp(model.best.price)}</strong>
            {since && <span className="badge badge-deal">Lowest since {dayDate(since)}</span>}
          </>
        ) : (
          <span className="small muted">Out of stock at {plural(shops, 'retailer')}</span>
        )}
        <Link href={model.path} className="btn">Compare prices</Link>
      </div>
    </article>
  );
}
