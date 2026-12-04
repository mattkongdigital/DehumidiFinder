import Link from 'next/link';
import { CookieSettingsLink } from './cookie-consent';
import { getModels } from '../lib/data';
import { getHubs } from '../lib/catalogue';
import { STORES_PATH, CALCULATOR_PATH } from '../lib/urls';

// Columns list only pages that exist: published hubs, then the stores page.
// Links to the legal pages (/disclosure/, /privacy/, /terms/) are added with
// those pages in build step 6, so the footer never links to a 404.
export function SiteFooter() {
  const year = new Date().getFullYear();
  const hubs = getHubs();
  const useCases = hubs.filter((h) => h.kind === 'use-case');
  const types = hubs.filter((h) => h.kind === 'type');
  const hasModels = getModels().length > 0;

  return (
    <footer className="site-footer">
      <div className="foot-inner">
        <div className="foot-brand">
          <img src="/brand/dehumidifinder-logo-white.svg" alt="DehumidiFinder" width="141" height="44" />
          <span>Independent dehumidifier price comparison for the UK.</span>
        </div>
        {useCases.length > 0 && (
          <nav className="foot-col" aria-label="By problem">
            <strong>By problem</strong>
            {useCases.map((h) => <Link key={h.slug} href={h.path}>{h.short}</Link>)}
          </nav>
        )}
        {types.length > 0 && (
          <nav className="foot-col" aria-label="By type">
            <strong>By type</strong>
            {types.map((h) => <Link key={h.slug} href={h.path}>{h.short}</Link>)}
          </nav>
        )}
        <div className="foot-col">
          <strong>About</strong>
          {hasModels && <Link href={CALCULATOR_PATH}>Running cost calculator</Link>}
          {hasModels && <Link href={STORES_PATH}>Stores and prices</Link>}
          <CookieSettingsLink />
        </div>
      </div>
      <p className="foot-legal">
        © {year} DehumidiFinder. An independent UK dehumidifier price comparison, not affiliated with any retailer or manufacturer.
      </p>
    </footer>
  );
}
