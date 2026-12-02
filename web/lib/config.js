// Google Tag Manager container ID, e.g. 'GTM-ABC1234'. GA4 and any other tags
// are configured inside the container, not here.
// Find it in Tag Manager → your container → the ID at the top of the workspace.
export const GTM_ID = (process.env.NEXT_PUBLIC_GTM_ID || 'GTM-WZBX4PZS').trim();

// A GA4 measurement ID, e.g. 'G-ABC123XYZ', for loading GA4 directly with
// gtag.js instead. Leave empty while GA4 is a tag inside the GTM container,
// or every page view is counted twice.
export const GA_ID = (process.env.NEXT_PUBLIC_GA_ID || '').trim();

// Analytics (and with it the cookie banner) is on when either ID is set. With
// both empty, no script loads, no cookies are set and no banner shows.
export const ANALYTICS_ON = Boolean(GTM_ID || GA_ID);
