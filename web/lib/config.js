// Your Google Analytics 4 Measurement ID, e.g. 'G-ABC123XYZ'.
// Find it in GA4 → Admin → Data streams → your stream → Measurement ID.
//
// Empty disables analytics AND the cookie banner entirely (no cookies, no
// consent needed). The moment a real ID is set, GA4 with Consent Mode v2 and
// the consent banner turn on. Off until the GA4 property exists.
export const GA_ID = (process.env.NEXT_PUBLIC_GA_ID || '').trim();

