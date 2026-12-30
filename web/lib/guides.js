// lib/guides.js: the Markdown guides in content/guides/, and the set of
// published paths that guides (and the sitemap) may link to. Server only: it
// reads the file system at build time.
//
// A guide's front matter: title, description, updated (YYYY-MM-DD), order,
// hubs (the hub slugs it supports, most relevant first) and an optional
// table ("types" or "running-costs"), placed where the body has {{table}}.
// {{unitRate}}, {{unitRatePeriod}}, {{cost:W:H}} and {{kwh:K}} fill in from
// UNIT_RATE, so worked examples follow the price cap. A link to an
// internal page that isn't published becomes plain text, so a guide can name
// a hub before it has enough models without ever linking to a 404.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import matter from 'gray-matter';
import { marked } from 'marked';
import { getModels } from './data';
import { getHubs, getPublishedBrands } from './catalogue';
import { UNIT_RATE } from './config';
import { dayDate, penceAnHour, money } from './format';
import {
  HUBS_PATH, BRANDS_PATH, STORES_PATH, CALCULATOR_PATH, SIZE_FINDER_PATH, DRYING_COST_PATH, GUIDES_PATH,
  PRIVACY_PATH, DISCLOSURE_PATH, TERMS_PATH, ABOUT_PATH, guidePath,
} from './urls';

const DIR = join(process.cwd(), 'content', 'guides');
const SIZES_DIR = join(process.cwd(), 'content', 'sizes');

let cache = null;
function readAll() {
  if (cache) return cache;
  cache = readdirSync(DIR)
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const slug = f.replace(/\.md$/, '');
      const { data, content } = matter(readFileSync(join(DIR, f), 'utf8'));
      return {
        slug,
        path: guidePath(slug),
        title: data.title,
        description: data.description,
        updated: data.updated instanceof Date ? data.updated.toISOString().slice(0, 10) : String(data.updated),
        order: data.order ?? 99,
        hubs: data.hubs || [],
        table: data.table || null,
        body: content,
      };
    })
    .sort((a, b) => a.order - b.order);
  return cache;
}

// Guides are published with the catalogue, like every page but the legal
// ones, so the site stays on its holding page until there are prices.
export function getGuides() {
  return getModels().length ? readAll() : [];
}

export function getGuide(slug) {
  return getGuides().find((g) => g.slug === slug) || null;
}

export function guidesForHub(hubSlug) {
  return getGuides().filter((g) => g.hubs.includes(hubSlug));
}

// The longer advice under a size hub's list, from content/sizes/{hub}.md:
// plain Markdown with the guides' placeholders, rendered the same way (so a
// link to an unpublished page becomes text). Null for a hub without a file.
export function sizeAdvice(hubSlug) {
  const file = join(SIZES_DIR, `${hubSlug}.md`);
  return existsSync(file) ? renderGuide({ body: readFileSync(file, 'utf8') }) : null;
}

// Every page the export publishes, apart from /go/ and the placeholders.
export function publishedPaths() {
  const paths = ['/', ABOUT_PATH, PRIVACY_PATH, DISCLOSURE_PATH, TERMS_PATH];
  const models = getModels();
  if (!models.length) return paths;
  paths.push(HUBS_PATH, STORES_PATH, SIZE_FINDER_PATH, CALCULATOR_PATH, DRYING_COST_PATH, GUIDES_PATH);
  paths.push(...getHubs().map((h) => h.path));
  const brands = getPublishedBrands();
  if (brands.length) paths.push(BRANDS_PATH, ...brands.map((b) => b.path));
  paths.push(...readAll().map((g) => g.path));
  paths.push(...models.map((m) => m.path));
  return paths;
}

const escape = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// The guide's body as HTML, split around the {{table}} marker.
export function renderGuide(guide) {
  const period = `${dayDate(UNIT_RATE.from)} to ${dayDate(UNIT_RATE.to, true)}`;
  const md = guide.body
    .replaceAll('{{unitRate}}', `${UNIT_RATE.pence}p`)
    .replaceAll('{{unitRatePeriod}}', escape(period))
    // {{cost:W:H}}: W watts for H hours at the unit rate. {{kwh:K}}: K kWh.
    .replace(/\{\{cost:([\d.]+):([\d.]+)\}\}/g, (_, w, h) => money(penceAnHour(+w, UNIT_RATE.pence) * +h))
    .replace(/\{\{kwh:([\d.]+)\}\}/g, (_, k) => money(+k * UNIT_RATE.pence));
  let html = marked.parse(md);
  const live = new Set(publishedPaths());
  html = html.replace(/<a href="(\/[^"]*)">([\s\S]*?)<\/a>/g, (all, href, text) => {
    const path = href.split(/[?#]/)[0];
    return live.has(path) ? all : text;
  });
  // Give each section heading an id, for the contents list.
  const toc = [];
  const used = new Set();
  html = html.replace(/<h2>([\s\S]*?)<\/h2>/g, (all, inner) => {
    const text = inner.replace(/<[^>]+>/g, '').replace(/&#39;|&rsquo;/g, '’').replace(/&amp;/g, '&').trim();
    let id = text.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';
    while (used.has(id)) id += '-2';
    used.add(id);
    toc.push({ id, text });
    return `<h2 id="${id}">${inner}</h2>`;
  });
  const [before, after = ''] = html.split(/<p>\{\{table\}\}<\/p>\n?/);
  return { before, after, toc };
}
