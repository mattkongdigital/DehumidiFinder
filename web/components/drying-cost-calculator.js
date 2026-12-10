'use client';
import { useEffect, useState } from 'react';
import { money, gbp } from '../lib/format';
import { SPINS, DRYERS, HEATING, DEFAULTS, waterLitres, dryingCosts } from '../lib/drying-costs';

// The cost of drying one load of washing each way, cheapest first, and a
// year of it. A dehumidifier picked from the list fills in its maker's
// wattage, and ?model=<slug> picks one on arrival (product pages link here
// that way). Every figure stays editable.
const num = (v) => (v === '' || !Number.isFinite(+v) ? null : +v);
const kwhText = (k) => `${Number(k.toFixed(k < 1 ? 2 : 1))} kWh`;

export function DryingCostCalculator({ models, defaultElec, defaultGas }) {
  const [slug, setSlug] = useState('');
  const [watts, setWatts] = useState(String(DEFAULTS.watts));
  const [hours, setHours] = useState(String(DEFAULTS.hours));
  const [kg, setKg] = useState(String(DEFAULTS.kg));
  const [rpm, setRpm] = useState(DEFAULTS.rpm);
  const [loads, setLoads] = useState(String(DEFAULTS.loads));
  const [heating, setHeating] = useState(DEFAULTS.heating);
  const [elec, setElec] = useState(String(defaultElec));
  const [gas, setGas] = useState(String(defaultGas));

  const pick = (s) => {
    setSlug(s);
    const m = models.find((x) => x.slug === s);
    if (m) setWatts(String(m.watts));
  };

  useEffect(() => {
    const s = new URLSearchParams(window.location.search).get('model');
    if (s && models.some((m) => m.slug === s)) pick(s);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const w = num(watts), h = num(hours), k = num(kg), n = num(loads), e = num(elec), g = num(gas);
  const ok = [w, h, k, n, e, g].every((v) => v != null && v >= 0) && h <= 24 && k > 0 && k <= 15 && n <= 21;
  const heat = HEATING.find((x) => x.key === heating);
  const rows = ok
    ? dryingCosts({ kg: k, rpm, watts: w, hours: h, heating, elec: e, gas: g }).sort((a, b) => a.pence - b.pence)
    : [];
  const top = rows.length ? Math.max(...rows.map((r) => r.pence)) : 0;
  const dehum = rows.find((r) => r.key === 'dehumidifier');
  const vented = rows.find((r) => r.key === 'vented');
  const heatPump = rows.find((r) => r.key === 'heat-pump');
  const year = (p) => (p * n * 52) / 100;
  const picked = models.find((m) => m.slug === slug);
  const laundry = models.filter((m) => m.laundry);
  const others = models.filter((m) => !m.laundry);

  const note = (r) => {
    if (r.key === 'dehumidifier') return `${w} W for ${h} ${h === 1 ? 'hour' : 'hours'}`;
    if (r.key === 'radiators') return `${heat.label}, ${kwhText(r.kwh)} of ${r.fuel}`;
    return `${kwhText(r.kwh)}, ${DRYERS.find((d) => d.key === r.key).note}`;
  };

  return (
    <div className="calc">
      <form className="calc-form" onSubmit={(ev) => ev.preventDefault()}>
        <fieldset className="calc-group">
          <legend>Your washing</legend>
          <label className="field">
            <span>Load size, dry weight (kg)</span>
            <input type="number" inputMode="decimal" min="1" max="15" step="any" value={kg} onChange={(ev) => setKg(ev.target.value)} />
          </label>
          <label className="field">
            <span>Washing machine spin speed</span>
            <select value={rpm} onChange={(ev) => setRpm(+ev.target.value)}>
              {SPINS.map((s) => <option key={s.rpm} value={s.rpm}>{s.rpm} rpm</option>)}
            </select>
          </label>
          <label className="field">
            <span>Loads a week</span>
            <input type="number" inputMode="numeric" min="0" max="21" step="1" value={loads} onChange={(ev) => setLoads(ev.target.value)} />
          </label>
          {k != null && k > 0 && k <= 15 && (
            <p className="small muted">About <strong className="tabular">{Number(waterLitres(k, rpm).toFixed(1))} litres</strong> of water to dry out of each load.</p>
          )}
        </fieldset>

        <fieldset className="calc-group">
          <legend>Your dehumidifier</legend>
          <label className="field">
            <span>Dehumidifier</span>
            <select value={slug} onChange={(ev) => pick(ev.target.value)}>
              <option value="">Typical model, or my own wattage</option>
              {laundry.length > 0 && (
                <optgroup label="With a laundry mode">
                  {laundry.map((m) => <option key={m.slug} value={m.slug}>{m.display} ({m.watts} W)</option>)}
                </optgroup>
              )}
              {others.length > 0 && (
                <optgroup label="Other models">
                  {others.map((m) => <option key={m.slug} value={m.slug}>{m.display} ({m.watts} W)</option>)}
                </optgroup>
              )}
            </select>
          </label>
          <label className="field">
            <span>Power (watts)</span>
            <input type="number" inputMode="decimal" min="0" step="any" value={watts}
              onChange={(ev) => { setWatts(ev.target.value); setSlug(''); }} />
          </label>
          <label className="field">
            <span>Hours to dry a load</span>
            <input type="number" inputMode="decimal" min="0" max="24" step="any" value={hours} onChange={(ev) => setHours(ev.target.value)} />
          </label>
          <p className="small muted">A laundry mode usually dries a load in 4 to 8 hours in a closed room.{picked?.desiccant ? ' This is a desiccant model, which draws more power but warms the room as it works.' : ''}</p>
        </fieldset>

        <fieldset className="calc-group">
          <legend>Your energy</legend>
          <label className="field">
            <span>How your home is heated</span>
            <select value={heating} onChange={(ev) => setHeating(ev.target.value)}>
              {HEATING.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Electricity price (pence per kWh)</span>
            <input type="number" inputMode="decimal" min="0" step="any" value={elec} onChange={(ev) => setElec(ev.target.value)} />
          </label>
          {heat.fuel === 'gas' && (
            <label className="field">
              <span>Gas price (pence per kWh)</span>
              <input type="number" inputMode="decimal" min="0" step="any" value={gas} onChange={(ev) => setGas(ev.target.value)} />
            </label>
          )}
        </fieldset>
      </form>

      <div className="calc-result drying-result" aria-live="polite">
        {ok ? (
          <>
            <p className="eyebrow">Cost to dry one load</p>
            <p className="calc-big"><strong className="tabular">{money(dehum.pence)}</strong> <span>with a dehumidifier</span></p>
            <p>
              {vented.pence <= dehum.pence ? (
                <>At these settings a tumble dryer costs less than your dehumidifier.</>
              ) : heatPump.pence > dehum.pence ? (
                <>At {n} {n === 1 ? 'load' : 'loads'} a week, that saves <strong className="tabular">{gbp(year(vented.pence - dehum.pence))}</strong> a year over a vented tumble dryer, and <strong className="tabular">{gbp(year(heatPump.pence - dehum.pence))}</strong> over a heat pump one.</>
              ) : (
                <>At {n} {n === 1 ? 'load' : 'loads'} a week, that saves <strong className="tabular">{gbp(year(vented.pence - dehum.pence))}</strong> a year over a vented tumble dryer. A heat pump dryer costs less again, at <strong className="tabular">{money(heatPump.pence)}</strong> a load.</>
              )}
            </p>
            <ol className="drying-rows">
              {rows.map((r) => (
                <li key={r.key} className={r.key === 'dehumidifier' ? 'is-own' : undefined}>
                  <div className="drying-row-head">
                    <strong>{r.label}</strong>
                    <span className="tabular">{money(r.pence)} <span className="muted">a load</span></span>
                  </div>
                  <div className="drying-bar" aria-hidden="true"><span style={{ width: `${top ? Math.max(2, (r.pence / top) * 100) : 0}%` }} /></div>
                  <div className="drying-row-foot muted">
                    <span>{note(r)}</span>
                    <span className="tabular">{gbp(year(r.pence))} a year</span>
                  </div>
                </li>
              ))}
            </ol>
            <p className="caption" style={{ marginTop: 'var(--space-3)' }}>
              {k} kg at {rpm} rpm, {n} {n === 1 ? 'load' : 'loads'} a week, electricity at {e}p{heat.fuel === 'gas' ? ` and gas at ${g}p` : ''} per kWh. A year is 52 weeks.
            </p>
          </>
        ) : (
          <p className="muted">Enter a load from 1 to 15 kg, up to 21 loads a week, hours from 0 to 24, and prices of 0 or more.</p>
        )}
      </div>
    </div>
  );
}
