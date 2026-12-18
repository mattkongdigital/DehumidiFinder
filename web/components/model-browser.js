'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ModelRow } from './model-row';
import { maxLitres, plural } from '../lib/format';
import { TYPE_HUBS } from '../lib/urls';

// A hub's model list with filters. The server renders the full list, which is
// what crawlers and no-JS readers get; filters then run in the browser and
// live in the URL's query string (?type=desiccant&max=200), so a filtered
// list can be shared. They are buttons, never links, and the page's canonical
// stays the clean hub URL. A filter only shows when it would split the list.
// A spec filter leaves out models whose specs aren't checked yet, and says so.

const PRICES = [100, 150, 200, 300];
const LITRES = [10, 12, 20];
const QUIET_DB = 40;
const FEATURES = {
  laundry: { key: 'laundryMode', label: 'Laundry mode' },
  humidistat: { key: 'humidistat', label: 'Humidistat' },
  drain: { key: 'continuousDrain', label: 'Continuous drain' },
  wifi: { key: 'wifi', label: 'Wi-Fi app' },
  // Only trade units list these, so they show on the industrial hub only.
  pump: { key: 'pump', label: 'Condensate pump' },
  volts110: { key: 'volts110', label: '110 V version' },
};
const SORTS = {
  price: 'Cheapest first',
  litres: 'Most litres a day',
  quiet: 'Quietest first',
};
const EMPTY = { type: null, max: null, min: null, f: [], quiet: false, stock: false, sort: 'price' };

function fromQuery(search) {
  const q = new URLSearchParams(search);
  const n = (k) => (q.get(k) && Number.isFinite(+q.get(k)) ? +q.get(k) : null);
  return {
    type: TYPE_HUBS[q.get('type')] ? q.get('type') : null,
    max: n('max'),
    min: n('min'),
    f: (q.get('f') || '').split(',').filter((k) => FEATURES[k]),
    quiet: q.get('quiet') === '1',
    stock: q.get('stock') === '1',
    sort: SORTS[q.get('sort')] ? q.get('sort') : 'price',
  };
}

function toQuery(s) {
  const q = new URLSearchParams();
  if (s.type) q.set('type', s.type);
  if (s.max) q.set('max', s.max);
  if (s.min) q.set('min', s.min);
  if (s.f.length) q.set('f', s.f.join(','));
  if (s.quiet) q.set('quiet', '1');
  if (s.stock) q.set('stock', '1');
  if (s.sort !== 'price') q.set('sort', s.sort);
  const str = q.toString();
  return str ? `?${str}` : '';
}

// Each test returns true, false, or null when the specs don't say.
const tests = {
  type: (m, v) => (m.specs?.type ? m.specs.type === v : null),
  max: (m, v) => m.best && m.best.price <= v,
  min: (m, v) => { const l = maxLitres(m.specs); return l == null ? null : l >= v; },
  feature: (m, k) => { const x = m.specs?.features?.[FEATURES[k].key]; return x == null ? null : x === true; },
  quiet: (m) => (m.specs?.noiseDb == null ? null : m.specs.noiseDb <= QUIET_DB),
  // Confirmed in stock: a model whose only prices come without stock (through
  // Sovrn) doesn't pass.
  stock: (m) => m.inStock === true,
};

function check(m, s) {
  const results = [];
  if (s.type) results.push(tests.type(m, s.type));
  if (s.max) results.push(tests.max(m, s.max));
  if (s.min) results.push(tests.min(m, s.min));
  for (const k of s.f) results.push(tests.feature(m, k));
  if (s.quiet) results.push(tests.quiet(m));
  if (s.stock) results.push(tests.stock(m));
  if (results.some((r) => r === false)) return 'no';
  if (results.some((r) => r === null)) return 'unknown';
  return 'yes';
}

const byPrice = (a, b) => {
  if (a.best && b.best) return a.best.price - b.best.price || a.display.localeCompare(b.display);
  if (a.best) return -1;
  if (b.best) return 1;
  return a.display.localeCompare(b.display);
};
// Models without the figure go last, in price order.
const byFigure = (get, dir) => (a, b) => {
  const x = get(a), y = get(b);
  if (x == null && y == null) return byPrice(a, b);
  if (x == null) return 1;
  if (y == null) return -1;
  return (x - y) * dir || byPrice(a, b);
};
const SORT_FNS = {
  price: byPrice,
  litres: byFigure((m) => maxLitres(m.specs), -1),
  quiet: byFigure((m) => m.specs?.noiseDb, 1),
};

function Chip({ on, onClick, children }) {
  return (
    <button type="button" className="fchip" aria-pressed={on} onClick={onClick}>{children}</button>
  );
}

// `prices` and `litres` are the steps offered; a hub of trade units passes
// larger ones.
export function ModelBrowser({ models, noun, hideType = false, hideQuiet = false, hideLitres = false, prices = PRICES, litres = LITRES }) {
  const [s, setS] = useState(EMPTY);
  const [ready, setReady] = useState(false);
  // Phones only: the filters fold behind a button in the list's toolbar and
  // open as a sheet from the foot of the screen.
  const [open, setOpen] = useState(false);
  const toggleRef = useRef(null);
  const closeRef = useRef(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (!open) {
      if (wasOpen.current) toggleRef.current?.focus();
      wasOpen.current = false;
      return undefined;
    }
    wasOpen.current = true;
    const phone = window.matchMedia('(max-width:900px)').matches;
    if (phone) {
      document.documentElement.classList.add('menu-open');
      closeRef.current?.focus();
    }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('menu-open');
    };
  }, [open]);

  useEffect(() => {
    setS(fromQuery(window.location.search));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const url = `${window.location.pathname}${toQuery(s)}${window.location.hash}`;
    window.history.replaceState(window.history.state, '', url);
  }, [s, ready]);

  // Which filters would split this list: some models pass, some don't.
  const splits = (fn) => {
    const r = models.map(fn);
    return r.includes(true) && r.includes(false);
  };
  const facets = useMemo(() => ({
    types: hideType ? [] : Object.keys(TYPE_HUBS).filter((t) => splits((m) => tests.type(m, t))),
    prices: prices.filter((p) => splits((m) => tests.max(m, p))),
    litres: hideLitres ? [] : litres.filter((l) => splits((m) => tests.min(m, l))),
    features: Object.keys(FEATURES).filter((k) => splits((m) => tests.feature(m, k))),
    quiet: !hideQuiet && splits((m) => tests.quiet(m)),
    stock: splits((m) => tests.stock(m)),
  }), [models, hideType, hideQuiet, hideLitres, prices, litres]); // eslint-disable-line react-hooks/exhaustive-deps

  const results = models.map((m) => ({ m, r: check(m, s) }));
  const shown = results.filter((x) => x.r === 'yes').map((x) => x.m).sort(SORT_FNS[s.sort]);
  const unknown = results.filter((x) => x.r === 'unknown').length;
  const nActive = [s.type, s.max, s.min, s.quiet, s.stock].filter(Boolean).length + s.f.length;
  const active = nActive > 0;
  const set = (patch) => setS((cur) => ({ ...cur, ...patch }));
  const toggleFeature = (k) => set({ f: s.f.includes(k) ? s.f.filter((x) => x !== k) : [...s.f, k] });

  const anyFacet = facets.types.length || facets.prices.length || facets.litres.length ||
    facets.features.length || facets.quiet || facets.stock;

  return (
    <div className={anyFacet ? 'browse' : undefined}>
      {anyFacet ? (
        <aside className={`filters${open ? ' open' : ''}`} aria-label="Filters">
          <h2 className="filters-title">Filter</h2>
          <div className="filters-scrim" aria-hidden="true" onClick={() => setOpen(false)} />
          <div className="filters-body" id="filters-body" role={open ? 'dialog' : undefined} aria-modal={open ? 'true' : undefined} aria-label={open ? 'Filters' : undefined}>
          <div className="sheet-head">
            <strong>Filter</strong>
            <button type="button" ref={closeRef} className="drawer-close" aria-label="Close filters" onClick={() => setOpen(false)}>✕</button>
          </div>
          {facets.types.length > 0 && (
            <fieldset>
              <legend>Type</legend>
              <div className="fchips">
                {facets.types.map((t) => (
                  <Chip key={t} on={s.type === t} onClick={() => set({ type: s.type === t ? null : t })}>{TYPE_HUBS[t].short}</Chip>
                ))}
              </div>
            </fieldset>
          )}
          {facets.prices.length > 0 && (
            <fieldset>
              <legend>Max price</legend>
              <div className="fchips">
                {facets.prices.map((p) => (
                  <Chip key={p} on={s.max === p} onClick={() => set({ max: s.max === p ? null : p })}>Under £{p}</Chip>
                ))}
              </div>
            </fieldset>
          )}
          {facets.litres.length > 0 && (
            <fieldset>
              <legend>Litres a day</legend>
              <div className="fchips">
                {facets.litres.map((l) => (
                  <Chip key={l} on={s.min === l} onClick={() => set({ min: s.min === l ? null : l })}>{l} L or more</Chip>
                ))}
              </div>
            </fieldset>
          )}
          {(facets.features.length > 0 || facets.quiet || facets.stock) && (
            <fieldset>
              <legend>Must have</legend>
              <div className="fchips">
                {facets.features.map((k) => (
                  <Chip key={k} on={s.f.includes(k)} onClick={() => toggleFeature(k)}>{FEATURES[k].label}</Chip>
                ))}
                {facets.quiet && <Chip on={s.quiet} onClick={() => set({ quiet: !s.quiet })}>{QUIET_DB} dB or quieter</Chip>}
                {facets.stock && <Chip on={s.stock} onClick={() => set({ stock: !s.stock })}>In stock</Chip>}
              </div>
            </fieldset>
          )}
          {active && (
            <button type="button" className="btn btn-ghost" onClick={() => setS({ ...EMPTY, sort: s.sort })}>Clear filters</button>
          )}
          <p className="caption">Filters only reshuffle this list. They never make a new page.</p>
          <div className="sheet-foot">
            <button type="button" className="btn" onClick={() => setOpen(false)}>
              Show {shown.length} {shown.length === 1 ? noun[0] : noun[1]}
            </button>
          </div>
          </div>
        </aside>
      ) : null}

      <div className="browse-list">
        <div className="list-head">
          {anyFacet ? (
            <button type="button" ref={toggleRef} className="btn btn-ghost filters-toggle" aria-expanded={open} aria-controls="filters-body" onClick={() => setOpen(!open)}>
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 4h12M4.5 8h7M7 12h2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
              Filter{active ? ` (${nActive})` : ''}
            </button>
          ) : null}
          <span className="list-count" aria-live="polite">
            <span className="list-count-long"><strong>{shown.length}</strong> {active ? `of ${models.length} ` : ''}{shown.length === 1 ? noun[0] : noun[1]}</span>
            <span className="list-count-short" aria-hidden="true"><strong>{shown.length}</strong> {active ? `of ${models.length}` : (shown.length === 1 ? 'model' : 'models')}</span>
          </span>
          <label className="sort">
            <span className="visually-hidden">Sort</span>
            <select value={s.sort} onChange={(e) => set({ sort: e.target.value })}>
              {Object.entries(SORTS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
            </select>
          </label>
        </div>
        {unknown > 0 && (
          <p className="small muted" style={{ marginBottom: 'var(--space-3)' }}>
            {plural(unknown, 'model')} left out because we haven’t checked {unknown === 1 ? 'its' : 'their'} specs yet.
          </p>
        )}
        {shown.length > 0 ? (
          <div className="rows">
            {shown.map((m) => <ModelRow key={m.slug} model={m} />)}
          </div>
        ) : (
          <div className="callout">
            <p>No models match all of these filters.</p>
            <p style={{ marginTop: 'var(--space-3)' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setS({ ...EMPTY, sort: s.sort })}>Clear filters</button>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
