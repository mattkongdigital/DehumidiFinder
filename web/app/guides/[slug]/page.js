import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SITE_URL } from '../../../lib/data';
import { getGuides, getGuide, renderGuide } from '../../../lib/guides';
import { getHub } from '../../../lib/catalogue';
import { GUIDES_PATH } from '../../../lib/urls';
import { dayDate } from '../../../lib/format';
import { staticParams } from '../../../lib/static-params';
import { Breadcrumbs } from '../../../components/breadcrumbs';
import { ModelRow } from '../../../components/model-row';
import { GuideTable } from '../../../components/guide-table';

export const dynamicParams = false;

export function generateStaticParams() {
  return staticParams(getGuides().map((g) => ({ slug: g.slug })), 'slug');
}

export function generateMetadata({ params }) {
  const g = getGuide(params.slug);
  if (!g) return {};
  return {
    title: g.title,
    description: g.description,
    alternates: { canonical: g.path },
    openGraph: { type: 'article', modifiedTime: g.updated },
  };
}

const AUTHOR = 'The DehumidiFinder team';

export default function GuidePage({ params }) {
  const g = getGuide(params.slug);
  if (!g) notFound();
  const { before, after, toc } = renderGuide(g);
  const hubs = g.hubs.map(getHub).filter(Boolean);
  // A few models from the guide's main list, cheapest in stock first.
  const lead = hubs[0];
  const picks = lead ? lead.models.filter((m) => m.best).slice(0, 3) : [];

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: g.title,
    description: g.description,
    url: `${SITE_URL}${g.path}`,
    inLanguage: 'en-GB',
    dateModified: g.updated,
    author: { '@type': 'Organization', name: AUTHOR, url: SITE_URL },
    publisher: { '@type': 'Organization', name: 'DehumidiFinder', url: SITE_URL },
    mainEntityOfPage: `${SITE_URL}${g.path}`,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <section className="band">
        <div className="wrap band-inner">
          <Breadcrumbs trim items={[{ name: 'Home', href: '/' }, { name: 'Guides', href: GUIDES_PATH }, { name: g.title }]} />
          <p className="eyebrow">Guide</p>
          <h1>{g.title}</h1>
          <p className="lead">{g.description}</p>
          <p className="small muted" style={{ marginTop: 'var(--space-4)' }}>
            By the DehumidiFinder team · Updated {dayDate(g.updated, true)}
          </p>
        </div>
      </section>

      <article className="wrap section guide">
        {toc.length > 2 && (
          <details className="toc">
            <summary>In this guide <span className="muted">({toc.length} sections)</span></summary>
            <ol>
              {toc.map((t) => <li key={t.id}><a href={`#${t.id}`}>{t.text}</a></li>)}
            </ol>
          </details>
        )}
        <div className="prose" dangerouslySetInnerHTML={{ __html: before }} />
        {g.table && <GuideTable kind={g.table} />}
        {after && <div className="prose" dangerouslySetInnerHTML={{ __html: after }} />}
      </article>

      {picks.length > 0 && (
        <section className="wrap section">
          <h2>Cheapest {lead.label.charAt(0).toLowerCase() + lead.label.slice(1)} right now</h2>
          <div className="rows">
            {picks.map((m) => <ModelRow key={m.slug} model={m} />)}
          </div>
        </section>
      )}

      {hubs.length > 0 && (
        <section className="wrap section">
          <h2>Compare prices</h2>
          <div className="chips" style={{ marginTop: 0 }}>
            {hubs.map((h) => <Link key={h.slug} href={h.path} className="chip">{h.kind === 'size' ? h.short : h.label}</Link>)}
          </div>
        </section>
      )}
    </>
  );
}
