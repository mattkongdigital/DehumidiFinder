import { CONTACT_EMAIL } from '../lib/config';
import { dayDate } from '../lib/format';
import { Breadcrumbs } from './breadcrumbs';

// The shell the disclosure, privacy and terms pages share.
export function LegalPage({ title, lead, updated, children }) {
  return (
    <>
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
