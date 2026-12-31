# DehumidiFinder — working notes

An independent UK price comparison and buyer's guide for dehumidifiers, at
dehumidifinder.co.uk. It reuses Filmproof's stack: a static Next.js site on
GitHub Pages, rebuilt daily from retailer data, with no server or database.
The brief and plan are the "DehumidiFinder — Tech Stack & Build Brief" and
"DehumidiFinder — Project Plan" docs; the URL structure and page types come
from the "DehumidiFinder — Site Taxonomy & Structure" doc, which wins wherever
it and the brief disagree; the brand is the DehumidiFinder design system
(Route A).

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
| Launch data | Shopify `/products.json` adapter: Aircare Appliances, Atlantic Electrics, Stuart Westmoreland, Fyfe & McGrouther, and Pro Breeze (the maker's own shop) |
| Network data | Sovrn Commerce Price Comparisons API, by EAN: B&Q, Currys, John Lewis and other big shops (December 2026) |
| Later data | Awin product feed adapter, Amazon links |
| Matching | Hand-curated `data/models.json`, keyed on EAN then the model code in the title; never SKU |
| Specs | Hand-curated `data/specs.json` |
| Analytics | GA4 (`G-H8EMCDWJCJ`) via gtag.js and Google Tag Manager (`GTM-PCBPGJDL`), both behind Consent Mode v2 and a cookie banner |
| Content | Markdown guides via gray-matter and marked |

The root has no dependencies: the pipeline is plain Node 20 ESM. `web/` has
its own `package.json`.

## Commands

```bash
node build-site-data.js            # pull live prices from every shop, approved or not
DF_APPROVED_ONLY=1 node build-site-data.js   # approved shops only, as CI runs it
DF_OFFLINE=1 node build-site-data.js   # no network: sample sources only
cd web && npm install && npm run build # static site in web/out
```

Behind an HTTPS proxy (a Claude Code cloud session), Node's built-in fetch
ignores `HTTPS_PROXY` unless the run sets `NODE_USE_ENV_PROXY=1` (Node 22.21+).
The cloud environment ("dehumidifinder") allows every site, so no host needs
adding. That makes the Awin rule under "Specs" a written rule, not a network
block: never fetch Meaco, Duux, DLUX or Air Con Centre pages until the owner
has approached them.

Locally, `npx serve web/out` (or any static server) shows the export as Pages
will. The workflow writes `CNAME` and `.nojekyll` into `web/out` after the
build; Jekyll would otherwise drop Next's `_next/` folder.

Environment variables the pipeline reads:

| Variable | Effect |
| --- | --- |
| `DF_OFFLINE=1` | No network; sample-backed sources only, state left alone |
| `DF_APPROVED_ONLY` | `1` drops every source with `approved: false`. The workflow sets it, and any GitHub Actions run defaults to it; locally the default is every source |
| `DF_MIN_MODELS` | Floor on models with offers below which the build fails (default 0; the workflow sets 118, against 121 models on 17 December 2026, up from 115 against 120 earlier that day, 110 against 118, 100 against 113 and 90 against 106 on 16 December, 75 against 81 on 14 December and 45 against 65 at launch; raise it as the catalogue grows) |
| `DF_ALLOW_EMPTY_SHOPS` | Comma-separated retailer names allowed to contribute nothing, for a shop on its way out of `SOURCES` |
| `DF_STATE_DIR` | Where the state branch is checked out (default `./state`) |
| `SOVRN_SITE_KEY` | Sovrn's site key (`22e90613…`, public: it is in Sovrn's link script). Unset, the Sovrn source is skipped and the other shops still build, though in the workflow their 65 models now fall under the floor of 118, so the build fails. The workflow reads the repository variable of that name |
| `SOVRN_SECRET_KEY` | Sovrn's secret key, sent as `authorization: secret <key>`. The workflow reads the repository secret of that name. In a Claude Code cloud session leave it unset: the "dehumidifinder" environment holds it as a network secret for `comparisons.sovrn.com`, and the proxy replaces the placeholder the adapter sends |
| `NEXT_PUBLIC_GTM_ID` | Overrides `GTM_ID` in `web/lib/config.js` at build time (empty turns GTM off) |
| `NEXT_PUBLIC_GA_ID` | Overrides `GA_ID` in `web/lib/config.js` at build time |
| `NEXT_PUBLIC_SITE_URL` | Overrides the canonical origin (default `https://dehumidifinder.co.uk`) |
| `NEXT_PUBLIC_AMAZON_TAG` | Overrides `AMAZON_TAG` in `web/lib/config.js` (the Associates tracking ID; empty means no Amazon links). The workflow fills it from the repository variable `AMAZON_TAG` |
| `NEXT_PUBLIC_EBAY_CAMPAIGN` | Overrides `EBAY_CAMPAIGN` in `web/lib/config.js` (the eBay Partner Network campaign ID, `5339298187`; empty turns the eBay links off) |
| `NEXT_PUBLIC_SKIMLINKS_ID` | Overrides `SKIMLINKS_ID` in `web/lib/config.js` (the Skimlinks publisher ID, `314529X1803335`; its tag sits at the end of every page's `<body>` as `type="text/plain"`, so it never runs until the visitor accepts the cookie banner, which covers analytics and Skimlinks together; empty turns it off) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Overrides `CONTACT_EMAIL` in `web/lib/config.js` (the address the legal pages publish; empty turns it off) |
| `AWIN_PUBLISHER_ID` | The owner's Awin publisher ID. Set, every source with `awin: { mid }` in `sources.config.js` (Pro Breeze, merchant 19716) links through an Awin deep link to the same product page (`src/affiliate.js`); unset, its links go straight to the shop and earn nothing (or through Sovrn for a source with `sovrn: true`, which none has). The workflow reads the repository variable of that name. Set it only once that programme has approved the site. Once any offer links through Awin, `/privacy/` and `/disclosure/` describe it on their own (`usesAwin()` in `lib/catalogue.js`); move their `updated` dates to that day |

## Deploy

The workflow has no `schedule:`. GitHub ran Filmproof's daily cron 6 to 10
hours late and sometimes skipped it, so the daily refresh is a Claude Code
scheduled task on the owner's plan, "DehumidiFinder daily refresh", that
starts the workflow through `workflow_dispatch` at 06:33 UK time
(`CRON_TZ=Europe/London 33 6 * * *`). It fires into one long-lived cloud
session, also titled "DehumidiFinder daily refresh", which was created with
this repository attached; that attachment is what lets `gh api` dispatch the
workflow. The session dispatches `refresh.yml` on `main`, waits for the run,
reports each job's result (with the failing step and error if one fails),
and sends a push notification when something fails. It only reports: it
never re-runs, pushes or changes settings.

Two things learnt setting it up (December 2026):

- **A fresh session per firing does not work.** Sessions a scheduled task
  starts carry no repository, so the dispatch gets HTTP 403 ("GitHub access
  to this repository is not enabled for this session").
- **"Run now" is not a test.** A manual run of the task also starts a new
  session without the repository, whatever session the task targets. To test
  the real path, schedule a one-off run into the same session.

If that session is ever archived, the refresh stops: create a new session
with the repository attached and point the task at it. To change the time
or prompt, edit the task from a Claude Code session (or the scheduled tasks
list on claude.ai); a manual refresh is the workflow's "Run workflow" button.

The workflow's jobs, in order:

1. **build**: extract the `catalogue-state` branch into `./state`, run
   `node build-site-data.js` with `DF_APPROVED_ONLY=1` and `DF_MIN_MODELS=118`, upload `./state` as an artifact, `npm install`
   and `npm run build` in `web/`, write `web/out/CNAME`
   (`dehumidifinder.co.uk`) and `web/out/.nojekyll`, upload the Pages artifact.
2. **deploy**: `actions/deploy-pages`.
3. **save-state**: commit `./state` to `catalogue-state`, only after the deploy
   succeeded.

Pages must be set to Settings → Pages → Source → **GitHub Actions**, with the
custom domain `dehumidifinder.co.uk` and Enforce HTTPS on once the certificate
issues.

Secrets: `SOVRN_SECRET_KEY` (Settings → Secrets and variables → Actions →
Secrets), with `SOVRN_SITE_KEY` beside it under Variables. `AWIN_FEED_URL`
(it contains the API key) and any Amazon credentials go in GitHub Actions
secrets too, never in the repo.

## Data pipeline

Every source is filtered to dehumidifiers, enriched with barcodes, reshaped
into one offer format, matched to the curated model list, joined to
hand-written specs, and written to `site.json` at build time.

1. **Sources** (`sources.config.js`): one entry per store with its `kind`,
   `baseUrl`, `approved` flag and `keep(product)` filter, plus an optional
   `sample` fixture for offline builds. See "Stores" below.
   - `src/adapters/woocommerce.js` reshapes a WooCommerce Store API pull into
     Shopify's product shape, so a WooCommerce shop needs only a config entry
     (with its dehumidifier `category`).
   - `src/adapters/sovrn.js` is not one shop but many: it looks up every EAN
     in `models.json` on Sovrn Commerce's Price Comparisons API (UK market
     `gbp_en`) and keeps results from the merchants in its source's
     `merchants` allowlist, each offer under the merchant's own name. See
     "Sovrn" below.
   - Later: `src/adapters/awin.js` reads an Awin Create-a-Feed CSV and outputs
     the same offer shape; Amazon links via Associates.
2. **Bulk pull** (`fetchAllProducts()` in `src/adapters/shopify.js`): every
   page of `/products.json`, cached for three hours in `data/products/`
   (`src/product-cache.js`, gitignored) so a local rebuild reuses one pull.
3. **Filter** (`src/filter.js`): the shop's own `keep` rule, then the rules
   every shop shares. Accessories, spares, replacement filters, graded,
   returned, refurbished or ex-display units, 110V site units (a title
   naming 110V but not 230V), and anything with a "Discontinued" tag are
   dropped. It runs on raw products, while tags and
   product type are still there.
4. **Barcodes** (`src/barcodes.js`): the bulk pull has no barcodes, but
   `/products/<handle>.json` does. Each kept product's detail is fetched and
   its variant barcodes copied onto the bulk pull. They are cached per shop in
   `data/products/<shop>-barcodes.json` for 14 days, keyed by variant id. The
   detail has no stock flag, so price and stock always come from the bulk pull.
5. **Offer shape** (`productsToOffers()` in `src/adapters/shopify.js`):
   `retailer`, `retailerSku`, `title`, `listing`, `vendor`, `barcode`, `price`,
   `inStock`, `url`, `productType`, `tags`, `image`. Every adapter outputs
   exactly this, so nothing downstream knows where an offer came from. Two
   exceptions from a network: `inStock` may be `null` (not confirmed), and
   the offer adds `shopUrl` (the shop's home page, since `url` is the
   network's redirect) and `network` (`'sovrn'`).
6. **Match** (`src/match.js`, `data/models.json`): see "Matching" below.
   Unmatched offers go to `data/review.json` (gitignored) and never reach a
   page.
7. **Specs** (`data/specs.json`): per model slug, hand-entered from the maker's
   spec sheet, or the maker's own manual where the maker has no page (read on
   manualshive.com; manualslib.com and notice-facile.com sit behind a
   Cloudflare challenge). Where the maker's figure can't be read yet, an
   approved shop's own listing fills the gap (`retailerSource`, below). Fields (documented in the file's
   `fields` key): `type` (compressor, desiccant, mini, disposable, whole-house: the type
   hub keys), `litresPerDay` (a list of `{ value, tempC, rhPercent }`, one per
   published rating such as 30°C/80% and 27°C/60%), `tankLitres`, `noiseDb`,
   `powerWatts`, `roomSize` (`{ maxM2, bedrooms }`), `weightKg`, `features`
   (`laundryMode`, `humidistat`, `continuousDrain`, `wifi`, `airPurifier`) and
   `source` (the spec sheet URL), plus an optional `notes` caveat, and
   `commercial: true` on a unit its maker sells as commercial, industrial
   or for site use (the commercial hub). `null`
   means not yet checked; `false` means the maker says no, or its spec list
   covers that feature and does not have it. A rating with no published test
   conditions keeps `tempC` and `rhPercent` null (every Ebac, whose litres
   per day is the size its menu lists it under, EcoAir Summit S and Vesto).
   Noise is the quietest stated figure, power the highest setting.

   **Shop listings as a fallback** (decided December 2026, at the owner's
   request, because most live models had no maker figures): a field the
   maker source leaves null may be filled by hand from an approved shop's
   own listing (its `body_html` in the bulk pull, so no extra fetch). The
   model gets `retailerSource: { retailer, url, fields, also? }` naming the
   listing, the fields it filled and any second listing read with it. A
   shop figure never overwrites a maker figure. Rules: `type` only when the
   listing says compressor or desiccant, or names refrigerant gas or
   defrosting; a headline "up to N litres a day" keeps null conditions;
   features only `true` when the listing says so (a listing's silence is
   null, never false); where two shops disagree, prefer the one that states
   test conditions or matches the range, and say so in `notes`, otherwise
   leave it null and note both. The product page names the listing and
   says the figures aren't yet checked against the maker. Replace them
   with the maker's own as each maker is read; the Awin rule still applies
   to makers' sites, not to the shops.

   Maker figures so far (59 of the first 65): EcoAir (ecoair.org; ecoair.co.uk does not
   answer), Ebac (ebac.com/sku/<part code>, which redirects to the product
   page; `xmlsitemap.php?type=products` lists the part codes), Wood's
   MRD20GW (woods.se, the Swedish maker's English page), four Igenix models
   (igenix.co.uk, a Shopify store; its pages give capacity, tank, weight and
   room size but no type, noise or power, so `type` stays null for them), the
   Igenix IG9821 (its manual) and Olimpia Splendid's Aquaria S1 10 P and 14 P
   (their manual gives type and features but no figures, which it leaves to
   the rating plate).

   **Maker documents hosted elsewhere** (added 14 December 2026): a maker's
   own manual or spec sheet counts as the maker's figures wherever it is
   hosted, so the Awin brands get maker figures without touching their sites.
   Meaco (14 of 15: Farnell's copy of the Arete One brochure, Appliances
   Direct's ABC, DD8L and DD8L Zambezi manuals, Argos's Arete One 6L manual,
   Costco's Arete Two 20L/25L manual, the Swiss distributor's Arete Two
   10L/12L manual, a distributor's Platinum manual and Farnell's DD8L Junior
   sheet), DLUX 12 and 20 (Farnell's data sheets, whose tables are pictures:
   render them with `pdftoppm` and read the image), Clarke DH20L (Anglian
   Pumping's copy of Clarke's instructions) and EcoAir DC18 MK2 (features
   only, from Mark's Electrical's copy). Never use a copy on the advertiser's
   own site or CDN: Meaco's Shopify files (`cdn.shopify.com/s/files/1/0371/
   8378/3043/`), manuals.duux.com or airconcentre.co.uk. A figure a shop gave
   stays where the maker's document is silent (`retailerSource.fields`
   narrows to those fields).
   Then (also 14 December 2026) the Meaco DD8L Pro (Costco's copy of its
   manual), all four Prem-I-Air models (TLC Direct's copies, filed as
   `HE19xx_Instructions.pdf`), the three Brolin models (Brolin is a Sunbelt
   Rentals brand: the BR7DD manual on Aircare's CDN, the BR10C and BR20C
   manuals, under their factory models OL10-BD031B and OL20-BD068B, on
   National Heater Shops, which keeps each listing's documents under
   `/s3/product/<id>/documents/`) and the Clarke DH10L (Anglian Pumping).
   Still null, and why:
   - Duux (both): the manual is on manuals.duux.com (Duux's own); the copies
     elsewhere sit behind bot checks or don't name the DXDH20 or DXDH30.
   - EcoAir DC14 MK2: no current product page or MK2 manual found. The DC14
     and DC18 manual on Appliances Direct is the older model.
   - Clarke DH30L: clarkeinternational.com answers 403 to automated
     requests, clarkeservice.co.uk did not answer, and Anglian Pumping has
     no copy.
   - Status 16L: no maker site or manual found (see "The sixth run").
   - Black+Decker: blackanddecker.co.uk covers tools only; the BXEH60016GB
     manual is only on manuals.plus, behind a bot check, and Amazon's "user
     guide" for it is the BXEH60002GB's. The BXEH60014GB (added later)
     likewise: manuals.co.uk has only the 60002GB and 60003GB, B&Q has no
     manual for it, and no approved shop lists it, so not even shop figures.

   **The models Sovrn found** (16 added 14 December 2026, taking the
   catalogue to 81): their sources are the makers' own pages where they
   have one (De'Longhi's UK pages, whose data sits in the page as `c_`
   attributes; Wood's; Bosch Home Comfort's Croatian page, as the UK site
   has no Dry 6000i; the Shopify shops of Daewoo, Electrolux's UK licensee
   and High Street TV for SmartAir, read through `/products/<handle>.json`),
   otherwise manuals: Beldray's (linked from beldray.com), Sealey's,
   Morphy Richards's (its product page text describes the 30L, not the
   25L), and the RHDH1001 and RHDH2002 manuals on Appliances Direct for
   the black B versions. Two more came later the same day: the
   RHDH1002B from its own manual on B&Q's media server (B&Q keeps
   marketplace manuals at
   `media.diy.com/is/content/KingfisherDigital/Marketplace/<EAN>_MNL_MP`),
   and the Midea MDDQ-12DEN7-QA3 from Midea's UK product page (filed under
   another product's address) plus its manual on manuals.co.uk, which
   renders manuals as HTML with no bot check. 15 of the 16 have maker
   figures; the BXEH60014GB is the one left.

   **The second discovery run** (16 December 2026) added 11 more, taking
   the catalogue to 92, all with maker figures: Pro Breeze's OmniDry 12L,
   OmniDry 40L and 10L Desiccant (Pro Breeze's own Shopify shop at
   probreeze.com, whose pages carry a spec table, plus its manuals on that
   shop's CDN for test conditions), Swan's SH16810N (Swan's own shop,
   shop.swan-brand.co.uk, not Shopify: its page's JSON-LD has the EAN),
   Daewoo's COL1613GE and COL1614GE, Morphy Richards's PureFresh 12L
   (product page) and 30L (the 25L's manual covers it), Dimplex's
   EverDri10E (its manual on shopdimplex.com, Dimplex's own Shopify shop;
   dimplex.co.uk itself is not Shopify), the TCP Smart 12L (its manual, as
   kept by a council's library of things) and the VonHaus 12L Low Energy
   (its manual on B&Q's media server; vonhaus.com sits behind a Cloudflare
   challenge). Morphy Richards's own shop puts one barcode on several
   models, so its EANs were confirmed on Sovrn instead. The grey
   Black+Decker BXEH60016GBG joined the BXEH60016GB as a second EAN.
   Dropped for want of a second EAN source (B&Q's alone was not enough):
   Honeywell TP-FIT 12L (B&Q and another shop give different EANs),
   Princess 30L Smart, Tristar 10L and 16L Smart, VonHaus 30L; Status 12L
   has no EAN anywhere. The Daewoo COL1382 and Morphy Richards PureFresh
   3L turned out to be minis and were left out.

   **The rest of Pro Breeze's range** (18 more, the same day, taking
   `models.json` to 110, of which 106 had offers): every domestic model on
   probreeze.com, from its product pages' specification tables and the
   manuals they link (`cdn.shopify.com/s/files/1/0668/4075/6504/`), EANs
   from its `/products/<handle>.json`. Pro Breeze sells several models in a
   plain and a "smart" (WiFi) version under separate EANs and near
   identical titles, so those are separate models whose codes are the part
   numbers (`pb d 06`, `pb d 06w w`), which shop titles never carry: they
   match on EAN alone. Some pages' tables are copied from a sibling (two
   smart pages say no WiFi; a manual gives the 20 litre's weight for the
   25 litre); the notes say which figure was taken. The 25L Max
   Extraction, 25L Premium, 25L and 12L Quiet had no new-unit offer on
   Sovrn at the time. Left out: the 50L Industrial, the minis and the air
   conditioners (the 50L came in later with the commercial units). Wallis UK and Dorothy Perkins (fashion shops) list much
   of the range on Sovrn and are not in the allowlist.

   **Devola** (the third discovery run, also 16 December 2026): the seven
   models B&Q lists on Sovrn (DV8L, DV12L, DVH12L, DVH12LCF, DVH20LCF,
   DVHA20L, DV25L), taking `models.json` to 117 and the models with offers
   to 113. Specs from devola.co.uk (Shopify; EANs from its
   `/products/<handle>.json`), whose specification tables disagree with
   their own text here and there (the DV25L's table says 8 litres and
   315 W); the notes say which was taken. The DV12LWF, DV20L and DV20LWF
   had no Sovrn offer and are not added (the DV20L's barcode is a 12 digit
   UPC). That run's other finds were mostly listed models under titles
   with no model code, unbranded listings, industrial units and minis.

   **The fourth discovery run** (also 16 December 2026) added one model,
   taking `models.json` to 118: the Tower T674004 (Dunelm), from Tower's
   own product page (towerhousewares.co.uk, whose JSON-LD has the EAN).
   It also gave the Pro Breeze 20L Premium an older EAN (…024922, which
   Pro Breeze's own refurbished listing and B&Q's both carry; Wallis UK,
   not allowlisted, calls it the smart version). B&Q's "Drew&Cole
   Dehumidifier 20L" is the SmartAir Dry Zone under High Street TV's other
   brand, already matched by EAN. Not added: Dimplex's EverDri20EL
   (…071071, only at shops outside the allowlist), and B&Q's Devola 20L
   Low Energy (…427797 or …400127, not identifiable as a model, and
   devola.co.uk no longer lists a 20L).

   **The fifth discovery run** (17 December 2026) added the white
   Russell Hobbs RHDH2002 and RHDH1001 (…047985 and …047978, each listed
   by Euronics, Mark's Electrical and Very's Irish site), taking
   `models.json` to 120. They are the black RHDH2002B and RHDH1001B in
   white, with the same specs from the same manuals, but are separate
   models at the owner's choice: Russell Hobbs sells the colours under
   separate model codes at different prices, and one model can show
   only one listing per shop. Their codes (`rhdh2002`, `rhdh1001`) are
   whole words, so a black title's `rhdh2002b` never matches them.

   The sixth run (also 17 December 2026), with DMD Collective, Air Pro,
   Status, Pegdev and Senelux added to the tool's brands, added the
   Status 16L (…225190, from Plumbnation's listing, which Sovrn returns
   at Currys and B&Q under titles naming the 16L), taking `models.json`
   to 121. Its specs are empty: Status International (UK), of Bradford,
   has no website that answers (status-international.com is an unrelated
   business), shops sell it as STD-16L or DEHUMID-16L1PKB and disagree on
   its tank, and no approved shop lists it. The run's other new finds
   were minis (Daewoo's COL1657GE is 3.2 L, by Daewoo's own shop).

   **Commercial units** (18 December 2026, at the owner's request, taking
   `models.json` to 131): portable 30 to 70 litre units that run from a
   230V plug, for cellars, garages, workshops and flood drying. Ten went
   in, all with maker figures: the Pro Breeze 50L Industrial (its PB-D-31
   manual), Clarke IDH50L and IDH70L (manuals on Clarke's own CDN,
   `cdn.clarkeinternational.com/documents/`, which answers where
   clarkeinternational.com and Machine Mart answer 403; the IDH50L's
   figures are from its 110V twin's manual), Draper 12498 (Draper's data
   sheet), Faithfull PowerPlus 30L (faithfulltools.com), Sealey SDH30 and
   SDH70 (sealey.co.uk, whose pages give the barcode) and Broughton's
   Mighty Dry 30L, 50L and 70L (Broughton's spec sheets on Aircare's CDN;
   no EANs, as only Aircare gives them, so they match on title). Many of
   these are one OEM unit under different brands (R290, 300 m³/h,
   480 × 450 × 655 mm). Eleven more on 20 December 2026, taking
   `models.json` to 142: Trotec TTK 165 ECO, Master DH732 and DH752, Ebac
   BD70 and BD150, Dri-Eaz BD1000 and DrizAir 1200, Brolin BR55C and BR85C,
   Heylo KT45 and XPOWER XD-85LH, all from Aircare's listings
   (`retailerSource`; no maker figures or EANs yet, so they match on title),
   with figures that can't be right left null and noted (the BD150's noise
   of "69" and weight of 80 g). Left for later: the rest of Ebac's
   industrial range, Dantherm, Alorair, Ecor Pro, the Prem-I-Air 50L (B&Q's EAN not
   found; its two 50L models, EH1384 and EH1936, are hard to tell apart),
   Broughton's newer MDe50 and MDe70 at Machine Mart (no EAN) and Maxvac.
   Sealey gives the SDH70 several EANs; B&Q's is …179570.

   **Disposable** (24 December 2026, at the owner's request): moisture traps
   with no electricity, `type: "disposable"`, refillable ones (UniBond Aero
   360) included, as B&Q files them. Eight models, all reached through
   Sovrn by EAN, each EAN from two listings, or the maker's or B&Q's own.
   They have their own spec fields (`packSize`, `absorbsMl`, `crystalsG`,
   `lasts`, `refillable`, with `tankLitres` for what a tub holds) and no
   litres a day, power or features, and `isTrap()` in `lib/format.js` picks
   their spec table. Each pack size is a model of its own (its own EAN);
   scents of one pack are one model. They have no `codes`, so they match on
   EAN alone, and a `title` rule (`needs`, `not`) in `models.json` keeps
   refills and other pack sizes out (see "Matching"). They stay out of the
   "every model" list, the home page's count and its most compared list
   (`electricModels()`), where they would top every cheapest-first list, and
   out of the use-case hubs. The size finder offers them for a cupboard.
   Not added, for want of a second EAN source: Harbour Housewares's 20 and
   50 packs, and B&Q's Hardys, Cuqoo, Haltons and Dampex tubs.

   Manual sites with a bot check (manualshive.com, which used to answer,
   manuals.plus, manualslib.com, notice-facile.com) are not to be worked
   around.

   **Source links:** a product page links a spec source only when it is a UK
   site (`ukSite()` in `app/product/[slug]/page.js`: a `.uk` address, or a
   UK business on another domain, listed in `UK_HOSTS`, such as B&Q's `media.diy.com`); any other source is
   named without a link. Add a host to `UK_HOSTS` only for a UK business.
8. **Build**: `build-site-data.js` writes `web/data/site.json`, an array of
   models with offers: `slug`, `path` (`/product/<slug>/`), `brand`,
   `brandSlug`, `model`, `display`, `eans`, `image`, `specs`, `offers` (one
   per shop, in-stock first, each half cheapest first), `best` (cheapest
   in-stock offer, or null), `priceRange` and `history` (step 9, or null). Also `web/data/search-index.json`
   and `web/data/meta.json` (when prices were pulled, and `shops`: the affiliate links to shops' home pages). The log ends with a
   per-shop count, the models stocked at two or more shops, and any EAN
   conflicts.
9. **Price history** (`src/history.js`): each live run records each model's
   best in-stock price for the UK calendar day in `history.json` on the
   `catalogue-state` branch, as `{ version: 1, models: { <slug>: {
   "YYYY-MM-DD": price } } }`. A second run on the same day keeps the lower
   price, so no day is recorded twice; a day with nothing in stock records
   nothing; an offline run only reads. Each model's `history` in `site.json`
   holds its last 365 days of `points` (`{ d, p }`), the 90-day `low` and
   `high`, and `lowestSince`: the first day of the window when today's price
   is the lowest recorded in the last 90 days, the window holds 30 or more
   recorded days, and something in it was dearer (so a flat price never
   flags). Product pages chart the points once there are 7, and show
   `lowestSince` as an amber "Lowest price since" badge, also on list rows.

### Stores

| Store | Base URL | Filter (`keep`) | Approved |
| --- | --- | --- | --- |
| Aircare Appliances | https://aircareappliances.co.uk | `product_type` contains "Dehumidifier" but not "Accessory" (its "Commercial Dehumidifier" range is in since 18 December 2026; what isn't in `models.json` stays in review) | yes |
| Atlantic Electrics | https://www.atlanticelectrics.co.uk | `product_type` is empty, so the "Dehumidifiers" tag. Air conditioners with a dehumidify mode carry other tags and stay out | yes |
| Stuart Westmoreland | https://stuartwestmoreland.co.uk | `product_type` "Dehumidifiers" (which includes replacement filters; the shared filter drops them) | yes |
| Fyfe & McGrouther | https://www.fyfeandmcgrouther.co.uk | `product_type` "Dehumidifier" (a tool and hardware shop; nothing else uses the type) | yes |
| Pro Breeze | https://probreeze.com | The title says "dehumidifier", but not "air conditioner" or "protection plan" (its "Dehumidifiers" tag misses half the range; product type is empty) | yes |

All five are Shopify. Pro Breeze, the maker's own shop, was added and put live on 16 December 2026, before asking its permission (the owner's call); its programme is on Awin (`awin: { mid: 19716 }`, see `AWIN_PUBLISHER_ID`), its links are plain until then (Sovrn was tried, see "Sovrn"), and its minis sit in `review.json` (its 50L Industrial joined the commercial hub on 18 December 2026). Fyfe & McGrouther was added and put live on 7
December 2026, also before its permission email; at its first build it had 3 dehumidifiers (Ebac
2250e, 2650e and 3850e), all matched on EAN. The owner put the first three live on 7 December 2026
(`approved: true`), before asking their permission; the permission emails
follow. If a shop asks to be removed, set it back to `approved: false` (and
lower `DF_MIN_MODELS` in the workflow if its models take the count under the
floor). An unapproved shop is pulled in local builds only: the workflow runs
with `DF_APPROVED_ONLY=1`, which leaves it out of the deployed site entirely.
With no shop approved, the deployed `site.json` is empty and the site falls
back to the holding page. The stores page and `/disclosure/` say a store can
ask to be taken off, not that each listed with permission.

### Sovrn

Joined December 2026 (account approved, API answering). One entry in
`SOURCES` (`kind: 'sovrn'`, `requiresEnv: 'SOVRN_SITE_KEY'`) whose
`merchants` map is the allowlist: Sovrn's merchant name to the name shown and
the shop's home page. At its first build: 42 EANs looked up, 53 offers from
B&Q (25), Currys (12), Very, Machine Mart, Hughes, John Lewis (3 each), Dunelm
(2), Argos and AO.com (1 each), for 32 models; models at two or more shops
went from 13 to 34.

- **EAN lookups only.** Keyword search returns unrelated products
  (cosmetics, golf, cycling), so a model with no EAN gets no Sovrn offer (the discovery tool below
  uses keyword search, but only to find candidates).
  Adding EANs to `models.json` is the way to grow its coverage. The EAN
  search is loose too: B&Q's Arete One 20L comes back under three Arete
  EANs, so one Sovrn hit is not proof of an EAN.
- **Adding EANs** (17 models on 14 December 2026, taking Sovrn from 32 to 44
  models and 53 to 70 offers): from a maker's own catalogue where the Awin
  rule allows (EcoAir's Shopify `/products/<handle>.json`), otherwise from
  two independent public listings, or one plus a big shop's listing that
  Sovrn returns under it and whose title names the model. Meaco numbers its
  EANs in sequence (Arete Two 10L …604235, 12L …604242, 20L …604259, 25L
  …604266), which settled the Arete Two 20L/25L clash. Seven more on 14
  December 2026 (DLUX 12 and 20, Igenix IG9821, Meaco DD8L and DD8L
  Zambezi, both Olimpia Splendid Aquarias), each from two or more
  listings; Sovrn has none of them yet, so they only firm up shop matches.
  Olimpia's EANs follow its product codes (S1 14 P, code 02062, is
  8021183020625, so S1 10 P, code 02060, is …020601, which MediaWorld
  lists). Still without one, for want of any source: Brolin (3), EcoAir
  DC14 MK2 (gone from the maker's site), Prem-I-Air EH1932 (…846802 fits
  its range and B&Q lists a 12L unit under it, but nothing names it).
- **Finding new models:** `tools/sovrn-discover.js` (run as the build is,
  with `NODE_USE_ENV_PROXY=1` and `SOVRN_SITE_KEY`) searches Sovrn by
  keyword for "<brand> dehumidifier", keeps dehumidifiers at allowlisted
  merchants that `src/match.js` doesn't already match, groups them by the
  model code in the title, prints a shortlist with flags (no model code,
  mini, under £30, Awin brand) and writes `data/discover.json`
  (gitignored). It leaves out listings the build's own EAN lookups
  return (from the build's Sovrn cache, so run a live build first): a
  keyword result is often a listed model under a title with no model
  code. A keyword result spells the same listing's title differently, so
  it counts as found when one normalised title contains the other at the
  same shop, and the prices are within 10% unless the titles are equal. It is research only: keyword results never reach the
  build, and a pick still needs its EAN from two sources and its maker's
  figures before it goes into `models.json`. First run (14 December 2026):
  90 listings, 11 already listed, 74 candidates, of which the owner took
  16. Their EANs came from the makers' own catalogues or product pages
  where they have one, otherwise from a shop listing (Euronics shows a
  "Barcode/EAN" row, B&Q puts the EAN in its URL, Appliances Direct and
  Mark's Electrical in their JSON-LD, Shopify shops in
  `/products/<handle>.json`), and each was then looked up on Sovrn by
  barcode: a big shop's listing that comes back naming the model confirms
  it. Russell Hobbs gives the RHDH1001B and RHDH2002B two EANs each (one
  at Euronics, one at B&Q), and Sovrn returns each model under both.
  Second run (16 December 2026): 11 picks went in (see "Specs"), and two
  makers' own shops joined the allowlist (below).
- **Makers' own shops as merchants: tried and taken out.** Pro Breeze and
  VonHaus were allowlisted on 16 December 2026 and removed the same day.
  Sovrn has no direct deal with them: it passes the click on to another
  network's redirect (`r.linksprf.com`, which ESET blocks as unwanted
  content), and the link lands on the shop's home page, not the product.
  Pro Breeze is now read directly as a Shopify shop (see "Stores"); VonHaus
  sells its one listed model at B&Q too. On 18 December 2026 Pro Breeze's
  direct offers were linked through Sovrn as hand-made links
  (`redirect.viglink.com?key=<site key>&u=<product URL>`) and switched
  back to plain links the same day: Pro Breeze was on the Approved
  Merchant Report, but ESET still blocked the onward `r.linksprf.com`
  redirect. Don't try Sovrn for Pro Breeze again; its earnings wait on
  Awin. The code stays: a source with `sovrn: true` gets those links
  (`src/affiliate.js`), its offers carry `network: 'sovrn'` and
  `linkOnly: true`, `usesSovrn()` and the stores page leave them out, and
  `sovrnLinkedShops()` names them on `/disclosure/`, `/about/` and
  `/privacy/`. No source has it now. Before allowlisting a maker's own
  shop, have the owner click one of its offers and check where it lands.
  The adapter still runs every result through `isSellableUnit()` from
  `src/filter.js` (Pro Breeze listed refurbished units under the new
  unit's EAN).
- **No stock.** The API has no availability field and Sovrn's docs don't say
  results are in stock only, so every offer has `inStock: null`. Offers rank
  with the in-stock ones by price (a confirmed one first on a tie), can be
  the best price (`best.stockConfirmed: false`), and pages label them "Stock
  not confirmed". The "In stock" filter counts confirmed stock only. The
  Product Data API does report stock, but takes the shop's own URL, which
  the response only gives encoded inside the tracked `deeplink`.
- **Never request a `deeplink`** from a build or a test: it is Sovrn's
  click redirect, and following it records a click.
- **No Sovrn JavaScript, on purpose.** dehumidifinder.co.uk shows as
  Approved under Settings in Sovrn's platform (checked 15 December 2026).
  Its "Install JavaScript" check says "Code was not found on page", and
  always will: Sovrn's getting-started guide accepts any one of the
  JavaScript, hand-made links or an API integration as the installation,
  and ours is the API (every Sovrn offer's `/go/` page forwards to
  `redirect.viglink.com?key=<site key>&prodOvrd=PCR…`). The guide that asks
  for the script is for Sovrn's embeddable price comparison widget, which
  the site doesn't use. Clicks on the API links showed in Sovrn's dashboard
  on 16 December 2026, so they track without the script. Don't add it: it rewrites the same links
  Skimlinks does, and as given it loads before the cookie banner is
  accepted. Clicks only earn at merchants on the site's Approved Merchant
  Report (the analytics dashboard's Report button), so a merchant added to
  `merchants` should be on it. Checking approval or the merchant list
  through the API (`rest.viglink.com`, `viglink.io`) needs the secret key
  for those hosts too; the cloud environment only holds it for
  `comparisons.sovrn.com`.
- **Left out on purpose:** Back Market (refurbished), and Meaco, Duux, DLUX
  or Air Con Centre as merchants (the Awin rule under "Specs"). A new
  merchant shows in the log as "results from merchants not in its list";
  add it to `merchants` once it is a real UK dehumidifier shop.
- Sovrn's results by EAN sometimes include a neighbouring size, so the
  matcher's title rules matter here (see "Matching"), and a price guard in
  `build-site-data.js` sends any offer under £30, or under half the median
  of three or more other offers for the model, to `review.json` (John Lewis
  came back once at £8).
- A bad or missing secret key answers HTTP 500 "authorization error", which
  stops the build by name. Rate limit 100 requests a second; the adapter
  waits 120 ms between lookups and caches the raw results for three hours in
  `data/products/sovrn.json`.
- Terms: Sovrn's publisher code of conduct defers price and image display to
  each merchant's terms, and bans diverting other affiliates' commission.
  Skimlinks stays as the only script on the page; Sovrn links are built on
  the server.

At the first full build (December 2026): Aircare 93 dehumidifiers, Atlantic 3,
Stuart Westmoreland 23. Aircare's other "Dehumidifier" types include trade
kit (LGR, swimming pool, industrial desiccant) that passes the filter but is
deliberately not in `models.json`, so it sits in `review.json`, along with
Homcom's listings, which carry no model codes.

### Matching

`data/models.json` is one row per model: `slug`, `brand`, `model`, `eans` (a
list) and `codes` (the model code as titles spell it, e.g. `dd1 classic mk6`,
`arete one 20l`), plus an optional `mpn`: the maker's model number, for the
Product schema only, set where the model name is itself that code
(`RHDH2002B`, `MDDQ-12DEN7-QA3`). Names such as "Arete One 20L" or Pro
Breeze's "12L Humidistat" have none until the maker's part number is
checked. An offer matches:

1. **On EAN** first: the variant barcode from the detail endpoint, trusted
   only when it is 13 digits. A model lists every EAN it sells under (makers
   re-issue them, and give each colour its own: the Meaco ABC 12L has three).
2. **On the model code in the title** otherwise. Titles are normalised
   (`normalise()`: lowercase, punctuation to spaces, "MK 6" to "mk6", "12
   Litres" or "12L/Day" to "12l") and a code must appear as whole words, with
   the brand agreeing (`BRAND_ALIASES` maps "Black and Decker", "MeacoDry" and
   so on to one key). The longest matching code wins, so "DD8L Pro" beats
   "DD8L"; two models tied on length is ambiguous and goes to review.
3. **A title overrules an EAN** when it names a different model on its own.
   Aircare copies barcodes between listings (its DC12 MK3 carries the Summit
   S's EAN …013447, which EcoAir's own catalogue confirms, its DD3 Simple the
   DD3 Slimline's, its EH1932 the EH1930's, and three unrelated EcoAir
   products share …001321; Stuart Westmoreland's Arete Two 20L carries the
   25L's …604266), so the offer goes to the model the title names, and the
   clash is listed under `conflicts` in `review.json`.
   A model may carry `title: { needs, not }`: its offer must have one of
   `needs` and none of `not` in the title, or it goes to review, whatever
   the EAN says (used by the disposables, whose refills have near identical
   titles).
4. **A title naming another capacity blocks an EAN** when the model's code
   or name gives litres as a word of its own (`arete one 20l`, Pro Breeze's
   "12L Humidistat") and the title names only other figures (Sovrn gave
   John Lewis's "Arete One … 25L" under the 20L's EAN). The offer goes to
   review, unless the EAN's brand has exactly one model whose codes or
   name give the title's litres: then it matches that model and the clash
   is listed under `conflicts` (Very lists Morphy Richards's only 30L, the
   PureFresh 30L, under the 25L's EAN; Pro Breeze's six 12L models keep
   its 12L under the desiccant's EAN in review).

Rules for keeping `models.json` honest:

- **Never SKUs.** Shops put their own codes, an EAN, or the wrong model's code
  there (Aircare lists a DC12 MK3 under SKU "DC12 MK2").
- **Only clean EANs go in.** An EAN that one shop puts on two different
  products belongs to neither until another shop confirms which.
- **One offer per shop per model.** A shop listing a model twice (Aircare
  does), or once per colour, keeps its cheapest in-stock listing.
- **Slugs are `{brand}-{model}`**, lowercase and hyphenated
  (`ecoair-dd1-classic-mk6`, `meaco-arete-one-20l`). Where the model already
  starts with the brand, drop the repeat (`dlux-12`, not `dlux-dlux-12`). A
  slug is a URL: never change one once it is live.
- Domestic models, plus portable commercial units that run from a 230V plug
  (the commercial hub, below). No LGR, swimming pool, wall-mounted,
  three-phase or industrial desiccant units, and no 110V site versions.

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
  (`country=GB` on Shopify pulls; the WooCommerce adapter checks `GBP`; the
  Sovrn adapter checks each allowlisted merchant's `currency`).
- **Prices that can't be right** (under £30, or £1 for a disposable, or under half the median of
  three or more other offers for the model) go to review, not the page.

### State branch

`catalogue-state` is an orphan branch holding the only data that survives
from one build to the next: `history.json` (see "Price history" above; it
started recording when the shops went live on 7 December 2026). Only the refresh workflow writes it, and only after a
successful deploy, so a failed deploy never records a day twice. A
`GITHUB_TOKEN` push starts no workflow, so the commit cannot loop.

Why a branch: `actions/cache` can be evicted, artifacts expire after 90 days,
reading state back off the live site ties it to Pages being up, and committing
to `main` clutters history and collides with PRs. Locally there is usually no
`./state`, so a build seeds one; it is gitignored.

### Adding a shop

1. Check its terms allow it and ask its permission. Add it with
   `approved: false` until it says yes.
2. Check which platform answers: `/products.json` (Shopify) or
   `/wp-json/wc/store/v1/products` (WooCommerce). Anything else needs its own
   adapter; there is no scraping of shop pages.
3. Write its `keep` rule from what it labels reliably (product type or tags),
   build, and read its line in the log and `data/review.json`. Add models,
   EANs or code spellings to `data/models.json` until its real dehumidifiers
   match, and an empty entry for each new model in `data/specs.json`.
4. Add its entry to the stores page data (build step 4).

## Front end

Filmproof's Next.js shell with new page types. Everything is pre-rendered;
the calculator and filters run in the browser.

URLs follow the site taxonomy. Paths are built in `web/lib/urls.js` only.

| Page | URL | Content |
| --- | --- | --- |
| Home | `/` | Holding page while the catalogue is empty; otherwise problem and type tiles, the models stocked at the most shops, brands. Later price drops. WebSite schema with the meta description as its `description` (on the holding page too) |
| All dehumidifiers | `/dehumidifiers/` | Problem and type tiles, then every model. CollectionPage schema, as the hubs |
| Type hub | `/dehumidifiers/{type}/`: `compressor`, `desiccant`, `mini`, `disposable` (December 2026, see "Disposable" under Specs), `whole-house` | Filterable model list (cheapest in stock first), buying advice and links to its guides; FAQs later. CollectionPage schema with the meta description as its `description`, its `url` and `inLanguage: en-GB` (every hub, type, use case or size) |
| Use-case hub | `/dehumidifiers/{use-case}/`: launch with `drying-clothes`, `mould-and-condensation`, `bedroom`, `caravan-boat`, plus `commercial` (December 2026) | As a type hub |
| Size hub | `/dehumidifiers/{size}/`: `under-10l`, `10l`, `12l`, `15l-to-18l`, `20l`, `25l-plus` | As a type hub, with the other sizes as chips and a link to the size finder, and longer advice below the list from `content/sizes/` (who it suits, real output, running cost, which size either side). A model sits in the band its highest published litres a day falls in (`SIZE_HUBS` in `web/lib/urls.js`, `sizeOf()` in `lib/catalogue.js`); minis sit in none. Bands chosen December 2026 from the taxonomy's Under 10L, 10 to 12L, 20L, 25L+ plus a 15 to 18 L band for the Ebac range. Every size link, breadcrumb and chip reads "10 L/day dehumidifiers" (`short`), never a bare "10 L", for the anchor text and because shoppers take a bare figure for the water tank. Lists of sizes are headed "by litres removed a day" ("by litres a day" in the menus), never "by size", with `SIZE_MEANS` (`lib/hub-copy.js`) saying it isn't the tank |
| Feature hub | `/dehumidifiers/smart/` | As a type hub: models with a Wi-Fi app (`features.wifi` true; `FEATURE_HUBS` in `web/lib/urls.js`, `featuresOf()` in `lib/catalogue.js`). Listed with the types under "type and feature" in the menus, footer and home page; never a product's primary hub while it has a type (December 2026) |
| Feature or price landing | `/dehumidifiers/quiet/`, `/dehumidifiers/under-100/` | Later, only with proven search demand |
| Product | `/product/{brand}-{model}/` (e.g. `/product/ecoair-dd1-classic-mk6/`) | Price table across shops (cheapest in-stock offer first), running cost an hour, specs block (led by a Brand row linking to the brand hub once it is published; the type links to its type hub and the highest extraction figure to its size hub, but never the tank, as size hubs go by litres a day), price history chart, Product schema, breadcrumbs |
| Brands | `/brands/` | Brands with a hub, the smaller ones named. CollectionPage schema, as the hubs |
| Brand hub | `/brands/{brand}/` | That maker's models; only once the brand has 3 or more. CollectionPage schema (about the Brand) with the meta description as its `description`, like the hubs |
| Comparison | `/compare/{a}-vs-{b}/` | Later; slugs in alphabetical order |
| Guides | `/guides/` | The guides, in their `order`. CollectionPage schema, as the hubs |
| Guide | `/guides/{slug}/` | Markdown buyer's guides from `web/content/guides/` (see "Guides" below) |
| Deals | `/deals/` | Later |
| Outbound | `/go/{retailer}/{product}/`, `/go/{retailer}/` | Redirect to the shop; blocked in robots.txt. The second is the shop's home page through its affiliate link, for the Stores menu (desktop panel and phone drawer): built for Sovrn's merchants (`redirect.viglink.com?key=<site key>&u=<home page>`) and for a source with `awin` once `AWIN_PUBLISHER_ID` is set, from `shops` in `meta.json` (`shopHomeLinks()` in `src/affiliate.js`). Shops with no programme link their home page directly (December 2026) |
| Calculator | `/running-cost-calculator/` | Watts × hours × unit rate, pre-filled per model (`?model=<slug>`, linked from each product page with a wattage). WebApplication schema, as the size finder |
| Clothes drying costs | `/clothes-drying-cost-calculator/` | One load of washing dried with a dehumidifier, a vented, condenser or heat pump tumble dryer, or the radiators (gas boiler, electric heaters or heat pump), a load and a year, from load size, spin speed and the cap's electricity and gas rates (`lib/drying-costs.js`). `?model=<slug>` fills in a dehumidifier's wattage; product pages with a laundry mode and the drying clothes hub link here. WebApplication schema, as the size finder |
| Size finder | `/size-finder/` | Space (cupboard, room by m², home by bedrooms), how damp, drying washing, cold space, then litres a day and the models that fit. Answers sit in URL parameters so a result can be shared. WebApplication schema (a free browser tool) with the meta description as its `description`, its `url` and `inLanguage: en-GB` |
| Stores | `/stores/` | Retailers and how prices are sourced. CollectionPage schema, as the hubs |
| About | `/about/` | Who we are, why the site exists, how prices and specs are collected, how shortlists are chosen, how we're paid, privacy in brief and contact. Always published; the catalogue figures and links to tools, stores and guides appear once those pages exist. AboutPage schema (the Organization as its `mainEntity`) with the meta description as its `description`, its `url` and `inLanguage: en-GB` |
| Legal | `/disclosure/`, `/privacy/`, `/terms/` | How we make money, privacy and cookies, terms of use. Written fresh (Filmproof's are in another repo). Always published, even on the holding page, since the cookie banner links to the privacy page. WebPage schema (from `LegalPage` in `components/legal.js`) with the meta description as its `description` and the updated date as `dateModified` |

Taxonomy rules:

- **Trailing slash everywhere**, lowercase hyphenated slugs, no dates or IDs.
- **All hubs live in `/dehumidifiers/`**, so a new use case never moves an
  existing URL.
- **Never a category in a product URL.** A product sits in many hubs at one
  address.
- **Breadcrumbs** (BreadcrumbList schema): Home › Dehumidifiers › {primary
  hub} › {product}. The primary hub is the product's use case, falling back
  to its type.
- **Thin hubs:** a hub (type, use case or brand) with fewer than 3 products
  (`MIN_HUB_PRODUCTS`) is noindex or not published yet.
- **Filters** run as URL parameters on hubs, applied in the browser, and
  canonicalise to the clean hub URL. They are never crawlable links.
  `components/model-browser.js` holds them: type, max price, litres a day,
  features, 40 dB or quieter, in stock, and a sort. A filter shows only when
  it splits the list; a spec filter leaves out models whose specs aren't
  checked yet and says how many. The server renders the full list.
- **Outbound links** go through `/go/` with `rel="sponsored nofollow"`
  (`goPath()`, `GO_REL`); `/go/` is disallowed in `web/app/robots.js`.
- **Product schema:** Product with brand (with the brand hub's `url` once published), gtin13 (every EAN of the model:
  one as text, several as a list), mpn (where `models.json`
  gives one), a description written from the specs the page shows
  (`productDescription()`: type, litres a day, tank, noise, power, features;
  with no specs, just "The <model> is a dehumidifier.") and an AggregateOffer (lowPrice, highPrice, offerCount, GBP)
  that matches the visible price table: every offer with a link (in stock
  or stock not confirmed), with `availability: InStock` only when all of
  them are confirmed. With every offer out of stock, the AggregateOffer
  spans the out-of-stock prices with `availability: OutOfStock`, so a
  Product never goes without offers (Google flags one with no offers,
  review or rating).

Rules carried over from Filmproof:

- **Pages only where data exists.** A type, use or brand page is built only
  when enough models match it, so there are no thin or empty pages.
  `output: 'export'` also fails a dynamic route that produces no paths, so a
  route is added with the data that fills it.
- **Link only to pages that exist.** The nav and footer grow with the pages;
  `web/app/sitemap.js` lists every route from `publishedPaths()` in
  `lib/guides.js`, which guides also use to drop links to unpublished pages.
- **The search box hides itself** while `search-index.json` is empty.
- **Fonts are committed** under `web/app/fonts` (Quicksand 600/700, Inter
  400/500/600, Latin subset from Fontsource, SIL OFL) and loaded with
  `next/font/local`. Loading from Google Fonts during the build failed a
  Filmproof deploy.
- **Analytics:** `web/components/analytics.js` sets Consent Mode v2 defaults
  (every storage type denied) before any Google script, then loads GA4
  (`GA_ID`, via gtag.js) and the GTM container (`GTM_ID`), both from
  `web/lib/config.js`. `cookie-consent.js` shows the banner and grants
  `analytics_storage` on Accept. GA4 runs on the site, not in GTM: a GA4 tag
  added to the container would double-count every page view. Any tag added to
  the container must respect consent, or it sets cookies before the visitor
  accepts. With both IDs empty, no script and no banner.
- **Affiliate clicks:** `components/click-tracking.js` (loaded with GA4)
  sends a GA4 `affiliate_click` event when a `/go/` link is clicked, from the
  page the link sits on: the `/go/` page forwards before gtag.js loads, so a
  page view there misses most clicks. Parameters: `retailer`, `retailer_slug`,
  `model`, `placement` (`offers`, `buy-bar`, `amazon`, `ebay`), `price`, `currency`,
  `stock` (`confirmed`, `unconfirmed`, `out`), `network` (`sovrn` or
  `direct`) and `page_type`, read from the link's `data-go-*` attributes
  (`goData()` in `lib/urls.js`). A new `/go/` link should spread `goData()`
  onto itself. In GA4, mark `affiliate_click` as a key event and register the
  parameters as event-scoped custom dimensions to report on them. GA counts
  fall below the networks' (Sovrn, Skimlinks, Awin, Amazon), which are the
  record of clicks and commission.
- **Unit rate:** the calculators' default electricity and gas prices are
  `UNIT_RATE` and `GAS_RATE` in `web/lib/config.js`, picked by build date
  (UK time) from `PRICE_CAPS`: one entry per quarter with the Ofgem cap's
  average direct debit unit rates as customers pay them (gas with 5% VAT;
  electricity has no VAT from 1 October 2026 to 30 June 2027). Add each
  quarter when Ofgem announces it (late February, May, August and
  November); the daily rebuild moves to it on the day it starts, and with
  no entry for today the latest one stays. Pages name its period.
- **Amazon links** (`AMAZON_TAG`): with a tag set, each product page's price
  table ends with an Amazon row and a "Check price on Amazon" button (or
  "Search Amazon" with no ASIN) through `/go/amazon/{slug}/`, to the model's own page when
  `data/models.json` gives an `asin`, otherwise to an Amazon search for it.
  The workflow reads the tag from the repository variable `AMAZON_TAG`
  (Settings → Secrets and variables → Actions → Variables), so turning
  Amazon on needs no code change. Add an ASIN only once it's checked on
  amazon.co.uk (the `/dp/` code in the product URL, or SiteStripe).
  Where a model's Amazon listing can't be told apart from another size's
  (Amazon groups sizes as options on one listing, and a link copied with
  a size selected carries that size's ASIN), `"amazon": false` on the
  model drops its Amazon row and `/go/amazon/` page entirely (`showAmazon()`
  in `lib/urls.js`). No model has it now (the Arete One 10L and 25L had it
  briefly in December 2026; a search link can't go to the wrong size).
  No Amazon prices are shown (no Creators API access yet), and the
  Associates statement appears in the footer and on `/disclosure/`, and
  `/privacy/` gains a paragraph on Amazon's cookies (which the Associates
  agreement asks for). With no tag, none of this renders: an untagged link
  earns nothing. When the tag goes in, move the `updated` date on the
  privacy and disclosure pages to that day.
- **eBay links** (`EBAY_CAMPAIGN`, December 2026): each product page's price
  table ends with an eBay row, "Search eBay", through `/go/ebay/{slug}/` to an
  eBay UK search for the model: new, Buy It Now, UK items, in the
  Dehumidifiers category (except disposables and commercial units).
  `ebayUrl()` in `lib/urls.js` adds eBay Partner Network's tracking
  parameters, with the slug as `customid`. A search, never one listing,
  because listings end; no eBay prices are shown. EPN's Smart Links script
  (`epn-smart-tools.js`) is left out on purpose: it only adds the same
  tracking to eBay links in the browser, and would need the cookie banner. In
  `models.json`, `"ebay": false` drops a model's row and `"ebay": "words"`
  replaces the words searched for. The statement shows by the table, in the
  footer, and on `/about/` and `/disclosure/`; `/privacy/` describes it.
- **Contact** (`CONTACT_EMAIL`): the legal pages' address,
  hello@dehumidifinder.co.uk. Set to empty, the pages say contact details are
  coming soon. The privacy and terms pages also name who runs the site and
  its postal address (`OPERATOR` in `lib/config.js`: Matthew Kong, trading as
  Kong Digital, published at the owner's request in December 2026).
- **Client components get lean data.** A client component's props are
  serialised into the page, so lists pass `leanModel()` from
  `lib/catalogue.js`, and client code imports `lib/format.js` (pure), never
  `lib/data.js` or `lib/catalogue.js`, which would bundle `site.json`.

Files in `web/`:

- `app/layout.js`: fonts, metadata (title template `%s | DehumidiFinder`), nav,
  footer, analytics, consent banner.
- `app/page.js`: the home page, or the holding page while `site.json` is empty.
- `app/guides/` (index and `[slug]/`), `app/about/`, `app/disclosure/`,
  `app/privacy/`, `app/terms/`.
- `app/product/[slug]/`, `app/dehumidifiers/` (index and `[hub]/`),
  `app/brands/` (index and `[brand]/`), `app/stores/`,
  `app/running-cost-calculator/`, `app/clothes-drying-cost-calculator/`, `app/size-finder/`, and
  `app/go/[retailer]/[product]/` (a noindex page that forwards by meta refresh
  and `location.replace`, since Pages cannot send a server redirect).
- `app/globals.css`: brand tokens as CSS variables (one light theme, `color-scheme: only light`), then the
  shell's styles.
- `app/not-found.js`, `app/robots.js` (disallows `/go/`), `app/sitemap.js`, `app/icon.svg`,
  `app/apple-icon.png`.
- `components/`: `site-nav.js` (its Dehumidifiers, Brands, Guides and Stores items are mega
  menus: `nav-menu.js`, the client open and close behaviour, wraps a panel
  from `mega-menu.js`, rendered on the server: the problem, type and size
  hubs and the brands for Dehumidifiers (guides, tools and shops have their
  own menus); brand cards and the smaller brands for Brands; guide cards and the tools
  for Guides; shop cards and how prices get here for Stores. Below 940px
  wide the bar shows a Menu button instead: `mobile-menu.js` opens a native
  modal `<dialog>` from the right holding `MobileMenuSections` from
  `mega-menu.js`, the four menus as collapsible sections), `site-footer.js` (the brand on its own row, then columns for the problem, type and size hubs, Tools, Guides and About in six equal tracks, three on tablets; on phones a
  two-column grid with taller links; it pads its foot by `--cookie-space`, which
  `cookie-consent.js` sets to the banner's height while the banner shows, so the
  last links scroll clear of it), `search-box.js`,
  `collection-schema.js` (CollectionPage JSON-LD for the hubs, brands index, brand hubs, guides index and stores page),
  `web-app-schema.js` (WebApplication JSON-LD for the size finder and both cost calculators),
  `breadcrumbs.js` (with BreadcrumbList JSON-LD; `trim` hides the last item on
  phones, where it would repeat the page's heading), `analytics.js`,
  `cookie-consent.js`, `model-row.js` (a model in a list; on phones a compact
  card whose whole area links to the model), `product-image.js`,
  `click-tracking.js` (the `affiliate_click` event),
  and the client components `buy-bar.js` (on phones, a bar at the foot of a
  product page with the best price and its deal link, once the price table has
  scrolled out of view; it adds `--buy-space` under the footer while it shows),
  `model-browser.js` (hub filters; below 900px wide a sticky toolbar with
  Filter, the count and Sort, and the filters open as a sheet from the foot of
  the screen with a "Show N" button),
  `price-chart.js` (the price history step line, with a crosshair and
  keyboard reading), `cost-calculator.js`, `drying-cost-calculator.js` and `size-finder.js`.
- `lib/data.js`: the only reader of `site.json`; `SITE_URL`, `gbp()`.
- `lib/urls.js`: the taxonomy's paths (`hubPath`, `productPath`, `brandPath`,
  `guidePath`, `goPath`), hub lists and `MIN_HUB_PRODUCTS`.
- `lib/catalogue.js`: everything derived from the models: use cases
  (`USE_CASE_RULES`), published hubs, brands, retailers, primary hub and
  similar models. Hubs have a `kind`: `use-case`, `type`, `size` or `feature`,
  listed in that order, so a product's primary hub (its breadcrumb) is a use
  case, then its type, then its size, then a feature.
- `lib/hub-copy.js`: each hub's tagline, intro, rule and buying tips.
- `lib/format.js`: `gbp()`, `maxLitres()`, spec lines, spec table rows,
  running cost, plurals and dates. Reads no data, so client code may use it.
- `lib/static-params.js`: `staticParams()`, which hands an empty dynamic route
  one placeholder path (`_`) that renders `notFound()`. Without it the CI
  build, whose `site.json` is empty while no shop is approved, fails the export.
- `lib/size-finder.js`: the size finder's rule of thumb (`SIZE_TABLE`, litres a day at 30°C/80% by space and damp level, matching the "What size" guide; change both together), the desiccant factor and `fits()`. Pure, like `lib/format.js`.
- `lib/drying-costs.js`: the clothes drying calculator's assumptions (moisture by spin speed, tumble dryer kWh a litre of water, heat to evaporate a litre, heating efficiencies) and `dryingCosts()`. Pure, like `lib/format.js`.
- `lib/config.js`: `GTM_ID`, `GA_ID`, `ANALYTICS_ON`, `PRICE_CAPS`, `UNIT_RATE`, `GAS_RATE`,
  `AMAZON_TAG`, `EBAY_CAMPAIGN`, `CONTACT_EMAIL`, `OPERATOR`.
- `lib/guides.js`: reads `content/guides/`, renders a guide, and
  `publishedPaths()`, the one list of published routes (the sitemap uses it).
- `content/guides/*.md`: the guides. Each `##` heading gets an id and a line in
  the page's folded "In this guide" list (with three or more). `components/guide-table.js` draws their
  data tables (on phones squeezed to the screen's width, not scrolled sideways); `components/legal.js` is the legal pages' shell.
- `content/sizes/*.md`: the longer advice under each size hub's list, one file
  per hub slug, with no front matter (December 2026). Rendered by
  `sizeAdvice()` in `lib/guides.js` with the guides' placeholders and link
  rule; `{{table}}` places `components/size-table.js`, the median power,
  hourly cost, noise, tank and weight by type, with the sizes either side.
  Keep each page's questions its own (no text repeated across sizes), and its
  room advice in step with `SIZE_TABLE`.
- `public/brand/`: the Route A logo files (see its README).

## Guides

Markdown in `web/content/guides/{slug}.md`, published at `/guides/{slug}/`
with the catalogue (hidden on the holding page). Front matter: `title`,
`description`, `updated` (YYYY-MM-DD), `order`, `hubs` (hub slugs it
supports, most relevant first: the guide links to them and lists the first
one's cheapest models, and each hub lists the guide) and an optional `table`
(`types` or `running-costs`), placed at `{{table}}` in the body and drawn from
`specs.json`. `{{unitRate}}`, `{{unitRatePeriod}}`, `{{cost:W:H}}` and
`{{kwh:K}}` fill in from `UNIT_RATE`, so worked prices follow the cap. Link
to internal pages by path; a link to a page that isn't published renders as
plain text, so naming a thin hub never links to a 404. Byline: the
DehumidiFinder team (Article schema with an Organization author, the front
matter's `description`, `url` and `inLanguage: en-GB`).

The first three are the taxonomy's cornerstones: which type, what size, and
running costs. "How to choose a dehumidifier" (December 2026, `order: 0`, so
it leads the list) is the overview above them, written for that key phrase:
six steps that each hand on to the deeper guide or hub. The plan's next ones: compressor vs desiccant in more depth,
the use-case guides (drying clothes, bedroom, cold garage, flat with mould,
caravan), cheapest to run, condensation and ideal humidity.

## Brand

From the DehumidiFinder design system (2020 brand ID draft, Route A: the
stacked lowercase wordmark beside the dehumidifier icon).

- **Logo:** only ever `teal-700` (#0C8381) or white. Primary on light
  backgrounds, reversed on `teal-900` and `teal-700`. Never
  recoloured, stretched, split onto separate rows or re-set in a live font.
  Minimum 120px wide; below that, the app icon.
- **Colour:** `teal-700` #0C8381 (primary), `teal-600` #08A19F (fills, large
  type only), `aqua-400` #17C3C3 (decorative; ink text on it, never white),
  `teal-900` #064E4D (footer, hero bands), `amber-400` #F5A524 (best price and
  price drops only, never warnings or decoration). Links use `brand-ink`, not
  `teal-700`. The site has one light theme on every device (no dark mode),
  and every text colour meets WCAG AA (4.5:1) on its background.
- **Type:** Quicksand 600 to 700 for display, headings and prices (chosen
  over the system's Inter Tight, to match the mock-up); Inter 400 to 600 for body and UI; tabular figures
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
2. ~~**Data:** the three Shopify stores (unapproved until they reply), the
   filters, barcode lookups, `data/models.json` (65 models), `src/match.js`
   with its review file, and an empty `data/specs.json`.~~ Done.
3. **Specs:** fill `data/specs.json` for those models from the makers' spec
   sheets, starting with the models stocked at two or more shops. EcoAir,
   Ebac, Wood's, Igenix and Olimpia Splendid (features only) done; Meaco,
   DLUX, Prem-I-Air, Brolin and Clarke DH10L and DH20L done from copies of
   their documents hosted by others; Duux, Black+Decker, Clarke DH30L and
   EcoAir DC14 MK2 are left (see "Specs" above). Every live model's gaps are
   filled from the approved shops' listings for now (`retailerSource`).
4. ~~**Pages:** product, type hub, use-case hub, brand hub and stores pages,
   the `/go/` redirects, plus the brand styling. URLs per `web/lib/urls.js`.~~
   Done, from the design mock-up less its editorial parts (scores, our picks,
   verdicts, compare tray, price alerts), which are left out for now.
5. ~~**Tools:** the filter browser, running-cost calculator and price-history
   append.~~ Done.
6. ~~**Content:** the first three guides, the disclosure and privacy pages, and
   Amazon links.~~ Done, with a terms page. Amazon links wait on an
   Associates tag (`AMAZON_TAG`).
7. ~~**Refresh:** create the daily Claude scheduled task that starts the
   workflow.~~ Done (see "Deploy").
8. **Apply:** take the live site to Awin programmes, then add the Awin adapter
   as each approves.

Decided in step 4: product pages list out-of-stock offers after the in-stock
ones, greyed and with no link, and the Product schema prices only in-stock
ones (since Sovrn, offers whose stock isn't confirmed count with them). Use cases come from specs (`USE_CASE_RULES` in `web/lib/catalogue.js`):
laundry mode puts a model in drying clothes; a humidistat or 10 L a day or
more in mould and condensation (not minis); 40 dB or quieter in bedroom;
desiccant or mini in caravan and boat; `commercial: true` in commercial,
and in none of the other use cases, which are for rooms in a home (it
still sits in its type and size hubs). A model with no specs yet is in no hub.

Open decisions: whether
Homcom's unnamed models are worth adding by EAN; which Awin programmes to apply
to first.

## What was left behind from Filmproof

Not copied, and not to be brought back without a reason: `build-catalogue.js`
(the film catalogue built from a shop), `src/normalise.js` film keys,
`equivalents.js`, ranges and expired-stock logic, `src/page-exp.js`, the Wex
and NikTrick adapters, `opportunities/`, `industry-news/`, the news build, and
the film components (`film-card`, `fold-axis`, `chip-overflow`). News,
Opportunities and Field Notes can come back later if they earn their place.
