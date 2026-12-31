import { Fragment } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getModels, getModel, getUpdatedAt, gbp, SITE_URL } from '../../../lib/data';
import { hubsOf, primaryHub, alternativesTo, getBrand } from '../../../lib/catalogue';
import { HUBS_PATH, CALCULATOR_PATH, DRYING_COST_PATH, AMAZON_RETAILER, showAmazon, EBAY_RETAILER, showEbay, goPath, goData, GO_REL, productPath } from '../../../lib/urls';
import { UNIT_RATE, AMAZON_TAG, EBAY_CAMPAIGN } from '../../../lib/config';
import { specRows, specSummary, isTrap, featureList, maxLitres, typeName, hasSpecs, plural, longDate, dayDate, penceAnHour, money, available, stockNote } from '../../../lib/format';
import { PriceChart } from '../../../components/price-chart';
import { Breadcrumbs } from '../../../components/breadcrumbs';
import { ProductImage } from '../../../components/product-image';
import { BuyBar } from '../../../components/buy-bar';
import { staticParams } from '../../../lib/static-params';

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParams(getModels().map((m) => ({ slug: m.slug })), 'slug');
}

export function generateMetadata({ params }) {
  const m = getModel(params.slug);
  if (!m) return {};
  const price = m.best ? ` from ${gbp(m.best.price)}` : '';
  const shops = plural(m.offers.length, 'UK retailer');
  return {
    title: `${m.display} prices compared`,
    description: `Compare prices for the ${m.display}${price} at ${shops}, with its key specs.`,
    alternates: { canonical: m.path },
    openGraph: m.image ? { images: [m.image] } : undefined,
  };
}

// A plain description of the model for the Product schema, from the same
// specs the page shows: "The Meaco DD8L is a desiccant dehumidifier, rated
// at up to 8 litres a day. It has a 2 litre water tank, …"
const figure = (n) => (Number.isInteger(n) ? String(n) : String(Number(n.toFixed(1))));
const listOf = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

function productDescription(m) {
  const s = m.specs || {};
  const type = typeName(s);
  if (isTrap(s)) {
    const traits = [];
    if (s.absorbsMl != null) traits.push(`absorbs up to ${figure(s.absorbsMl)} ml of water${s.packSize > 1 ? ' each' : ''}`);
    if (s.lasts) traits.push(`lasts up to ${s.lasts}`);
    if (s.refillable != null) traits.push(s.refillable ? 'takes refills' : 'is single use');
    const pack = s.packSize > 1 ? `, sold in a pack of ${s.packSize}` : '';
    return `The ${m.display} is a disposable dehumidifier that needs no electricity${pack}.${traits.length ? ` It ${listOf(traits)}.` : ''}`;
  }
  const litres = maxLitres(s);
  let text = `The ${m.display} is a ${type ? `${type.toLowerCase()} ` : ''}dehumidifier`;
  if (litres != null) text += `, rated at up to ${figure(litres)} litres a day`;
  text += '.';
  const facts = [];
  if (s.tankLitres != null) facts.push(`a ${figure(s.tankLitres)} litre water tank`);
  if (s.noiseDb != null) facts.push(`a noise level from ${figure(s.noiseDb)} dB`);
  if (s.powerWatts != null) facts.push(`a power draw of up to ${figure(s.powerWatts)} W`);
  if (facts.length) text += ` It has ${listOf(facts)}.`;
  const feats = featureList(s).map((f) => (f.startsWith('Wi-Fi') ? f : f.toLowerCase()));
  if (feats.length) text += ` Features: ${listOf(feats)}.`;
  return text;
}

// The Brand, with its hub's address once the brand has one.
function brandSchema(m) {
  const hub = getBrand(m.brandSlug);
  return hub ? { '@type': 'Brand', name: m.brand, url: `${SITE_URL}${hub.path}` } : { '@type': 'Brand', name: m.brand };
}

function productSchema(m) {
  const inStock = m.offers.filter(available);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: m.display,
    brand: brandSchema(m),
    description: productDescription(m),
    url: `${SITE_URL}${m.path}`,
  };
  if (m.image) ld.image = m.image;
  // Every EAN the model sells under (each colour or re-issue has its own);
  // schema.org takes a list for any property.
  if (m.eans?.length) ld.gtin13 = m.eans.length > 1 ? m.eans : m.eans[0];
  if (m.mpn) ld.mpn = m.mpn;
  // Matches the price table: the offers with a link (in stock, or stock not
  // confirmed) set the range, and InStock only when every one of them is
  // confirmed. With none of those, the out-of-stock offers still give a range
  // marked OutOfStock, so the Product always carries offers (Google flags a
  // Product with no offers, review or rating).
  const priced = inStock.length ? inStock : m.offers;
  if (priced.length) {
    const prices = priced.map((o) => o.price);
    ld.offers = {
      '@type': 'AggregateOffer',
      priceCurrency: 'GBP',
      lowPrice: Math.min(...prices).toFixed(2),
      highPrice: Math.max(...prices).toFixed(2),
      offerCount: priced.length,
    };
    if (!inStock.length) ld.offers.availability = 'https://schema.org/OutOfStock';
    else if (inStock.every((o) => o.inStock === true)) ld.offers.availability = 'https://schema.org/InStock';
  }
  return ld;
}

// A manual or a spec sheet, from the source's address or the first sentence
// of the notes ("From Meaco’s ABC instruction manual …").
function sourceLabel(m) {
  const src = m.specs?.source || '';
  if (isTrap(m.specs) && !/\.pdf$/i.test(src)) return `${m.brand}’s own product page`;
  const lead = (m.specs?.notes || '').split('. ')[0];
  return /manual|instructions/i.test(`${src} ${lead}`) ? `${m.brand}’s own manual` : `${m.brand}’s own spec sheet`;
}

// Sources are linked only when they are UK sites: a .uk address, or a UK
// business on another domain. Anything else is named without a link.
const UK_HOSTS = ['ecoair.org', 'ebac.com', 'farnell.com', 'anglianpumping.com', 'media.diy.com', 'diy.com', 'rinkit.com', 'minky.com'];

function ukSite(href) {
  try {
    const host = new URL(href).hostname.replace(/^www\./, '');
    return host.endsWith('.uk') || UK_HOSTS.includes(host);
  } catch {
    return false;
  }
}

// The names the spec table uses, for "Power and weight from …".
const FIELD_NAMES = {
  type: 'type', litresPerDay: 'litres a day', tankLitres: 'tank', noiseDb: 'noise', powerWatts: 'power',
  weightKg: 'weight', 'roomSize.maxM2': 'room size', 'roomSize.bedrooms': 'room size',
  packSize: 'pack size', absorbsMl: 'water absorbed', crystalsG: 'weight of crystals', lasts: 'how long it lasts', refillable: 'refills',
  laundryMode: 'features', humidistat: 'features', continuousDrain: 'features', wifi: 'features', airPurifier: 'features',
};

function listWords(words) {
  return words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}

// Where the figures came from: the maker, a retailer's listing, or both.
function SpecSource({ m }) {
  const s = m.specs;
  const r = s.retailerSource;
  const link = (href, text) => (ukSite(href) ? <a href={href} rel="nofollow noopener" target="_blank">{text}</a> : text);
  const shop = r && (r.also ? (
    <>the {link(r.url, r.retailer)} and {link(r.also.url, r.also.retailer)} listings</>
  ) : (
    <>the {link(r.url, `${r.retailer} listing`)}</>
  ));
  if (s.source && r) {
    const fields = [...new Set(r.fields.map((f) => FIELD_NAMES[f] || f))];
    const named = listWords(fields);
    return (
      <>
        From {link(s.source, sourceLabel(m))}, with {named} from {shop}, which the maker doesn’t publish or we haven’t read yet. Where neither says, we leave it blank.
      </>
    );
  }
  if (r) {
    return (
      <>
        From {shop}. We haven’t checked these against {m.brand}’s own spec sheet yet. Where the listing doesn’t say, we leave it blank.
      </>
    );
  }
  return <>From {link(s.source, sourceLabel(m))}. Where the maker doesn’t say, we leave it blank.</>;
}

// A spec table value, linked to the hub it puts the model in once that hub is
// published: the type, and the extraction figure that sets the size band (the
// highest rating). The tank is left plain: the size hubs go by litres a day.
function SpecValue({ m, label, value, hubs }) {
  if (value == null) return '—';
  const hub = (kind) => hubs.find((h) => h.kind === kind);
  if (label === 'Type' && hub('type')) return <Link href={hub('type').path}>{value}</Link>;
  if (label === 'Extraction' && hub('size')) {
    const lines = value.split('\n');
    const top = lines.findIndex((l) => parseFloat(l) === Number(figure(maxLitres(m.specs))));
    return lines.map((l, i) => (
      <Fragment key={i}>{i > 0 && '\n'}{i === top ? <Link href={hub('size').path}>{l}</Link> : l}</Fragment>
    ));
  }
  return value;
}

export default function ProductPage({ params }) {
  const m = getModel(params.slug);
  if (!m) notFound();

  const primary = primaryHub(m);
  const hubs = hubsOf(m);
  const brandHub = getBrand(m.brandSlug);
  const alts = alternativesTo(m);
  const summary = specSummary(m.specs);
  const badges = featureList(m.specs).filter((f) => f === 'Laundry mode' || f === 'Humidistat');
  const updated = getUpdatedAt();
  const hist = m.history;
  // The chart needs a week of prices to say anything.
  const chartable = hist && hist.points.length >= 7;
  const watts = m.specs?.powerWatts;
  const bestOffer = m.best && m.offers.find((o) => available(o) && o.retailer === m.best.retailer && o.price === m.best.price);
  const unconfirmed = m.offers.some((o) => o.inStock == null);
  const crumbs = [
    { name: 'Home', href: '/' },
    { name: 'Dehumidifiers', href: HUBS_PATH },
    ...(primary ? [{ name: primary.short, href: primary.path }] : []),
    { name: m.display },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema(m)) }} />
      <div className="wrap product-crumbs" style={{ paddingTop: 'var(--space-6)' }}>
        <Breadcrumbs trim items={crumbs} />
      </div>

      <section className="wrap product-top">
        <div className="product-media">
          <div className="product-photo"><ProductImage model={m} eager /></div>
        </div>

        <div className="product-info">
          <div className="product-head">
          {(badges.length > 0 || hist?.lowestSince) && (
            <div className="product-badges">
              {hist?.lowestSince && <span className="badge badge-deal">Lowest price since {dayDate(hist.lowestSince)}</span>}
              {badges.map((b) => <span key={b} className="badge badge-plain">{b}</span>)}
            </div>
          )}
          <h1>{m.display}</h1>
          <p className="product-sub">{summary || `${m.brand} dehumidifier`}</p>
          </div>

          <div className="offers" id="offers">
            <div className="offers-head">
              <strong>Compare {plural(m.offers.length, 'retailer')}</strong>
              {updated && <span className="small muted">Prices checked {longDate(updated)}</span>}
            </div>
            {m.offers.map((o) => {
              const best = m.best && available(o) && o.retailer === m.best.retailer && o.price === m.best.price;
              return (
                <div key={o.retailerSlug} className={`offer${best ? ' offer-best' : ''}${available(o) ? '' : ' offer-out'}`}>
                  <div className="offer-shop">
                    <strong>{o.retailer}</strong>{' '}
                    {best && <span className="badge badge-deal">Best price</span>}
                    <span className="offer-note">{stockNote(o)}</span>
                  </div>
                  <strong className="price">{gbp(o.price)}</strong>
                  {available(o) && (
                    <a className="btn" href={goPath(o.retailerSlug, m.slug)} rel={GO_REL} {...goData('offers', o)}>View deal</a>
                  )}
                </div>
              );
            })}
            {showAmazon(m, AMAZON_TAG) && (
              <div className="offer offer-amazon">
                <div className="offer-shop">
                  <strong>Amazon</strong>
                  <span className="offer-note">{m.asin ? 'Price and stock on Amazon' : 'Search Amazon for this model'}</span>
                </div>
                <a className="btn btn-ghost" href={goPath(AMAZON_RETAILER, m.slug)} rel={GO_REL} {...goData('amazon', { retailer: 'Amazon' })}>
                  {m.asin ? 'Check price on Amazon' : 'Search Amazon'}
                </a>
              </div>
            )}
            {showEbay(m, EBAY_CAMPAIGN) && (
              <div className="offer offer-ebay">
                <div className="offer-shop">
                  <strong>eBay</strong>
                  <span className="offer-note">Search eBay for this model, new items only</span>
                </div>
                <a className="btn btn-ghost" href={goPath(EBAY_RETAILER, m.slug)} rel={GO_REL} {...goData('ebay', { retailer: 'eBay' })}>
                  Search eBay
                </a>
              </div>
            )}
          </div>
          <p className="caption" style={{ marginTop: 'var(--space-2)' }}>
            {unconfirmed
              ? 'Prices are from each retailer’s own site or product feed. The cheapest price is listed first. Some retailers don’t tell us their stock, so check it on their site. '
              : 'Prices are from each retailer’s own site. The cheapest in-stock price is listed first. '}
            Retailers can change prices at any time, so check the final price before you buy.
            {showAmazon(m, AMAZON_TAG) && ' We don’t show Amazon’s price, because we can’t keep it up to date. As an Amazon Associate we earn from qualifying purchases.'}
            {showEbay(m, EBAY_CAMPAIGN) && ' eBay’s sellers set their own prices, so we don’t show them. As an eBay Partner Network affiliate, we earn from qualifying purchases.'}
          </p>
          {watts != null && (
            <p className="running">
              Costs up to <strong className="tabular">{money(penceAnHour(watts, UNIT_RATE.pence))}</strong> an hour to run at {UNIT_RATE.pence}p per kWh.{' '}
              <Link href={`${CALCULATOR_PATH}?model=${m.slug}`}>Work out your running cost</Link>
              {m.specs.features?.laundryMode === true && (
                <> or <Link href={`${DRYING_COST_PATH}?model=${m.slug}`}>compare drying a load with a tumble dryer</Link></>
              )}
            </p>
          )}
        </div>
      </section>

      <section className="wrap product-more">
        <div>
          <h2>Specs</h2>
          <table className="specs">
            <tbody>
              <tr>
                <th scope="row">Brand</th>
                <td>{brandHub ? <Link href={brandHub.path}>{m.brand}</Link> : m.brand}</td>
              </tr>
              {specRows(m.specs).map(([label, value]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td style={{ whiteSpace: 'pre-line' }}><SpecValue m={m} label={label} value={value} hubs={hubs} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          {hasSpecs(m.specs) ? (
            <p className="caption" style={{ marginTop: 'var(--space-2)' }}>
              <SpecSource m={m} />
              {m.specs.notes ? ` ${m.specs.notes}` : ''}
            </p>
          ) : (
            <p className="caption" style={{ marginTop: 'var(--space-2)' }}>
              We haven’t checked this model’s specs against {m.brand}’s own spec sheet yet, so we don’t show any.
            </p>
          )}
        </div>

        {hubs.length > 0 && (
          <div>
            <h2>Appears in</h2>
            <div className="chips" style={{ marginTop: 0 }}>
              {hubs.map((h) => <Link key={h.slug} href={h.path} className="chip">{h.short}</Link>)}
            </div>
          </div>
        )}
      </section>

      {hist && (
        <section className="wrap section">
          <h2>Price history</h2>
          {chartable ? (
            <>
              <p className="muted small" style={{ marginBottom: 'var(--space-3)' }}>
                The lowest price on offer each day since {dayDate(hist.points[0].d, true)}: between <strong className="tabular">{gbp(hist.low)}</strong> and <strong className="tabular">{gbp(hist.high)}</strong> over the last 90 days.
              </p>
              <PriceChart points={hist.points} />
              <details className="chart-table">
                <summary>Show prices as a table</summary>
                <table className="specs">
                  <thead><tr><th scope="col">Day</th><th scope="col">Lowest price</th></tr></thead>
                  <tbody>
                    {[...hist.points].reverse().map((x) => (
                      <tr key={x.d}><th scope="row">{dayDate(x.d, true)}</th><td className="tabular">{gbp(x.p)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </details>
            </>
          ) : (
            <p className="muted">
              We started recording this model’s lowest price on {dayDate(hist.points[0].d, true)}. A chart appears once we have a week of prices.
            </p>
          )}
        </section>
      )}

      {bestOffer && (
        <BuyBar
          price={gbp(bestOffer.price)}
          retailer={bestOffer.retailer}
          href={goPath(bestOffer.retailerSlug, m.slug)}
          rel={GO_REL}
          track={goData('buy-bar', bestOffer)}
        />
      )}

      {alts.length > 0 && (
        <section className="wrap section">
          <h2>Similar models</h2>
          <div className="tiles">
            {alts.map((a) => (
              <Link key={a.slug} href={productPath(a.slug)} className="tile tile-line">
                <strong>{a.display}</strong>
                <span>{specSummary(a.specs) || a.brand}</span>
                <span>from <b className="tabular" style={{ color: 'var(--ink)' }}>{gbp(a.best.price)}</b></span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
