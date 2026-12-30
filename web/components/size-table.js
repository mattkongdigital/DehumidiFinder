import Link from 'next/link';
import { getHubs } from '../lib/catalogue';
import { UNIT_RATE } from '../lib/config';
import { hubPath } from '../lib/urls';
import { penceAnHour, money, plural } from '../lib/format';

// The table on a size hub: the typical (median) figures of its models, one row
// for each kind of machine in the band, then the sizes either side for
// comparison. Drawn from the specs we hold, so it follows the catalogue.

// One model isn't a typical anything.
const MIN_ROW = 2;

const median = (xs) => {
  const v = xs.filter((x) => x != null).sort((a, b) => a - b);
  if (!v.length) return null;
  const mid = v.length >> 1;
  return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
};

const KINDS = [
  { key: 'compressor', name: 'compressor', test: (s) => s.type === 'compressor' && !s.commercial },
  { key: 'desiccant', name: 'desiccant', test: (s) => s.type === 'desiccant' && !s.commercial },
  { key: 'commercial', name: 'commercial', test: (s) => s.commercial === true },
];

const sizeName = (h) => h.short.replace(/ dehumidifiers$/, '');
const cell = (n, unit, digits = 0) => (n == null ? '—' : `${Number(n.toFixed(digits))}\u00a0${unit}`);

function toRow(h, kind, href) {
  const list = h.models.map((m) => m.specs).filter((s) => s && kind.test(s));
  if (list.length < MIN_ROW) return null;
  return {
    key: `${h.slug}-${kind.key}`,
    label: `${sizeName(h)}, ${kind.name}`,
    href,
    count: list.length,
    power: median(list.map((s) => s.powerWatts)),
    noise: median(list.map((s) => s.noiseDb)),
    tank: median(list.map((s) => s.tankLitres)),
    weight: median(list.map((s) => s.weightKg)),
  };
}

export function SizeTable({ hub }) {
  const hubs = getHubs();
  const sizes = hubs.filter((h) => h.kind === 'size');
  const at = sizes.findIndex((h) => h.slug === hub.slug);
  const live = new Set(hubs.map((h) => h.slug));
  const own = KINDS.map((k) => toRow(hub, k, k.key === 'commercial' && live.has('commercial') ? hubPath('commercial') : null));
  // The neighbours' ordinary home models: like for like.
  const near = [sizes[at - 1], sizes[at + 1]].filter(Boolean).map((h) => toRow(h, KINDS[0], h.path));
  const rows = [...own, ...near].filter(Boolean);
  if (!rows.length) return null;
  return (
    <figure className="guide-table size-compare">
      <table className="specs">
        <thead>
          <tr>
            <th scope="col">Litres a day and type</th>
            <th scope="col" className="num">Power</th>
            <th scope="col" className="num">An hour</th>
            <th scope="col" className="num">Noise</th>
            <th scope="col" className="num col-models">Tank holds</th>
            <th scope="col" className="num col-models">Weight</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key}>
              <th scope="row">{r.href ? <Link href={r.href}>{r.label}</Link> : r.label}</th>
              <td className="tabular num">{cell(r.power, 'W')}</td>
              <td className="tabular num">{r.power == null ? '—' : money(penceAnHour(r.power, UNIT_RATE.pence))}</td>
              <td className="tabular num">{cell(r.noise, 'dB')}</td>
              <td className="tabular num col-models">{cell(r.tank, 'L', 1)}</td>
              <td className="tabular num col-models">{cell(r.weight, 'kg', 1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <figcaption className="caption">
        The middle figure for the {plural(rows.reduce((n, r) => n + r.count, 0), 'model')} we list in these rows, from those whose specs give one. Power is the highest setting, noise the quietest, and an hour is costed at {UNIT_RATE.pence}p per kWh.
      </figcaption>
    </figure>
  );
}
