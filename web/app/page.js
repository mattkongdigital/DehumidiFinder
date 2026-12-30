import Link from 'next/link';
import { getModels, SITE_URL } from '../lib/data';
import { getHubs, getPublishedBrands, byPrice, electricModels } from '../lib/catalogue';
import { HUB_COPY, SIZE_MEANS } from '../lib/hub-copy';
import { HUBS_PATH, SIZE_FINDER_PATH } from '../lib/urls';
import { plural } from '../lib/format';
import { ModelRow } from '../components/model-row';
import { getGuides } from '../lib/guides';

export const metadata = {
  // Absolute, so the layout's "| DehumidiFinder" template is not appended.
  title: { absolute: 'DehumidiFinder | Compare UK dehumidifier prices' },
  description: 'Compare dehumidifier prices from UK retailers, and find the right one for your home.',
  alternates: { canonical: '/' },
};

// WebSite JSON-LD, on the holding page and the home page alike.
function SiteSchema() {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'DehumidiFinder',
    url: `${SITE_URL}/`,
    description: metadata.description,
    inLanguage: 'en-GB',
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />;
}

// The holding page stays up while the catalogue is empty (no shop approved);
// the home page proper appears with the first prices.
function Holding() {
  return (
    <section className="holding">
      <div className="holding-inner">
        <img
          className="holding-logo"
          src="/brand/dehumidifinder-logo-white.svg"
          alt="DehumidiFinder"
          width="468"
          height="146"
        />
        <h1 className="holding-title">Find the right dehumidifier.</h1>
        <p className="holding-lede">
          We're building an independent price comparison for dehumidifiers, with prices from UK
          retailers and plain English on the specs that matter for your home.
        </p>
        <p className="holding-status">Coming soon</p>
      </div>
      <div className="grille" aria-hidden="true"><span /><span /><span /></div>
    </section>
  );
}

export default function Home() {
  const models = getModels();
  if (!models.length) return <><SiteSchema /><Holding /></>;

  const hubs = getHubs();
  const useCases = hubs.filter((h) => h.kind === 'use-case');
  const types = hubs.filter((h) => h.kind === 'type' || h.kind === 'feature');
  const sizes = hubs.filter((h) => h.kind === 'size');
  const brands = getPublishedBrands();
  const guides = getGuides();
  const shops = new Set(models.flatMap((m) => m.offers.map((o) => o.retailer)));
  // Models stocked at the most shops, where comparing saves the most legwork.
  const electric = electricModels();
  const compared = electric
    .filter((m) => m.best && m.offers.length > 1)
    .sort((a, b) => b.offers.filter((o) => o.inStock !== false).length - a.offers.filter((o) => o.inStock !== false).length || byPrice(a, b))
    .slice(0, 5);

  const tiles = (list, line = false) => (
    <div className="tiles">
      {list.map((h) => (
        <Link key={h.slug} href={h.path} className={`tile${line ? ' tile-line' : ''}`}>
          <strong>{h.short}</strong>
          <span>{HUB_COPY[h.slug].tagline}</span>
        </Link>
      ))}
    </div>
  );

  return (
    <>
      <SiteSchema />
      <section className="hero">
        <div className="wrap hero-inner">
          <p className="eyebrow">Price comparison · UK retailers</p>
          <h1>Find the right dehumidifier at the best price</h1>
          <p className="lead">
            Start with the problem, and we’ll show you the models that fit, with prices from {plural(shops.size, 'UK retailer')} side by side and their key specs.
          </p>
          <p style={{ marginTop: 'var(--space-6)' }}>
            <Link href={HUBS_PATH} className="btn">See all {electric.length} dehumidifiers</Link>{' '}
            <Link href={SIZE_FINDER_PATH} className="btn btn-ghost">What size do I need?</Link>
          </p>
        </div>
        <div className="grille" aria-hidden="true"><span /><span /><span /></div>
      </section>

      {useCases.length > 0 && (
        <section className="wrap section">
          <p className="eyebrow">Shop dehumidifiers by problem</p>
          <h2>What’s going on at home?</h2>
          {tiles(useCases, true)}
        </section>
      )}

      {types.length > 0 && (
        <section className="wrap section">
          <h2>Or shop dehumidifiers by type or feature</h2>
          {tiles(types)}
        </section>
      )}

      {sizes.length > 0 && (
        <section className="wrap section">
          <h2>Or shop dehumidifiers by litres removed a day</h2>
          <p className="muted size-means">{SIZE_MEANS}</p>
          {tiles(sizes)}
        </section>
      )}

      {compared.length > 0 && (
        <section className="wrap section">
          <h2>Dehumidifiers compared at the most shops</h2>
          <div className="rows">
            {compared.map((m) => <ModelRow key={m.slug} model={m} />)}
          </div>
        </section>
      )}

      {guides.length > 0 && (
        <section className="wrap section">
          <h2>Dehumidifier buying guides</h2>
          <div className="tiles">
            {guides.map((g) => (
              <Link key={g.slug} href={g.path} className="tile tile-line">
                <strong>{g.title}</strong>
                <span>{g.description}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {brands.length > 0 && (
        <section className="wrap section">
          <h2>Dehumidifier brands</h2>
          <div className="chips" style={{ marginTop: 0 }}>
            {brands.map((b) => <Link key={b.slug} href={b.path} className="chip">{b.name}</Link>)}
          </div>
        </section>
      )}
    </>
  );
}
