// Google Tag Manager container ID, e.g. 'GTM-ABC1234', for tags other than
// GA4 (GA4 is GA_ID below).
// Find it in Tag Manager → your container → the ID at the top of the workspace.
export const GTM_ID = (process.env.NEXT_PUBLIC_GTM_ID || 'GTM-PCBPGJDL').trim();

// GA4 measurement ID, loaded directly with gtag.js behind the same consent
// defaults. GA4 lives here, not in the GTM container: never also add a GA4
// tag in GTM, or every page view is counted twice.
export const GA_ID = (process.env.NEXT_PUBLIC_GA_ID || 'G-H8EMCDWJCJ').trim();

// Analytics (and with it the cookie banner) is on when either ID is set. With
// both empty, no script loads, no cookies are set and no banner shows.
export const ANALYTICS_ON = Boolean(GTM_ID || GA_ID);

// Ofgem's price cap, one entry per quarter: the average unit rates for
// direct debit across England, Scotland and Wales, in pence per kWh, as
// customers pay them. Gas includes 5% VAT. Electricity carries no VAT from
// 1 October 2026 to 30 June 2027, so its figure has none. Source:
// ofgem.gov.uk "Energy price cap unit rates and standing charges".
// Ofgem announces each quarter's cap about five weeks ahead (late February,
// May, August and November): add it here then. The site rebuilds daily, so
// it moves to the new rates on the day they start.
export const PRICE_CAPS = [
  { from: '2026-10-01', to: '2026-12-31', electricity: 26.32, gas: 7.97 },
  { from: '2027-01-01', to: '2027-03-31', electricity: 32.69, gas: 10.96 },
];

// The cap in force on the day of the build (UK time), or the latest one if
// none covers it yet, so a missed update keeps the last known rates.
const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' });
const CAP = PRICE_CAPS.find((c) => c.from <= today && today <= c.to)
  || [...PRICE_CAPS].sort((a, b) => b.from.localeCompare(a.from))[0];

// The calculators' default electricity and gas prices, with the dates they
// cover. Pages say which period the rate is for.
export const UNIT_RATE = { pence: CAP.electricity, from: CAP.from, to: CAP.to };
export const GAS_RATE = { pence: CAP.gas, from: CAP.from, to: CAP.to };

// Amazon Associates UK tracking ID, e.g. 'dehumidifinder-21'. Empty means no
// Amazon links anywhere and no Associates statement: an untagged link earns
// nothing, and Amazon requires the statement only once links carry the tag.
export const AMAZON_TAG = (process.env.NEXT_PUBLIC_AMAZON_TAG || '').trim();

// eBay Partner Network campaign ID (public: it is in every link). Empty means
// no eBay links anywhere and no eBay statement.
export const EBAY_CAMPAIGN = (process.env.NEXT_PUBLIC_EBAY_CAMPAIGN ?? '5339298187').trim();

// The address the privacy, disclosure and terms pages publish for questions
// and data requests. NEXT_PUBLIC_CONTACT_EMAIL='' shows "contact details
// coming soon" instead.
export const CONTACT_EMAIL = (process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? 'hello@dehumidifinder.co.uk').trim();

// Who runs the site, as the privacy and terms pages name it (UK data
// protection law asks a controller to give its identity and contact details).
export const OPERATOR = {
  name: 'Matthew Kong, trading as Kong Digital',
  address: '1 Churchgate Plaza, 185 Holliday Street, Birmingham, B1 1PW',
};

// Skimlinks publisher ID (the part of the snippet's file name before
// ".skimlinks.js"). Set, every page carries Skimlinks' script tag at the end of
// <body>, inert until the visitor accepts cookies (the same Accept as
// analytics), and the privacy and disclosure pages describe it. Empty turns it off.
export const SKIMLINKS_ID = (process.env.NEXT_PUBLIC_SKIMLINKS_ID ?? '314529X1803335').trim();

// Anything that sets cookies, and so needs the banner.
export const CONSENT_ON = Boolean(ANALYTICS_ON || SKIMLINKS_ID);
