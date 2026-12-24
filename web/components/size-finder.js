'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { SPACES, ROOM_SIZES, HOME_SIZES, DAMP_LEVELS, recommend, rangeText, fits } from '../lib/size-finder';
import { plural } from '../lib/format';
import { sizeHubsFor } from '../lib/urls';
import { ModelRow } from './model-row';

// A few questions about the space and how damp it is, then a capacity in
// litres a day and the models on the site that fit it. The answers live in
// the URL (?space=home&size=3&damp=mid&laundry=1&cold=1), so a result can be
// shared or linked to, and the server renders the empty form.
const KEYS = ['space', 'size', 'damp'];
const FLAGS = ['laundry', 'cold'];
const EMPTY = { space: '', size: '', damp: '', laundry: false, cold: false };
const SHOW = 8;

function fromQuery(search) {
  const q = new URLSearchParams(search);
  const a = { ...EMPTY };
  for (const k of KEYS) a[k] = q.get(k) || '';
  for (const k of FLAGS) a[k] = q.get(k) === '1';
  return a;
}

function toQuery(a) {
  const q = new URLSearchParams();
  for (const k of KEYS) if (a[k]) q.set(k, a[k]);
  for (const k of FLAGS) if (a[k]) q.set(k, '1');
  const s = q.toString();
  return s ? `?${s}` : '';
}

// In stock and cheapest first; laundry mode first of all when drying washing.
function order(rec) {
  const laundry = (m) => (rec.laundry && m.specs?.features?.laundryMode === true ? 0 : 1);
  return (a, b) => laundry(a) - laundry(b)
    || (a.best ? 0 : 1) - (b.best ? 0 : 1)
    || (a.best && b.best ? a.best.price - b.best.price : 0)
    || a.display.localeCompare(b.display);
}

function Choice({ name, value, checked, onChange, label, hint }) {
  return (
    <label className="choice">
      <input type="radio" name={name} value={value} checked={checked} onChange={() => onChange(value)} />
      <span>
        <strong>{label}</strong>
        {hint && <span className="choice-hint">{hint}</span>}
      </span>
    </label>
  );
}

export function SizeFinder({ models, hubs }) {
  const [a, setA] = useState(EMPTY);
  const [ready, setReady] = useState(false);
  const [all, setAll] = useState(false);

  useEffect(() => {
    setA(fromQuery(window.location.search));
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const url = `${window.location.pathname}${toQuery(a)}${window.location.hash}`;
    window.history.replaceState(window.history.state, '', url);
  }, [a, ready]);

  const set = (patch) => { setA((cur) => ({ ...cur, ...patch })); setAll(false); };
  const sizes = a.space === 'room' ? ROOM_SIZES : a.space === 'home' ? HOME_SIZES : null;
  const rec = recommend(a);

  const results = rec ? models.map((m) => ({ m, r: fits(m, rec) })) : [];
  const matches = results.filter((x) => x.r === 'yes').map((x) => x.m).sort(rec ? order(rec) : undefined);
  const unknown = results.filter((x) => x.r === 'unknown').length;
  const shown = all ? matches : matches.slice(0, SHOW);
  const hub = rec && (rec.kind === 'mini' ? hubs.mini || hubs.disposable : hubs[rec.type]);
  // The size hubs the recommended range falls in, where they're published.
  const sizeHubs = rec?.kind === 'room' ? sizeHubsFor(rec.range).map((k) => hubs[k]).filter(Boolean) : [];
  const extra = rec?.kind === 'room' && [
    rec.laundry && hubs['drying-clothes'],
    (rec.damp === 'mid' || rec.damp === 'high') && hubs['mould-and-condensation'],
  ].filter(Boolean);

  return (
    <div className="finder">
      <form className="finder-form" onSubmit={(e) => e.preventDefault()}>
        <fieldset>
          <legend>What do you want to dry out?</legend>
          <div className="choices">
            {SPACES.map((s) => (
              <Choice key={s.key} name="space" value={s.key} checked={a.space === s.key} label={s.label}
                onChange={(v) => set({ space: v, size: '' })} />
            ))}
          </div>
        </fieldset>

        {sizes && (
          <fieldset>
            <legend>{a.space === 'room' ? 'How big is the room?' : 'How many bedrooms?'}</legend>
            <div className={`choices${a.space === 'home' ? ' choices-inline' : ''}`}>
              {sizes.map((s) => (
                <Choice key={s.key} name="size" value={s.key} checked={a.size === s.key} label={s.label} hint={s.hint}
                  onChange={(v) => set({ size: v })} />
              ))}
            </div>
          </fieldset>
        )}

        {sizes && (
          <fieldset>
            <legend>How damp is it?</legend>
            <div className="choices">
              {DAMP_LEVELS.map((d) => (
                <Choice key={d.key} name="damp" value={d.key} checked={a.damp === d.key} label={d.label} hint={d.hint}
                  onChange={(v) => set({ damp: v })} />
              ))}
            </div>
          </fieldset>
        )}

        {sizes && (
          <fieldset>
            <legend>Anything else?</legend>
            <div className="choices">
              <label className="choice">
                <input type="checkbox" checked={a.laundry} onChange={(e) => set({ laundry: e.target.checked })} />
                <span><strong>I dry washing indoors</strong><span className="choice-hint">most weeks, on a rack or radiators</span></span>
              </label>
              <label className="choice">
                <input type="checkbox" checked={a.cold} onChange={(e) => set({ cold: e.target.checked })} />
                <span><strong>It’s cold or unheated</strong><span className="choice-hint">a garage, loft, caravan, boat or a home kept below about 15°C</span></span>
              </label>
            </div>
          </fieldset>
        )}
      </form>

      <div className="calc-result finder-result" aria-live="polite">
        {!rec && (
          <p className="muted">
            {!a.space ? 'Tell us what you want to dry out.' : !a.size ? (a.space === 'room' ? 'Pick the size of the room.' : 'Pick how many bedrooms.') : 'Pick how damp it is.'}
            {' '}We’ll suggest a size and the models that fit it.
          </p>
        )}

        {rec?.kind === 'mini' && (
          <>
            <p className="eyebrow">You need</p>
            <p className="calc-big"><strong>A mini or disposable dehumidifier</strong></p>
            <p>A wardrobe or cupboard is too small for a full dehumidifier. A mini model, usually a rechargeable desiccant pack or a small electric unit, keeps the air dry enough to stop clothes and shoes going musty. A disposable moisture trap does the same with no electricity, until its crystals are used up.</p>
          </>
        )}

        {rec?.kind === 'room' && (
          <>
            <p className="eyebrow">You need a {rec.type} model rated at</p>
            <p className="calc-big"><strong className="tabular">{rangeText(rec.range)}</strong></p>
            {rec.type === 'compressor' ? (
              <p>That’s the figure at 30°C and 80% humidity, the test most compressor models quote. Between two sizes, go for the larger one: it gets the air dry sooner, then idles.</p>
            ) : (
              <p>A desiccant model keeps working in the cold, where a compressor slows down. Desiccants are rated at 20°C and 60% humidity, so their figures look smaller: this matches a compressor rated at {rangeText([rec.min, rec.max])}.</p>
            )}
            {rec.laundry && <p style={{ marginTop: 'var(--space-2)' }}>Drying washing indoors adds a lot of water to the air, so we’ve gone a size up. A laundry mode helps too, and those models are listed first.</p>}
          </>
        )}

        {rec && (
          <div className="finder-matches">
            <h2>
              {matches.length ? `${plural(matches.length, 'model')} that ${matches.length === 1 ? 'fits' : 'fit'}` : 'No models fit yet'}
            </h2>
            {unknown > 0 && (
              <p className="small muted">
                {plural(unknown, 'model')} left out because we haven’t checked {unknown === 1 ? 'its' : 'their'} type or capacity yet.
              </p>
            )}
            {!matches.length && (
              <p className="small">We don’t list a model of this size yet. {hub ? 'Try the full list below.' : ''}</p>
            )}
            {(hub || sizeHubs.length > 0 || extra?.length > 0) && (
              <p className="finder-links">
                {hub && <Link href={hub.path}>All {hub.label.toLowerCase()}</Link>}
                {sizeHubs.map((h) => <Link key={h.slug} href={h.path}>All {h.label.toLowerCase()}</Link>)}
                {extra && extra.map((h) => <Link key={h.slug} href={h.path}>{h.label}</Link>)}
              </p>
            )}
          </div>
        )}
      </div>

      {rec && matches.length > 0 && (
        <div className="finder-list">
          <div className="rows">
            {shown.map((m) => <ModelRow key={m.slug} model={m} />)}
          </div>
          {matches.length > SHOW && !all && (
            <p style={{ marginTop: 'var(--space-4)' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setAll(true)}>Show all {matches.length}</button>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
