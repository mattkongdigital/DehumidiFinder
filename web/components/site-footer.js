import Link from 'next/link';
import { CookieSettingsLink } from './cookie-consent';
import { getModels } from '../lib/data';
import { getHubs } from '../lib/catalogue';
import { STORES_PATH, CALCULATOR_PATH, SIZE_FINDER_PATH, DRYING_COST_PATH, PRIVACY_PATH, DISCLOSURE_PATH, TERMS_PATH, ABOUT_PATH } from '../lib/urls';
import { getGuides } from '../lib/guides';
import { AMAZON_TAG, EBAY_CAMPAIGN } from '../lib/config';

// Columns list only pages that exist: published hubs, the tools, guides, then
// About. The About page and the legal pages always exist (the cookie banner
// links to the privacy page), so their links show even on the holding page.
// On phones the columns pack into a two-column grid (Guides and About full
// width) with taller links to tap.
export function SiteFooter() {
  const year = new Date().getFullYear();
  const hubs = getHubs();
  const useCases = hubs.filter((h) => h.kind === 'use-case');
  const types = hubs.filter((h) => h.kind === 'type' || h.kind === 'feature');
  const sizes = hubs.filter((h) => h.kind === 'size');
  const hasModels = getModels().length > 0;
  const guides = getGuides();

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
          <nav className="foot-col" aria-label="By type and feature">
            <strong>By type and feature</strong>
            {types.map((h) => <Link key={h.slug} href={h.path}>{h.short}</Link>)}
          </nav>
        )}
        {sizes.length > 0 && (
          <nav className="foot-col" aria-label="By litres removed a day">
            <strong>By litres removed a day</strong>
            {sizes.map((h) => <Link key={h.slug} href={h.path}>{h.short}</Link>)}
          </nav>
        )}
        {hasModels && (
          <nav className="foot-col" aria-label="Tools">
            <strong>Tools</strong>
            <Link href={SIZE_FINDER_PATH}>Size finder</Link>
            <Link href={CALCULATOR_PATH}>Running cost calculator</Link>
            <Link href={DRYING_COST_PATH}>Clothes drying costs</Link>
          </nav>
        )}
        {guides.length > 0 && (
          <nav className="foot-col foot-col-wide" aria-label="Guides">
            <strong>Guides</strong>
            {guides.map((g) => <Link key={g.slug} href={g.path}>{g.title}</Link>)}
          </nav>
        )}
        <div className="foot-col foot-col-wide foot-col-about">
          <strong>About</strong>
          <Link href={ABOUT_PATH}>About us</Link>
          {hasModels && <Link href={STORES_PATH}>Stores and prices</Link>}
          <Link href={DISCLOSURE_PATH}>How we make money</Link>
          <Link href={PRIVACY_PATH}>Privacy and cookies</Link>
          <Link href={TERMS_PATH}>Terms of use</Link>
          <CookieSettingsLink />
        </div>
      </div>
      <p className="foot-legal">
        © {year} DehumidiFinder. An independent UK dehumidifier price comparison, not affiliated with any retailer or manufacturer.
        {AMAZON_TAG ? ' As an Amazon Associate we earn from qualifying purchases.' : ''}
        {EBAY_CAMPAIGN ? ' As an eBay Partner Network affiliate, we earn from qualifying purchases.' : ''}
      </p>
    </footer>
  );
}
