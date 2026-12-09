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

// The calculator's default electricity price, in pence per kWh including VAT:
// the Ofgem price cap's average unit rate for direct debit. Update it by hand
// when the cap changes (every January, April, July and October), with the
// dates it covers. Pages say which period the rate is for.
export const UNIT_RATE = {
  pence: 26.32,
  from: '2026-10-01',
  to: '2026-12-31',
};

// Amazon Associates UK tracking ID, e.g. 'dehumidifinder-21'. Empty means no
// Amazon links anywhere and no Associates statement: an untagged link earns
// nothing, and Amazon requires the statement only once links carry the tag.
export const AMAZON_TAG = (process.env.NEXT_PUBLIC_AMAZON_TAG || '').trim();

// The address the privacy, disclosure and terms pages publish for questions
// and data requests. NEXT_PUBLIC_CONTACT_EMAIL='' shows "contact details
// coming soon" instead.
export const CONTACT_EMAIL = (process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? 'hello@dehumidifinder.co.uk').trim();

// Skimlinks publisher ID (the part of the snippet's file name before
// ".skimlinks.js"). Set, every page carries Skimlinks' script tag at the end of
// <body>, inert until the visitor accepts cookies (the same Accept as
// analytics), and the privacy and disclosure pages describe it. Empty turns it off.
export const SKIMLINKS_ID = (process.env.NEXT_PUBLIC_SKIMLINKS_ID ?? '314529X1803335').trim();

// impact.com Universal Tracking Tag ID (the snippet's file name, without the
// leading "P-" and the ".js"). Set, every page's <head> carries impact.com's
// snippet, inert like Skimlinks' until the visitor accepts cookies. Empty turns it off.
export const IMPACT_UTT_ID = (process.env.NEXT_PUBLIC_IMPACT_UTT_ID ?? 'A8418211-2037-49af-aca8-99fd8d5575231').trim();

// Anything that sets cookies, and so needs the banner.
export const CONSENT_ON = Boolean(ANALYTICS_ON || SKIMLINKS_ID || IMPACT_UTT_ID);
