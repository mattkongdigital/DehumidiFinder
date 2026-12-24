// lib/size-finder.js — the size finder's rule of thumb. Pure, so the client
// component and the page's "how we work it out" table read the same numbers.
//
// Capacities are litres a day at 30°C and 80% RH, the usual compressor
// rating, and follow the "What size dehumidifier do I need?" guide: a flat or
// one or two bedroom home with some condensation 10 to 12 L, three or four
// bedrooms or daily washing 12 to 20 L, a large home or serious damp 20 L or
// more. Change the guide and this table together.

import { maxLitres } from './format';

// The space, smallest first. `tier` indexes SIZE_TABLE's rows.
export const SPACES = [
  { key: 'cupboard', label: 'A wardrobe, cupboard or small enclosed space', mini: true },
  { key: 'room', label: 'One room' },
  { key: 'home', label: 'A whole flat or house' },
];

// One room: by floor area.
export const ROOM_SIZES = [
  { key: 's', label: 'Up to 15 m²', hint: 'a single bedroom or small kitchen', tier: 0 },
  { key: 'm', label: '15 to 30 m²', hint: 'a double bedroom or living room', tier: 1 },
  { key: 'l', label: 'Over 30 m²', hint: 'an open-plan room or a cellar', tier: 2 },
];

// A whole home: by bedrooms.
export const HOME_SIZES = [
  { key: '1', label: 'Studio or 1 bedroom', tier: 1 },
  { key: '2', label: '2 bedrooms', tier: 1 },
  { key: '3', label: '3 bedrooms', tier: 2 },
  { key: '4', label: '4 bedrooms', tier: 2 },
  { key: '5', label: '5 or more bedrooms', tier: 3 },
];

export const DAMP_LEVELS = [
  { key: 'low', label: 'A little damp', hint: 'a musty smell, or condensation on cold mornings' },
  { key: 'mid', label: 'Damp', hint: 'condensation most days, or damp patches on walls' },
  { key: 'high', label: 'Very damp', hint: 'black mould, wet walls or streaming windows' },
];

// [min, max] litres a day at 30°C and 80% RH, by size tier and damp level.
// max null means "or more".
export const SIZE_TABLE = [
  /* small room */ { low: [10, 12], mid: [10, 12], high: [12, 16] },
  /* room, 1–2 bed */ { low: [10, 12], mid: [12, 16], high: [16, 20] },
  /* big room, 3–4 bed */ { low: [12, 16], mid: [16, 20], high: [20, 25] },
  /* 5+ bed */ { low: [16, 20], mid: [20, 25], high: [25, null] },
];

export const TIER_NAMES = [
  'A room up to 15 m²',
  'A room of 15 to 30 m², or a home with 1 or 2 bedrooms',
  'A room over 30 m², or a home with 3 or 4 bedrooms',
  'A home with 5 or more bedrooms',
];

// Desiccant models are rated at 20°C and 60% RH, where the same machine takes
// out far less, so their figures run at roughly 60% of a compressor's for the
// same job. Used only to pick desiccant models, and said so on the page.
export const DESICCANT_FACTOR = 0.6;

const DAMP_ORDER = ['low', 'mid', 'high'];

// Answers in, recommendation out (or null while a question is unanswered).
// { space, size, damp, laundry, cold }
export function recommend({ space, size, damp, laundry, cold }) {
  if (space === 'cupboard') return { kind: 'mini' };
  const sizes = space === 'room' ? ROOM_SIZES : space === 'home' ? HOME_SIZES : null;
  const s = sizes?.find((x) => x.key === size);
  if (!s || !DAMP_ORDER.includes(damp)) return null;
  // Drying washing indoors puts as much water in the air as a damper home,
  // so it moves the answer up one damp level.
  const level = laundry ? DAMP_ORDER[Math.min(DAMP_ORDER.indexOf(damp) + 1, 2)] : damp;
  const [min, max] = SIZE_TABLE[s.tier][level];
  const type = cold ? 'desiccant' : 'compressor';
  const range = type === 'desiccant'
    ? [Math.round(min * DESICCANT_FACTOR), max == null ? null : Math.round(max * DESICCANT_FACTOR)]
    : [min, max];
  return { kind: 'room', type, min, max, range, laundry: Boolean(laundry), damp: level };
}

// "10 to 12 litres a day", "25 litres a day or more"
export function rangeText([min, max]) {
  if (max == null) return `${min} litres a day or more`;
  if (min === max) return `${min} litres a day`;
  return `${min} to ${max} litres a day`;
}

// How a model fits a recommendation: 'yes', 'no' or 'unknown' (its type or
// capacity isn't checked yet). A model a size up still fits: a bigger model
// gets there sooner and then idles, which the guide recommends between sizes.
export function fits(model, rec) {
  const s = model.specs;
  if (rec.kind === 'mini') {
    if (!s?.type) return 'unknown';
    return s.type === 'mini' || s.type === 'disposable' ? 'yes' : 'no';
  }
  if (!s?.type) return 'unknown';
  if (s.type !== rec.type) return 'no';
  const l = maxLitres(s);
  if (l == null) return 'unknown';
  const [min, max] = rec.range;
  const top = max == null ? Infinity : max + Math.max(2, Math.round(max * 0.25));
  return l >= min && l <= top ? 'yes' : 'no';
}
