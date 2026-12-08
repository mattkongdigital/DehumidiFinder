import Link from 'next/link';
import { SearchBox } from './search-box';
import { MegaMenu } from './mega-menu';
import { getModels } from '../lib/data';
import { getHubs, getPublishedBrands, getRetailers } from '../lib/catalogue';
import { HUBS_PATH, BRANDS_PATH, STORES_PATH, GUIDES_PATH, CALCULATOR_PATH, SIZE_FINDER_PATH } from '../lib/urls';
import { getGuides } from '../lib/guides';
import { HUB_COPY } from '../lib/hub-copy';

// The top bar: logo, browse links (Dehumidifiers opens a mega menu of the
// published hubs) and search. Each link appears only once the
// page behind it exists, so on the holding page it is the logo alone.
// The tools, in the mega menu once the catalogue is live.
const TOOLS = [
  { path: SIZE_FINDER_PATH, title: 'Size finder', blurb: 'The litres a day your room or home needs, and the models that fit' },
  { path: CALCULATOR_PATH, title: 'Running cost calculator', blurb: 'What a model costs an hour, a day, a month and a year' },
];

export function SiteNav() {
  // Only what the menu shows goes to the client: no model lists.
  const hubs = getHubs().map((h) => ({ slug: h.slug, kind: h.kind, path: h.path, short: h.short, tagline: HUB_COPY[h.slug]?.tagline || '' }));
  const brands = getPublishedBrands().map((b) => ({ slug: b.slug, path: b.path, name: b.name, count: b.models.length }));
  const guides = getGuides().map((g) => ({ slug: g.slug, path: g.path, title: g.title }));
  const stores = getRetailers().map((r) => ({ slug: r.slug, name: r.name, count: r.models }));
  const links = [];
  if (brands.length) links.push({ href: BRANDS_PATH, label: 'Brands' });
  if (guides.length) links.push({ href: GUIDES_PATH, label: 'Guides' });
  if (getModels().length) links.push({ href: STORES_PATH, label: 'Stores' });

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link href="/" className="nav-logo" aria-label="DehumidiFinder home">
          <img src="/brand/dehumidifinder-logo.svg" alt="DehumidiFinder" width="141" height="44" />
        </Link>
        {(hubs.length > 0 || links.length > 0) && (
          <nav className="nav-links" aria-label="Main">
            {hubs.length > 0 && (
              <MegaMenu
                label="Dehumidifiers"
                allPath={HUBS_PATH}
                allCount={getModels().length}
                useCases={hubs.filter((h) => h.kind === 'use-case')}
                types={hubs.filter((h) => h.kind === 'type')}
                brands={brands}
                brandsPath={BRANDS_PATH}
                guides={guides}
                guidesPath={GUIDES_PATH}
                tools={getModels().length ? TOOLS : []}
                stores={stores}
                storesPath={STORES_PATH}
              />
            )}
            {links.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
          </nav>
        )}
        <SearchBox />
      </div>
    </header>
  );
}
