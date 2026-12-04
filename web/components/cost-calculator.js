'use client';
import { useEffect, useState } from 'react';
import { penceAnHour, money } from '../lib/format';

// Watts × hours × unit rate. A model picked from the list fills in its
// maker's wattage (at its highest setting), and ?model=<slug> picks one on
// arrival, which is how product pages link here. Everything stays editable.
const num = (v) => (v === '' || !Number.isFinite(+v) ? null : +v);
const MONTH_WEEKS = 52 / 12;

export function CostCalculator({ models, defaultPence }) {
  const [slug, setSlug] = useState('');
  const [watts, setWatts] = useState('');
  const [hours, setHours] = useState('8');
  const [days, setDays] = useState('7');
  const [pence, setPence] = useState(String(defaultPence));

  const pick = (s) => {
    setSlug(s);
    const m = models.find((x) => x.slug === s);
    if (m) setWatts(String(m.watts));
  };

  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get('model');
    if (s && models.some((m) => m.slug === s)) pick(s);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const w = num(watts), h = num(hours), d = num(days), p = num(pence);
  const ok = w != null && h != null && d != null && p != null && w >= 0 && h >= 0 && h <= 24 && d >= 0 && d <= 7 && p >= 0;
  const hour = ok ? penceAnHour(w, p) : null;
  const week = ok ? hour * h * d : null;
  const rows = ok ? [
    ['An hour', hour],
    ['A day of use', hour * h],
    ['A week', week],
    ['A month', week * MONTH_WEEKS],
    ['A year', week * 52],
  ] : [];

  return (
    <div className="calc">
      <form className="calc-form" onSubmit={(e) => e.preventDefault()}>
        <label className="field">
          <span>Dehumidifier</span>
          <select value={slug} onChange={(e) => pick(e.target.value)}>
            <option value="">Enter my own wattage</option>
            {models.map((m) => <option key={m.slug} value={m.slug}>{m.display} ({m.watts} W)</option>)}
          </select>
        </label>
        <label className="field">
          <span>Power (watts)</span>
          <input type="number" inputMode="decimal" min="0" step="any" value={watts}
            onChange={(e) => { setWatts(e.target.value); setSlug(''); }} placeholder="e.g. 200" />
        </label>
        <label className="field">
          <span>Hours a day</span>
          <input type="number" inputMode="decimal" min="0" max="24" step="any" value={hours} onChange={(e) => setHours(e.target.value)} />
        </label>
        <label className="field">
          <span>Days a week</span>
          <input type="number" inputMode="numeric" min="0" max="7" step="1" value={days} onChange={(e) => setDays(e.target.value)} />
        </label>
        <label className="field">
          <span>Electricity price (pence per kWh)</span>
          <input type="number" inputMode="decimal" min="0" step="any" value={pence} onChange={(e) => setPence(e.target.value)} />
        </label>
      </form>

      <div className="calc-result" aria-live="polite">
        {ok ? (
          <>
            <p className="eyebrow">Running cost</p>
            <p className="calc-big"><strong className="tabular">{money(hour * h * d * MONTH_WEEKS)}</strong> <span>a month</span></p>
            <table className="specs">
              <tbody>
                {rows.map(([label, v]) => (
                  <tr key={label}><th scope="row">{label}</th><td className="tabular">{money(v)}</td></tr>
                ))}
              </tbody>
            </table>
            <p className="caption" style={{ marginTop: 'var(--space-2)' }}>
              {w} W for {h} {h === 1 ? 'hour' : 'hours'} a day, {d} {d === 1 ? 'day' : 'days'} a week, at {p}p per kWh.
            </p>
          </>
        ) : (
          <p className="muted">Pick a dehumidifier or enter its power in watts, with hours from 0 to 24 and days from 0 to 7.</p>
        )}
      </div>
    </div>
  );
}
