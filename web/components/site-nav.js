import Link from 'next/link';
import { SearchBox } from './search-box';
import { NavMenu } from './nav-menu';
import { MobileMenu } from './mobile-menu';
import { DehumidifiersPanel, BrandsPanel, GuidesPanel, StoresPanel, MobileMenuSections } from './mega-menu';
import { getHubs, getPublishedBrands, getRetailers } from '../lib/catalogue';
import { HUBS_PATH, BRANDS_PATH, STORES_PATH, GUIDES_PATH } from '../lib/urls';
import { getGuides } from '../lib/guides';

// The top bar: logo, browse links and search. Dehumidifiers, Brands, Guides and
// Stores open mega menus (components/mega-menu.js); below 940px wide they
// give way to a Menu button and drawer (components/mobile-menu.js). Each item
// appears only once the page behind it exists, so on the holding page it is
// the logo alone.
export function SiteNav() {
  const hasHubs = getHubs().length > 0;
  const hasBrands = getPublishedBrands().length > 0;
  const hasGuides = getGuides().length > 0;
  const hasStores = getRetailers().length > 0;

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link href="/" className="nav-logo" aria-label="DehumidiFinder home">
          <img src="/brand/dehumidifinder-logo.svg" alt="DehumidiFinder" width="141" height="44" />
        </Link>
        {(hasHubs || hasBrands || hasGuides || hasStores) && (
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
            {hasGuides && (
              <NavMenu label="Guides" activePrefix={GUIDES_PATH}>
                <GuidesPanel />
              </NavMenu>
            )}
            {hasStores && (
              <NavMenu label="Stores" activePrefix={STORES_PATH}>
                <StoresPanel />
              </NavMenu>
            )}
          </nav>
        )}
        {(hasHubs || hasBrands || hasGuides || hasStores) && (
          <MobileMenu>
            <MobileMenuSections />
          </MobileMenu>
        )}
        <SearchBox />
      </div>
    </header>
  );
}
