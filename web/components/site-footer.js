import { CookieSettingsLink } from './cookie-consent';

// Links to the legal pages (/disclosure/, /privacy/, /terms/) are added with
// those pages in build step 6, so the footer never links to a 404.
export function SiteFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="foot-inner">
        <nav className="foot-links">
          <CookieSettingsLink />
        </nav>
        <p className="foot-legal">
          © {year} DehumidiFinder. An independent UK dehumidifier price comparison, not affiliated with any retailer or manufacturer.
        </p>
      </div>
    </footer>
  );
}
