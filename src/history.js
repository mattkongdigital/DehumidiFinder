// src/history.js
// Price history on the catalogue-state branch: the lowest in-stock price per
// model per day, and what the site derives from it (the chart's points and
// the "lowest since" flag). See "Price history" in CLAUDE.md.
//
// history.json: { version: 1, models: { <slug>: { "YYYY-MM-DD": price } } }
// One price per model per UK calendar day. A second run on the same day
// keeps the lower of the two, so re-running a refresh never records a day
// twice. A day with nothing in stock records nothing.

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

// Days of history shipped to the site per model (the state branch keeps all).
const SHIP_DAYS = 365;
// The "lowest since" flag looks back this far, and needs this many recorded
// days first, so a new model's first fortnight never reads as a deal.
const FLAG_WINDOW_DAYS = 90;
const FLAG_MIN_DAYS = 30;

// Today's date in the UK, as YYYY-MM-DD.
export const ukDay = (d = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' }).format(d);

const addDays = (day, n) => {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export function loadHistory(dir) {
  const file = join(dir, 'history.json');
  if (!existsSync(file)) return { version: 1, models: {} };
  const h = JSON.parse(readFileSync(file, 'utf8'));
  if (h.version !== 1 || typeof h.models !== 'object') throw new Error(`${file}: unknown format`);
  return h;
}

export function saveHistory(dir, history) {
  mkdirSync(dir, { recursive: true });
  // Sorted keys keep the state branch's diffs to the day's new lines.
  const models = {};
  for (const slug of Object.keys(history.models).sort()) {
    const days = history.models[slug];
    models[slug] = Object.fromEntries(Object.keys(days).sort().map((d) => [d, days[d]]));
  }
  writeFileSync(join(dir, 'history.json'), JSON.stringify({ version: 1, models }, null, 2) + '\n');
}

// Records today's best price for every model that has one. Returns how many
// models it recorded.
export function recordDay(history, models, day = ukDay()) {
  let n = 0;
  for (const m of models) {
    if (!m.best) continue;
    const days = (history.models[m.slug] ||= {});
    const p = Math.round(m.best.price * 100) / 100;
    days[day] = day in days ? Math.min(days[day], p) : p;
    n++;
  }
  return n;
}

// What a product page needs: the recent points, oldest first, and the flag.
// `lowestSince` is set when today's best is the lowest recorded price over
// the window, the window holds at least FLAG_MIN_DAYS recorded days, and the
// price has not been flat (something in the window was dearer).
export function summarise(history, slug, day = ukDay()) {
  const days = history.models[slug];
  if (!days) return null;
  const from = addDays(day, -SHIP_DAYS);
  const points = Object.keys(days).sort().filter((d) => d > from && d <= day).map((d) => ({ d, p: days[d] }));
  if (!points.length) return null;

  const today = points.at(-1).d === day ? points.at(-1) : null;
  const windowStart = addDays(day, -FLAG_WINDOW_DAYS);
  const inWindow = points.filter((x) => x.d > windowStart);
  const low = Math.min(...inWindow.map((x) => x.p));
  const high = Math.max(...inWindow.map((x) => x.p));
  const lowestSince = today && inWindow.length >= FLAG_MIN_DAYS && today.p <= low && high > today.p
    ? inWindow[0].d
    : null;

  return { points, low, high, lowestSince };
}
