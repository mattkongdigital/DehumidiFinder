import Link from 'next/link';
import { SearchBox } from './search-box';
import { NavMenu } from './nav-menu';
import { DehumidifiersPanel, BrandsPanel } from './mega-menu';
import { getModels } from '../lib/data';
import { getHubs, getPublishedBrands } from '../lib/catalogue';
import { HUBS_PATH, BRANDS_PATH, STORES_PATH, GUIDES_PATH } from '../lib/urls';
import { getGuides } from '../lib/guides';

// The top bar: logo, browse links and search. Dehumidifiers and Brands open
// mega menus (components/mega-menu.js). Each item appears only once the page
// behind it exists, so on the holding page it is the logo alone.
export function SiteNav() {
  const hasHubs = getHubs().length > 0;
  const hasBrands = getPublishedBrands().length > 0;
  const links = [];
  if (getGuides().length) links.push({ href: GUIDES_PATH, label: 'Guides' });
  if (getModels().length) links.push({ href: STORES_PATH, label: 'Stores' });

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link href="/" className="nav-logo" aria-label="DehumidiFinder home">
          <img src="/brand/dehumidifinder-logo.svg" alt="DehumidiFinder" width="141" height="44" />
        </Link>
        {(hasHubs || hasBrands || links.length > 0) && (
          <nav className="nav-links" aria-label="Main">
            {hasHubs && (
              <NavMenu label="Dehumidifiers" activePrefix={HUBS_PATH}>
                <DehumidifiersPanel />
              </NavMenu>
            )}
            {hasBrands && (
              <NavMenu label="Brands" activePrefix={BRANDS_PATH}>
                <BrandsPanel />
              </NavMenu>
            )}
            {links.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
          </nav>
        )}
        <SearchBox />
      </div>
    </header>
  );
}
