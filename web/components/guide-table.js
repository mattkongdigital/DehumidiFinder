import Link from 'next/link';
import { getModels } from '../lib/data';
import { isIndustrial } from '../lib/catalogue';
import { UNIT_RATE } from '../lib/config';
import { TYPE_HUBS } from '../lib/urls';
import { maxLitres, penceAnHour, money, plural } from '../lib/format';

// Tables a guide can place with {{table}}, drawn from the specs we hold, so
// they grow as specs are filled and never quote a figure we haven't checked.
// The guides are about homes, so trade units stay out of them.
const homeModels = () => getModels().filter((m) => !isIndustrial(m));

const range = (xs, unit) => {
  if (!xs.length) return '—';
  const lo = Math.min(...xs), hi = Math.max(...xs);
  const f = (n) => String(Number(n.toFixed(1)));
  // Non-breaking spaces keep each figure with its unit on a narrow screen.
  return lo === hi ? `${f(lo)}\u00a0${unit}` : `${f(lo)} to ${f(hi)}\u00a0${unit}`;
};

function TypesTable() {
  const models = homeModels().filter((m) => m.specs?.type);
  const rows = Object.keys(TYPE_HUBS)
    .map((t) => ({ t, list: models.filter((m) => m.specs.type === t) }))
    .filter((r) => r.list.length);
  if (!rows.length) return null;
  return (
    <figure className="guide-table">
      <table className="specs">
        <thead>
          <tr><th scope="col">Type</th><th scope="col" className="col-models">Models</th><th scope="col">Litres a day</th><th scope="col">Power</th><th scope="col">Quietest</th></tr>
        </thead>
        <tbody>
          {rows.map(({ t, list }) => (
            <tr key={t}>
              <th scope="row">{TYPE_HUBS[t].short}<span className="cell-sub">{plural(list.length, 'model')}</span></th>
              <td className="col-models">{list.length}</td>
              <td>{range(list.map((m) => maxLitres(m.specs)).filter((x) => x != null), 'L')}</td>
              <td>{range(list.map((m) => m.specs.powerWatts).filter((x) => x != null), 'W')}</td>
              <td>{range([Math.min(...list.map((m) => m.specs.noiseDb ?? Infinity))].filter(Number.isFinite), 'dB')}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption className="caption">
        The {plural(models.length, 'model')} we list whose specs we have, from the maker or, failing that, a retailer’s listing. Makers test litres a day at different temperatures and humidity, so compare within a type, not across types.
      </figcaption>
    </figure>
  );
}

function RunningCostsTable() {
  const list = homeModels()
    .filter((m) => m.specs?.powerWatts != null)
    .sort((a, b) => a.specs.powerWatts - b.specs.powerWatts || a.display.localeCompare(b.display));
  if (!list.length) return null;
  const hours = 8, days = 30;
  return (
    <figure className="guide-table">
      <table className="specs">
        <thead>
          <tr><th scope="col">Model</th><th scope="col" className="num">Power</th><th scope="col" className="num">An hour</th><th scope="col" className="num"><span className="wide-only">{hours} hours a day for {days} days</span><span className="phone-only">A month</span></th></tr>
        </thead>
        <tbody>
          {list.map((m) => {
            const p = penceAnHour(m.specs.powerWatts, UNIT_RATE.pence);
            return (
              <tr key={m.slug}>
                <th scope="row"><Link href={m.path}>{m.display}</Link></th>
                <td className="tabular num">{m.specs.powerWatts}{'\u00a0'}W</td>
                <td className="tabular num">{money(p)}</td>
                <td className="tabular num">{money(p * hours * days)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <figcaption className="caption">
        At {UNIT_RATE.pence}p per kWh, running flat out at the highest power setting published, so the most each should cost. A month is {hours} hours a day for {days} days. Models whose power we haven’t checked are left out.
      </figcaption>
    </figure>
  );
}

export function GuideTable({ kind }) {
  if (kind === 'types') return <TypesTable />;
  if (kind === 'running-costs') return <RunningCostsTable />;
  return null;
}
