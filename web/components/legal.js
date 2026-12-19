import { CONTACT_EMAIL } from '../lib/config';
import { SITE_URL } from '../lib/data';
import { dayDate } from '../lib/format';
import { Breadcrumbs } from './breadcrumbs';

// The shell the disclosure, privacy and terms pages share, with WebPage
// JSON-LD whose description is the page's meta description.
export function LegalPage({ title, lead, updated, description, path, children }) {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description,
    url: `${SITE_URL}${path}`,
    dateModified: updated,
    inLanguage: 'en-GB',
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <section className="band">
        <div className="wrap band-inner">
          <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: title }]} />
          <h1>{title}</h1>
          {lead && <p className="lead">{lead}</p>}
          <p className="small muted" style={{ marginTop: 'var(--space-4)' }}>Last updated {dayDate(updated, true)}</p>
        </div>
      </section>
      <article className="wrap section prose legal">{children}</article>
    </>
  );
}

// "email us at …", or a holding line until CONTACT_EMAIL is set.
export function Contact() {
  if (!CONTACT_EMAIL) return <>use the contact details we’ll publish here shortly</>;
  return <>email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></>;
}
