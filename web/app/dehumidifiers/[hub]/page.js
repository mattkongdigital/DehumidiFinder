import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getHubs, getHub, leanModel } from '../../../lib/catalogue';
import { guidesForHub, sizeAdvice } from '../../../lib/guides';
import { HUB_COPY } from '../../../lib/hub-copy';
import { HUBS_PATH, SIZE_FINDER_PATH, DRYING_COST_PATH } from '../../../lib/urls';
import { plural } from '../../../lib/format';
import { CollectionSchema } from '../../../components/collection-schema';
import { Breadcrumbs } from '../../../components/breadcrumbs';
import { ModelBrowser } from '../../../components/model-browser';
import { SizeTable } from '../../../components/size-table';
import { staticParams } from '../../../lib/static-params';

export const dynamicParams = false;

const EYEBROW = { 'use-case': 'By problem', type: 'By type', size: 'By size', feature: 'By feature', tank: 'By water tank size' };

export function generateStaticParams() {
  return staticParams(getHubs().map((h) => ({ hub: h.slug })), 'hub');
}

// One sentence for the meta description and the schema alike.
function hubDescription(h) {
  return `${h.label}: compare ${plural(h.models.length, 'model')} and their prices at UK retailers. ${HUB_COPY[h.slug].rule}`;
}

export function generateMetadata({ params }) {
  const h = getHub(params.hub);
  if (!h) return {};
  return {
    title: h.label,
    description: hubDescription(h),
    alternates: { canonical: h.path },
  };
}

export default function HubPage({ params }) {
  const h = getHub(params.hub);
  if (!h) notFound();
  const copy = HUB_COPY[h.slug];
  // Sibling chips: the other sizes on a size hub, the other tanks on a tank
  // hub; the problems and types elsewhere, so a hub never lists every hub.
  const banded = (k) => (k === 'size' || k === 'tank' ? k : null);
  const isSize = h.kind === 'size';
  const others = getHubs().filter((x) => x.slug !== h.slug && banded(x.kind) === banded(h.kind));
  const guides = guidesForHub(h.slug);
  const advice = isSize ? sizeAdvice(h.slug) : null;

  return (
    <>
      <CollectionSchema name={h.label} description={hubDescription(h)} path={h.path} />
      <section className="band">
        <div className="wrap band-inner">
          <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Dehumidifiers', href: HUBS_PATH }, { name: h.short }]} />
          <p className="eyebrow">{EYEBROW[h.kind]}</p>
          <h1>{h.label}</h1>
          <p className="lead">{copy.intro} {copy.rule}</p>
          {h.slug === 'drying-clothes' && (
            <p className="hub-tool">
              Cheaper than a tumble dryer? <Link href={DRYING_COST_PATH}>Compare the cost of drying a load</Link>
            </p>
          )}
          {others.length > 0 && (
            <nav className="chips" aria-label="Other lists">
              <span className="muted">{isSize ? 'Other sizes:' : h.kind === 'tank' ? 'Other tank sizes:' : 'Also see:'}</span>
              {others.map((o) => <Link key={o.slug} href={o.path} className="chip">{o.short}</Link>)}
            </nav>
          )}
        </div>
      </section>

      <section className="wrap section browse-section">
        <ModelBrowser
          models={h.models.map(leanModel)}
          noun={['dehumidifier', 'dehumidifiers']}
          hideType={h.kind === 'type'}
          hideQuiet={h.slug === 'bedroom'}
          hideLitres={isSize}
        />
      </section>

      {advice && (
        <section className="wrap section guide">
          <div className="prose" dangerouslySetInnerHTML={{ __html: advice.before }} />
          <SizeTable hub={h} />
          <div className="prose" dangerouslySetInnerHTML={{ __html: advice.after }} />
        </section>
      )}

      {copy.tips.length > 0 && (
        <section className="band" style={{ marginTop: 'var(--space-12)' }}>
          <div className="wrap section prose" style={{ paddingBottom: 'var(--space-12)' }}>
            <h2>What to look for</h2>
            <ul>{copy.tips.map((t) => <li key={t}>{t}</li>)}</ul>
            {h.slug === 'drying-clothes' && (
              <p>
                The <Link href={DRYING_COST_PATH}>clothes drying cost calculator</Link> works out what a load costs with a dehumidifier, a tumble dryer or the radiators, at your own energy prices.
              </p>
            )}
            {isSize && (
              <p>
                Not sure which size you need? The <Link href={SIZE_FINDER_PATH}>size finder</Link> suggests a figure for your room or home.
              </p>
            )}
            {guides.length > 0 && (
              <>
                <h2>Guides</h2>
                <ul>{guides.map((g) => <li key={g.slug}><Link href={g.path}>{g.title}</Link></li>)}</ul>
              </>
            )}
          </div>
        </section>
      )}
    </>
  );
}
