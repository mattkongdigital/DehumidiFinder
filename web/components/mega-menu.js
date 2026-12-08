import Link from 'next/link';
import { getModels, getUpdatedAt } from '../lib/data';
import { getHubs, getBrands, getPublishedBrands, getRetailers, byPrice } from '../lib/catalogue';
import {
  HUBS_PATH, BRANDS_PATH, STORES_PATH, GUIDES_PATH, CALCULATOR_PATH, SIZE_FINDER_PATH,
  TYPE_HUBS, MIN_HUB_PRODUCTS,
} from '../lib/urls';
import { getGuides } from '../lib/guides';
import { HUB_COPY } from '../lib/hub-copy';
import { gbp, plural, longDate } from '../lib/format';

// The mega menu panels, rendered on the server and opened by NavMenu
// (components/nav-menu.js). Each links only to pages that exist.

// The tools, in the Dehumidifiers menu once the catalogue is live.
const TOOLS = [
  { path: SIZE_FINDER_PATH, title: 'Size finder', blurb: 'The litres a day your room or home needs, and the models that fit' },
  { path: CALCULATOR_PATH, title: 'Running cost calculator', blurb: 'What a model costs an hour, a day, a month and a year' },
];

function Group({ title, hubs, line }) {
  if (!hubs.length) return null;
  return (
    <div className="mega-group">
      <p className="eyebrow">{title}</p>
      <ul className="mega-list">
        {hubs.map((h) => (
          <li key={h.slug}>
            <Link href={h.path} className={`mega-link${line ? ' mega-link-line' : ''}`}>
              <strong>{h.short}</strong>
              <span>{HUB_COPY[h.slug]?.tagline}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Sizes as a compact two-column list of links: the band is the label.
function SizeGroup({ hubs }) {
  if (!hubs.length) return null;
  return (
    <div className="mega-group">
      <p className="eyebrow">Shop by size</p>
      <ul className="mega-brands mega-sizes">
        {hubs.map((h) => (
          <li key={h.slug}>
            <Link href={h.path}>
              {h.short} <span className="muted">({h.models.length})</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mega-more">
        <Link href={SIZE_FINDER_PATH}>What size do I need? →</Link>
      </p>
    </div>
  );
}

// Dehumidifiers: problems, types and sizes, brands, then guides, tools and shops.
export function DehumidifiersPanel() {
  const models = getModels();
  const hubs = getHubs();
  const brands = getPublishedBrands();
  const guides = getGuides();
  const stores = getRetailers();
  const tools = models.length ? TOOLS : [];

  return (
    <div className="mega-inner">
      <Group title="Start with the problem" hubs={hubs.filter((h) => h.kind === 'use-case')} line />
      <div className="mega-col">
        <Group title="Shop by type" hubs={hubs.filter((h) => h.kind === 'type')} />
        <SizeGroup hubs={hubs.filter((h) => h.kind === 'size')} />
      </div>
      {brands.length > 0 && (
        <div className="mega-group">
          <p className="eyebrow">Shop by brand</p>
          <ul className="mega-brands">
            {brands.map((b) => (
              <li key={b.slug}>
                <Link href={b.path}>
                  {b.name} <span className="muted">({b.models.length})</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mega-more">
            <Link href={BRANDS_PATH}>All brands →</Link>
          </p>
        </div>
      )}
      {(guides.length > 0 || tools.length > 0 || stores.length > 0) && (
        <div className="mega-extra">
          {guides.length > 0 && (
            <div className="mega-guides">
              <p className="eyebrow">Buyer’s guides</p>
              <ul className="mega-guide-list">
                {guides.map((g) => (
                  <li key={g.slug}>
                    <Link href={g.path}>{g.title}</Link>
                  </li>
                ))}
              </ul>
              <p className="mega-more">
                <Link href={GUIDES_PATH}>All guides →</Link>
              </p>
            </div>
          )}
          {tools.length > 0 && (
            <div className="mega-tools">
              <p className="eyebrow">Tools</p>
              {tools.map((t) => (
                <Link key={t.path} href={t.path} className="mega-link">
                  <strong>{t.title}</strong>
                  <span>{t.blurb}</span>
                </Link>
              ))}
            </div>
          )}
          {stores.length > 0 && (
            <div className="mega-stores">
              <p className="eyebrow">Shops we compare</p>
              <ul className="mega-store-list">
                {stores.map((r) => (
                  <li key={r.slug}>
                    {r.name} <span className="muted">({r.models})</span>
                  </li>
                ))}
              </ul>
              <p className="mega-more">
                <Link href={STORES_PATH}>How we compare prices →</Link>
              </p>
            </div>
          )}
        </div>
      )}
      <p className="mega-all">
        <Link href={HUBS_PATH}>See all {models.length} dehumidifiers →</Link>
      </p>
    </div>
  );
}

// Guides: a card for each guide with its description, then the tools that
// answer the same questions for a given room or model.
export function GuidesPanel() {
  const guides = getGuides();
  const tools = getModels().length ? TOOLS : [];

  return (
    <div className="mega-inner mega-inner-split">
      <div className="mega-group">
        <p className="eyebrow">Buyer’s guides</p>
        <ul className="mega-guide-cards">
          {guides.map((g) => (
            <li key={g.slug}>
              <Link href={g.path} className="mega-link mega-link-line">
                <strong>{g.title}</strong>
                <span>{g.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      {tools.length > 0 && (
        <div className="mega-tools">
          <p className="eyebrow">Tools</p>
          {tools.map((t) => (
            <Link key={t.path} href={t.path} className="mega-link">
              <strong>{t.title}</strong>
              <span>{t.blurb}</span>
            </Link>
          ))}
        </div>
      )}
      <p className="mega-all">
        <Link href={GUIDES_PATH}>All guides →</Link>
      </p>
    </div>
  );
}

// Stores: a card for each shop (models listed, in stock, and how many it is
// cheapest for), its own site linked as on the stores page, then how the
// prices get here, in brief, with a link to the stores page.
export function StoresPanel() {
  const models = getModels();
  const shops = getRetailers();
  const updated = getUpdatedAt();
  const cheapest = new Map();
  for (const m of models) {
    if (m.best) cheapest.set(m.best.retailer, (cheapest.get(m.best.retailer) || 0) + 1);
  }

  return (
    <div className="mega-inner mega-inner-split">
      <div className="mega-group">
        <p className="eyebrow">Shops we compare</p>
        <ul className="mega-guide-cards">
          {shops.map((s) => {
            const n = cheapest.get(s.name) || 0;
            return (
              <li key={s.slug} className="mega-card">
                <strong>{s.name}</strong>
                <span>{plural(s.models, 'model')} listed, {s.inStock} in stock</span>
                {n > 0 && <span>Cheapest for {plural(n, 'model')}</span>}
                <a href={s.home} rel="nofollow noopener" target="_blank">{s.home.replace(/^https?:\/\/(www\.)?/, '')}</a>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="mega-group mega-how">
        <p className="eyebrow">How prices get here</p>
        <ul>
          <li>We read each shop’s own public catalogue once a day{updated ? `, last on ${longDate(updated)}` : ''}.</li>
          <li>Listings are matched to a model by barcode or model code.</li>
          <li>Check the final price on the shop’s site before you buy.</li>
        </ul>
        <p className="mega-more">
          <Link href={STORES_PATH}>How we compare prices →</Link>
        </p>
      </div>
    </div>
  );
}

// "Compressor and desiccant": the types a brand's checked specs cover, in
// the type hubs' order. Null when none of its models has a type yet.
function typesLine(models) {
  const have = new Set(models.map((m) => m.specs?.type).filter(Boolean));
  const names = Object.entries(TYPE_HUBS).filter(([k]) => have.has(k)).map(([, t]) => t.short.toLowerCase());
  if (!names.length) return null;
  const text = names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Brands: a card for each brand with a page (its model count, cheapest
// in-stock price and types), then the smaller brands, named without links
// since they have no page yet.
export function BrandsPanel() {
  const brands = getPublishedBrands();
  const smaller = getBrands().filter((b) => b.models.length < MIN_HUB_PRODUCTS);

  return (
    <div className="mega-inner mega-inner-split">
      <div className="mega-group">
        <p className="eyebrow">Brands we compare</p>
        <ul className="mega-brand-cards">
          {brands.map((b) => {
            const cheapest = b.models.filter((m) => m.best).sort(byPrice)[0];
            const types = typesLine(b.models);
            return (
              <li key={b.slug}>
                <Link href={b.path} className="mega-link mega-link-line">
                  <strong>{b.name}</strong>
                  <span>
                    {plural(b.models.length, 'model')}
                    {cheapest ? `, from ${gbp(cheapest.best.price)}` : ''}
                  </span>
                  {types && <span>{types}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      {smaller.length > 0 && (
        <div className="mega-group mega-smaller">
          <p className="eyebrow">Also listed</p>
          <ul className="mega-store-list">
            {smaller.map((b) => (
              <li key={b.slug}>
                {b.name} <span className="muted">({b.models.length})</span>
              </li>
            ))}
          </ul>
          <p className="small muted">Find their models with the search box, or by problem and type.</p>
        </div>
      )}
      <p className="mega-all">
        <Link href={BRANDS_PATH}>All brands →</Link>
      </p>
    </div>
  );
}

// The same four menus for the mobile drawer (components/mobile-menu.js), as
// collapsible sections, all closed at first and one open at a time, with
// compact lists in place of the cards. Each section shows only when its
// desktop menu would.
export function MobileMenuSections() {
  const models = getModels();
  const hubs = getHubs();
  const brands = getPublishedBrands();
  const smaller = getBrands().filter((b) => b.models.length < MIN_HUB_PRODUCTS);
  const guides = getGuides();
  const shops = getRetailers();
  const tools = models.length ? TOOLS : [];
  const useCases = hubs.filter((h) => h.kind === 'use-case');
  const types = hubs.filter((h) => h.kind === 'type');
  const sizes = hubs.filter((h) => h.kind === 'size');

  const hubList = (title, list) =>
    list.length > 0 && (
      <>
        <p className="eyebrow">{title}</p>
        <ul className="drawer-list">
          {list.map((h) => (
            <li key={h.slug}>
              <Link href={h.path}>
                <strong>{h.short}</strong>
                <span>{HUB_COPY[h.slug]?.tagline}</span>
              </Link>
            </li>
          ))}
        </ul>
      </>
    );

  return (
    <nav aria-label="Main">
      {hubs.length > 0 && (
        <details className="drawer-sec" name="drawer">
          <summary>Dehumidifiers</summary>
          <div className="drawer-sec-body">
            {hubList('Start with the problem', useCases)}
            {hubList('Shop by type', types)}
            {sizes.length > 0 && (
              <>
                <p className="eyebrow">Shop by size</p>
                <ul className="drawer-list drawer-list-2">
                  {sizes.map((h) => (
                    <li key={h.slug}>
                      <Link href={h.path}>
                        <strong>{h.short}</strong>
                        <span>{plural(h.models.length, 'model')}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <p className="drawer-more"><Link href={HUBS_PATH}>See all {models.length} dehumidifiers →</Link></p>
          </div>
        </details>
      )}
      {brands.length > 0 && (
        <details className="drawer-sec" name="drawer">
          <summary>Brands</summary>
          <div className="drawer-sec-body">
            <ul className="drawer-list drawer-list-2">
              {brands.map((b) => (
                <li key={b.slug}>
                  <Link href={b.path}>
                    <strong>{b.name}</strong>
                    <span>{plural(b.models.length, 'model')}</span>
                  </Link>
                </li>
              ))}
            </ul>
            {smaller.length > 0 && (
              <p className="small muted drawer-note">
                Also listed: {smaller.map((b) => b.name).join(', ')}. Find their models with the search box.
              </p>
            )}
            <p className="drawer-more"><Link href={BRANDS_PATH}>All brands →</Link></p>
          </div>
        </details>
      )}
      {guides.length > 0 && (
        <details className="drawer-sec" name="drawer">
          <summary>Guides</summary>
          <div className="drawer-sec-body">
            <p className="eyebrow">Buyer’s guides</p>
            <ul className="drawer-list">
              {guides.map((g) => (
                <li key={g.slug}>
                  <Link href={g.path}><strong>{g.title}</strong></Link>
                </li>
              ))}
            </ul>
            {tools.length > 0 && (
              <>
                <p className="eyebrow">Tools</p>
                <ul className="drawer-list">
                  {tools.map((t) => (
                    <li key={t.path}>
                      <Link href={t.path}>
                        <strong>{t.title}</strong>
                        <span>{t.blurb}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <p className="drawer-more"><Link href={GUIDES_PATH}>All guides →</Link></p>
          </div>
        </details>
      )}
      {shops.length > 0 && (
        <details className="drawer-sec" name="drawer">
          <summary>Stores</summary>
          <div className="drawer-sec-body">
            <ul className="drawer-list">
              {shops.map((s) => (
                <li key={s.slug} className="drawer-plain">
                  <strong>{s.name}</strong>
                  <span>{plural(s.models, 'model')} listed, {s.inStock} in stock</span>
                </li>
              ))}
            </ul>
            <p className="drawer-more"><Link href={STORES_PATH}>How we compare prices →</Link></p>
          </div>
        </details>
      )}
    </nav>
  );
}
