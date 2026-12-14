// lib/format.js — how specs read on the page. An unknown value is shown as an
// em dash in a spec table cell (the one dash the house style allows) and left
// out of summaries, never guessed. Nothing here reads site.json, so client
// components can import it without bundling the catalogue.

import { TYPE_HUBS } from './urls';

export const gbp = (n) => '£' + Number(n).toFixed(2);

// The best published capacity, whatever its test conditions, or null.
export function maxLitres(specs) {
  const rated = (specs?.litresPerDay || []).map((r) => r.value).filter((v) => v != null);
  return rated.length ? Math.max(...rated) : null;
}

const num = (n) => (Number.isInteger(n) ? String(n) : String(Number(n.toFixed(1))));

export function typeName(specs) {
  return specs?.type && TYPE_HUBS[specs.type] ? TYPE_HUBS[specs.type].short : null;
}

// "20 L/day at 30°C, 80% RH", one line per published rating.
export function ratingLines(specs) {
  return (specs?.litresPerDay || [])
    .filter((r) => r.value != null)
    .map((r) => `${num(r.value)} L/day` + (r.tempC != null && r.rhPercent != null ? ` at ${r.tempC}°C, ${r.rhPercent}% RH` : ''));
}

const FEATURE_NAMES = {
  laundryMode: 'Laundry mode',
  humidistat: 'Humidistat',
  continuousDrain: 'Continuous drain',
  wifi: 'Wi-Fi app',
  airPurifier: 'Air purifier',
  // Trade units only (industrial: true in specs.json).
  pump: 'Condensate pump',
  volts110: '110 V version',
};

// The features the maker says it has.
export function featureList(specs) {
  const f = specs?.features || {};
  return Object.keys(FEATURE_NAMES).filter((k) => f[k] === true).map((k) => FEATURE_NAMES[k]);
}

// The ones the maker says it doesn't have, or whose spec list leaves them out.
export function missingFeatureList(specs) {
  const f = specs?.features || {};
  return Object.keys(FEATURE_NAMES).filter((k) => f[k] === false).map((k) => FEATURE_NAMES[k]);
}

// One line for a list row: type, capacity, tank, noise and the main features.
export function specSummary(specs) {
  const parts = [];
  const t = typeName(specs);
  if (t) parts.push(t);
  const l = maxLitres(specs);
  if (l != null) parts.push(`${num(l)} L/day`);
  if (specs?.tankLitres != null) parts.push(`${num(specs.tankLitres)} L tank`);
  if (specs?.noiseDb != null) parts.push(`${num(specs.noiseDb)} dB`);
  const feats = featureList(specs).filter((x) => x === 'Laundry mode' || x === 'Humidistat');
  parts.push(...feats.map((x) => x.toLowerCase()));
  return parts.join(' · ');
}

// The spec table: [label, value or null]. Null renders as an em dash.
export function specRows(specs) {
  const s = specs || {};
  const ratings = ratingLines(s);
  const room = [];
  if (s.roomSize?.maxM2 != null) room.push(`up to ${num(s.roomSize.maxM2)} m²`);
  if (s.roomSize?.bedrooms != null) room.push(`up to ${s.roomSize.bedrooms} bedrooms`);
  const feats = featureList(s);
  return [
    ['Type', typeName(s)],
    ['Extraction', ratings.length ? ratings.join('\n') : null],
    ['Water tank', s.tankLitres != null ? `${num(s.tankLitres)} L` : null],
    ['Noise', s.noiseDb != null ? `${num(s.noiseDb)} dB` : null],
    ['Power', s.powerWatts != null ? `${num(s.powerWatts)} W` : null],
    ['Room size', room.length ? room.join(', ') : null],
    ['Weight', s.weightKg != null ? `${num(s.weightKg)} kg` : null],
    ['Features', feats.length ? feats.join(', ') : null],
  ];
}

export function hasSpecs(specs) {
  return Boolean(specs?.source || specs?.retailerSource);
}

// "1 retailer" / "3 retailers"
export const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

// An offer's stock is true, false, or null where the source doesn't say
// (offers through Sovrn). Unconfirmed offers are shown with their price and
// link, labelled "Stock not confirmed".
export const available = (o) => o.inStock !== false;
export const stockNote = (o) => (o.inStock === true ? 'In stock' : o.inStock === false ? 'Out of stock' : 'Stock not confirmed');

// "12 models listed, 9 in stock" for a shop from getRetailers(), or
// "stock not confirmed" for a shop whose stock we're never told.
export function shopLine(s) {
  const listed = `${plural(s.models, 'model')} listed`;
  if (s.inStock > 0 || !s.unconfirmed) return `${listed}, ${s.inStock} in stock`;
  return `${listed}, stock not confirmed`;
}

// "3 December 2026"
// Pence an hour at a given wattage and unit rate (p/kWh).
export const penceAnHour = (watts, pence) => (watts / 1000) * pence;

// "4.2p" under a pound, "£1.23" from there.
export const money = (pence) => (pence < 100 ? `${Number(pence.toFixed(1))}p` : gbp(pence / 100));

// "4 September", or "4 September 2026" when asked, from YYYY-MM-DD.
export function dayDate(day, withYear = false) {
  return new Date(`${day}T12:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', ...(withYear ? { year: 'numeric' } : {}), timeZone: 'UTC',
  });
}

export function longDate(iso) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' });
}
