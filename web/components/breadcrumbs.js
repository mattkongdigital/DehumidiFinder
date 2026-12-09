import Link from 'next/link';
import { SITE_URL } from '../lib/data';

// items: [{ name, href? }] — the last item is the current page and needs no href.
// trim: on phones, drop the last item, which repeats the page's own heading.
export function Breadcrumbs({ items, trim = false }) {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      ...(it.href ? { item: `${SITE_URL}${it.href}` } : {}),
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <nav className={`crumbs${trim ? ' crumbs-trim' : ''}`} aria-label="Breadcrumb">
        {items.map((it, i) => (
          <span className="crumb-item" key={i}>
            {it.href ? <Link href={it.href}>{it.name}</Link> : <span aria-current="page">{it.name}</span>}
            {i < items.length - 1 && <span className="crumb-sep" aria-hidden="true">›</span>}
          </span>
        ))}
      </nav>
    </>
  );
}
