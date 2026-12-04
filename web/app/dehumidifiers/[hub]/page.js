import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getHubs, getHub, leanModel } from '../../../lib/catalogue';
import { guidesForHub } from '../../../lib/guides';
import { HUB_COPY } from '../../../lib/hub-copy';
import { HUBS_PATH } from '../../../lib/urls';
import { plural } from '../../../lib/format';
import { Breadcrumbs } from '../../../components/breadcrumbs';
import { ModelBrowser } from '../../../components/model-browser';
import { staticParams } from '../../../lib/static-params';

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParams(getHubs().map((h) => ({ hub: h.slug })), 'hub');
}

export function generateMetadata({ params }) {
  const h = getHub(params.hub);
  if (!h) return {};
  return {
    title: h.label,
    description: `${h.label}: compare ${plural(h.models.length, 'model')} and their prices at UK retailers. ${HUB_COPY[h.slug].rule}`,
    alternates: { canonical: h.path },
  };
}

export default function HubPage({ params }) {
  const h = getHub(params.hub);
  if (!h) notFound();
  const copy = HUB_COPY[h.slug];
  const others = getHubs().filter((x) => x.slug !== h.slug);
  const guides = guidesForHub(h.slug);

  return (
    <>
      <section className="band">
        <div className="wrap band-inner">
          <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Dehumidifiers', href: HUBS_PATH }, { name: h.short }]} />
          <p className="eyebrow">{h.kind === 'type' ? 'By type' : 'By problem'}</p>
          <h1>{h.label}</h1>
          <p className="lead">{copy.intro} {copy.rule}</p>
          {others.length > 0 && (
            <nav className="chips" aria-label="Other lists">
              <span className="muted">Also see:</span>
              {others.map((o) => <Link key={o.slug} href={o.path} className="chip">{o.short}</Link>)}
            </nav>
          )}
        </div>
      </section>

      <section className="wrap section">
        <ModelBrowser
          models={h.models.map(leanModel)}
          noun={['dehumidifier', 'dehumidifiers']}
          hideType={h.kind === 'type'}
          hideQuiet={h.slug === 'bedroom'}
        />
      </section>

      {copy.tips.length > 0 && (
        <section className="band" style={{ marginTop: 'var(--space-12)' }}>
          <div className="wrap section prose" style={{ paddingBottom: 'var(--space-12)' }}>
            <h2>What to look for</h2>
            <ul>{copy.tips.map((t) => <li key={t}>{t}</li>)}</ul>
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
