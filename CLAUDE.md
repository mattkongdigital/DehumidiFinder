# DehumidiFinder — working notes

An independent UK price comparison and buyer's guide for dehumidifiers, at
dehumidifinder.co.uk. It reuses Filmproof's stack: a static Next.js site on
GitHub Pages, rebuilt daily from retailer data, with no server or database.
The brief and plan are the "DehumidiFinder — Tech Stack & Build Brief" and
"DehumidiFinder — Project Plan" docs; the brand is the DehumidiFinder design
system (Route A).

Two halves share one repo:

- **The data.** `build-site-data.js` at the root pulls live retailer data
  through the adapters in `src/adapters/`, keeps the dehumidifiers, matches
  them to a curated model list, joins hand-written specs, and writes
  `web/data/site.json`. Everything the site renders is derived from that file.
  It is generated, not committed: run `node build-site-data.js` before
  `next build`, or the build has nothing to import.
- **The site.** `web/` is a Next.js 14 app built with `output: 'export'` and
  `trailingSlash: true`, deployed to GitHub Pages by
  `.github/workflows/refresh.yml`.

## Stack

| Layer | Choice |
| --- | --- |
| Domain | dehumidifinder.co.uk on Dynadot, GitHub Pages A/AAAA records on the root, `www` CNAME to `mattkongdigital.github.io` |
| Hosting | GitHub Pages, custom domain, served from the root (no base path) |
| Build and refresh | `.github/workflows/refresh.yml`, started daily by a Claude scheduled task; pushes to `main` also rebuild |
| Site | Next.js 14, static export, React 18 |
| Data store | JSON files in the repo; state and price history on the `catalogue-state` branch |
| Launch data | Shopify `/products.json` adapter, one or two small UK stores |
| Later data | Awin product feed adapter, Amazon links |
| Matching | Hand-curated `data/models.json`, keyed on EAN then model number |
| Specs | Hand-curated `data/specs.json` |
| Analytics | Google Tag Manager (`GTM-PCBPGJDL`) with Consent Mode v2 and a cookie banner; GA4 is a tag inside the container |
| Content | Markdown guides via gray-matter and marked |

The root has no dependencies: the pipeline is plain Node 20 ESM. `web/` has
its own `package.json`.

## Commands

```bash
node build-site-data.js            # pull live prices, write web/data/*.json
DF_OFFLINE=1 node build-site-data.js   # no network: sample sources only
cd web && npm install && npm run build # static site in web/out
```

Locally, `npx serve web/out` (or any static server) shows the export as Pages
will. The workflow writes `CNAME` and `.nojekyll` into `web/out` after the
build; Jekyll would otherwise drop Next's `_next/` folder.

Environment variables the pipeline reads:

| Variable | Effect |
| --- | --- |
| `DF_OFFLINE=1` | No network; sample-backed sources only, state left alone |
| `DF_MIN_MODELS` | Floor on models with offers below which the build fails (default 0 until there is a model list; raise it as the catalogue grows) |
| `DF_ALLOW_EMPTY_SHOPS` | Comma-separated retailer names allowed to contribute nothing, for a shop on its way out of `SOURCES` |
| `DF_STATE_DIR` | Where the state branch is checked out (default `./state`) |
| `NEXT_PUBLIC_GTM_ID` | Overrides `GTM_ID` in `web/lib/config.js` at build time (empty turns GTM off) |
| `NEXT_PUBLIC_GA_ID` | Overrides `GA_ID` in `web/lib/config.js` at build time |
| `NEXT_PUBLIC_SITE_URL` | Overrides the canonical origin (default `https://dehumidifinder.co.uk`) |

## Deploy

The workflow has no `schedule:`. GitHub ran Filmproof's daily cron 6 to 10
hours late and sometimes skipped it, so the daily refresh is a Claude Code
scheduled task on the owner's plan that starts the workflow through
`workflow_dispatch` (build step 7 sets it up). If the session it wakes is ever
archived, the task needs setting up again from a new one, or the site stops
refreshing.

The workflow's jobs, in order:

1. **build**: extract the `catalogue-state` branch into `./state`, run
   `node build-site-data.js`, upload `./state` as an artifact, `npm install`
   and `npm run build` in `web/`, write `web/out/CNAME`
   (`dehumidifinder.co.uk`) and `web/out/.nojekyll`, upload the Pages artifact.
2. **deploy**: `actions/deploy-pages`.
3. **save-state**: commit `./state` to `catalogue-state`, only after the deploy
   succeeded.

Pages must be set to Settings → Pages → Source → **GitHub Actions**, with the
custom domain `dehumidifinder.co.uk` and Enforce HTTPS on once the certificate
issues.

Secrets: none at launch. `AWIN_FEED_URL` (it contains the API key) and any
Amazon credentials go in GitHub Actions secrets, never in the repo.

## Data pipeline

Every source is reshaped into one offer format, matched to the curated model
list, joined to hand-written specs, and written to `site.json` at build time.

1. **Sources** (`sources.config.js`): one entry per store with its `kind` and
   `baseUrl`, plus an optional `sample` fixture for offline builds.
   - Launch: one or two small UK Shopify stores, via `src/adapters/shopify.js`.
     Ask each store's permission first, and skip any whose terms ban it (Pro
     Breeze requires its Awin feed).
   - `src/adapters/woocommerce.js` reshapes a WooCommerce Store API pull into
     Shopify's product shape, so a WooCommerce shop needs only a config entry
     (with its dehumidifier `category`).
   - Later: `src/adapters/awin.js` reads an Awin Create-a-Feed CSV and outputs
     the same offer shape; Amazon links via Associates.
2. **Offer shape** (`productsToOffers()` in `src/adapters/shopify.js`):
   `retailer`, `retailerSku`, `title`, `listing`, `vendor`, `barcode`, `price`,
   `inStock`, `url`, `productType`, `tags`, `image`. Every adapter outputs
   exactly this, so nothing downstream knows where an offer came from.
3. **Filter** (`dehumidifierish()` in `build-site-data.js`): keep only
   dehumidifiers, using the product type, tags or title, and drop accessories
   (hoses, filters). Tighten it per shop as stores are added.
4. **Match** (`src/match.js`, `data/models.json`): one row per model with
   brand, model number, EAN and slug. An offer matches on EAN first (the
   Shopify variant `barcode`, trusted only when it is 13 digits), then a
   normalised model number. Unmatched offers go to `data/review.json`
   (gitignored) and never reach a page.
5. **Specs** (`data/specs.json`): per model, hand-entered from the maker's
   spec sheet: type (compressor or desiccant), litres per day at 30°C/80% RH
   and at 27°C/60%, tank litres, watts, dB, weight, room size, laundry mode,
   continuous drain, humidistat. Never filled from a shop's own attributes.
6. **Build**: `build-site-data.js` writes `web/data/site.json` (models, offers
   ranked by price, best in-stock price), `web/data/search-index.json` and
   `web/data/meta.json` (when prices were pulled).
7. **Price history**: each run appends the day's lowest price per model to
   `history.json` on the `catalogue-state` branch, used for price charts and a
   "good price" flag.

### Guards

Kept from Filmproof, where a partial outage at one shop once halved the
catalogue while every page still rendered:

- **Per shop:** a shop in `SOURCES` whose live pull yields no dehumidifiers
  fails the build by name, before anything deploys. A shop that has really
  stopped selling them goes in `DF_ALLOW_EMPTY_SHOPS` on its way out of
  `SOURCES`, never left in as an empty source.
- **Whole catalogue:** fewer than `DF_MIN_MODELS` models with offers fails the
  build. Raise the floor as the catalogue grows.
- A shop answering in another currency stops the build rather than mispricing
  (`country=GB` on Shopify pulls; the WooCommerce adapter checks `GBP`).

### State branch

`catalogue-state` is an orphan branch holding the only data that survives
from one build to the next: `history.json` (`{ version: 1, models: {} }` until
step 5 fills it). Only the refresh workflow writes it, and only after a
successful deploy, so a failed deploy never records a day twice. A
`GITHUB_TOKEN` push starts no workflow, so the commit cannot loop.

Why a branch: `actions/cache` can be evicted, artifacts expire after 90 days,
reading state back off the live site ties it to Pages being up, and committing
to `main` clutters history and collides with PRs. Locally there is usually no
`./state`, so a build seeds one; it is gitignored.

### Adding a shop

1. Check its terms allow it and ask its permission.
2. Check which platform answers: `/products.json` (Shopify) or
   `/wp-json/wc/store/v1/products` (WooCommerce). Anything else needs its own
   adapter; there is no scraping of shop pages.
3. Add it to `SOURCES`, build, and read its line in the log and
   `data/review.json`. Add models or spellings to `data/models.json` until its
   real dehumidifiers match.
4. Add its entry to the stores page data (build step 4).

## Front end

Filmproof's Next.js shell with new page types. Everything is pre-rendered;
the calculator and filters run in the browser.

| Page | URL | Content |
| --- | --- | --- |
| Home | `/` | Holding page now; later best prices, top picks, guide links |
| Model | `/dehumidifier/<slug>/` | Offers ranked by price, specs, price history, running cost, Product schema |
| Type | `/compressor-dehumidifiers/`, `/desiccant-dehumidifiers/` | Filterable list plus explainer copy |
| Use | `/dehumidifiers-for-<use>/` | Filtered by specs, with copy |
| Brand | `/brand/<brand>/` | That maker's models |
| Guide | `/guides/<slug>/` | Markdown buyer's guides |
| Calculator | `/running-cost-calculator/` | Watts × hours × unit rate, pre-filled per model |
| Stores | `/stores/` | Retailers and how prices are sourced |
| Legal | `/disclosure/`, `/privacy/`, `/terms/` | From Filmproof, edited |

Rules carried over from Filmproof:

- **Pages only where data exists.** A type, use or brand page is built only
  when enough models match it, so there are no thin or empty pages.
  `output: 'export'` also fails a dynamic route that produces no paths, so a
  route is added with the data that fills it.
- **Link only to pages that exist.** The nav and footer grow with the pages;
  `web/app/sitemap.js` lists every route, and model pages from `site.json`.
- **The search box hides itself** while `search-index.json` is empty.
- **Fonts are committed** under `web/app/fonts` (Inter Tight 700/800, Inter
  400/500/600, Latin subset from Fontsource, SIL OFL) and loaded with
  `next/font/local`. Loading from Google Fonts during the build failed a
  Filmproof deploy.
- **Analytics:** `web/components/analytics.js` sets Consent Mode v2 defaults
  (every storage type denied) before any Google script, then loads the GTM
  container `GTM_ID` from `web/lib/config.js`. `cookie-consent.js` shows the
  banner and grants `analytics_storage` on Accept. GA4 and any other tags are
  set up inside the container, and must respect consent; a third-party tag
  added there that ignores it would set cookies before consent. `GA_ID` loads
  GA4 directly with gtag.js instead; leave it empty while GA4 lives in GTM, or
  page views count twice. With both IDs empty, no script and no banner.
- **Unit rate:** the calculator's default electricity price lives in one
  config value, updated by hand when the Ofgem cap changes.

Files in `web/`:

- `app/layout.js`: fonts, metadata (title template `%s | DehumidiFinder`), nav,
  footer, analytics, consent banner.
- `app/page.js`: the holding page.
- `app/globals.css`: brand tokens as CSS variables (light and dark), then the
  shell's styles.
- `app/not-found.js`, `app/robots.js`, `app/sitemap.js`, `app/icon.svg`,
  `app/apple-icon.png`.
- `components/`: `site-nav.js`, `site-footer.js`, `search-box.js`,
  `breadcrumbs.js` (with BreadcrumbList JSON-LD), `analytics.js`,
  `cookie-consent.js`.
- `lib/data.js`: the only reader of `site.json`; `SITE_URL`, `gbp()`.
- `lib/config.js`: `GTM_ID`, `GA_ID`, `ANALYTICS_ON`.
- `public/brand/`: the Route A logo files (see its README).

## Brand

From the DehumidiFinder design system (2020 brand ID draft, Route A: the
stacked lowercase wordmark beside the dehumidifier icon).

- **Logo:** only ever `teal-700` (#0C8381) or white. Primary on light
  backgrounds, reversed on `teal-900`, `teal-700` and the dark theme. Never
  recoloured, stretched, split onto separate rows or re-set in a live font.
  Minimum 120px wide; below that, the app icon.
- **Colour:** `teal-700` #0C8381 (primary), `teal-600` #08A19F (fills, large
  type only), `aqua-400` #17C3C3 (decorative; ink text on it, never white),
  `teal-900` #064E4D (footer, hero bands), `amber-400` #F5A524 (best price and
  price drops only, never warnings or decoration). Links use `brand-ink`, not
  `teal-700`. In dark theme aqua becomes the brand and link colour.
- **Type:** Inter Tight 700 to 800 for display, headings and prices (tight
  tracking on large sizes); Inter 400 to 600 for body and UI; tabular figures
  for prices and specs; sentence case everywhere.
- **Name:** write DehumidiFinder in running text, one word, capital D and F.
  The lowercase two-line form is artwork only.
- **Graphic device:** the three-bar grille from the icon, as a divider, bullet
  or background pattern.

## House style: no dashes in copy

Kept from Filmproof. Reader-facing text uses commas, not em or en dashes
(`—`, `–`) or a spaced hyphen standing in for one. Where a dashed aside holds
a list, lead it in with a word so the commas still parse. If commas alone make
a sentence ambiguous, rewrite it. Not affected: code comments, an `A–Z` range,
the `—` placeholder in an empty spec cell, and names quoted as their owner
writes them.

## Build steps

One step per Claude Code session.

1. ~~**Scaffold:** copy the kept files, strip the film logic, and get a blank
   site deploying to dehumidifinder.co.uk.~~ Done.
2. **Data:** Shopify source for store one, the dehumidifier filter,
   `data/models.json` with 10 to 20 models, and `src/match.js` with its review
   file.
3. **Specs:** fill `data/specs.json` for those models from the makers' spec
   sheets.
4. **Pages:** model, type, brand and stores pages, plus the brand styling.
5. **Tools:** the filter browser, running-cost calculator and price-history
   append.
6. **Content:** the first three guides, the disclosure and privacy pages, and
   Amazon links.
7. **Refresh:** create the daily Claude scheduled task that starts the
   workflow.
8. **Apply:** take the live site to Awin programmes, then add the Awin adapter
   as each approves.

Open decisions: which one or two Shopify stores to launch with; how many
models (10 to 20 suggested); whether model pages price only in-stock offers or
list out-of-stock ones too; which Awin programmes to apply to first.

## What was left behind from Filmproof

Not copied, and not to be brought back without a reason: `build-catalogue.js`
(the film catalogue built from a shop), `src/normalise.js` film keys,
`equivalents.js`, ranges and expired-stock logic, `src/page-exp.js`, the Wex
and NikTrick adapters, `opportunities/`, `industry-news/`, the news build, and
the film components (`film-card`, `fold-axis`, `chip-overflow`). News,
Opportunities and Field Notes can come back later if they earn their place.
