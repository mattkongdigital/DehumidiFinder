import './globals.css';
import localFont from 'next/font/local';
import { SiteNav } from '../components/site-nav';
import { SiteFooter } from '../components/site-footer';
import { Analytics } from '../components/analytics';
import { CookieConsent } from '../components/cookie-consent';
import { SITE_URL } from '../lib/data';
import { SKIMLINKS_ID, IMPACT_UTT_ID } from '../lib/config';

// impact.com's Universal Tracking Tag, exactly as its dashboard gives it.
const impactSnippet = (id) => `(function(i,m,p,a,c,t){c.ire_o=p;c[p]=c[p]||function(){(c[p].a=c[p].a||[]).push(arguments)};t=a.createElement(m);var z=a.getElementsByTagName(m)[0];t.async=1;t.src=i;z.parentNode.insertBefore(t,z)})('https://utt.impactcdn.com/P-${id}.js','script','impactStat',document,window);impactStat('transformLinks');impactStat('trackImpression');`;

// Affiliate scripts sit in the HTML where each network asks, as
// type="text/plain" with data-consent, which a browser never runs.
// dfLoadConsented() copies each into a live script: at the end of <body> for a
// visitor who accepted before, and from the cookie banner's Accept.
const LOADER = "window.dfLoadConsented=function(){if(window.dfConsentedLoaded)return;window.dfConsentedLoaded=1;document.querySelectorAll('script[data-consent]').forEach(function(t){var s=document.createElement('script');s.type='text/javascript';if(t.getAttribute('src'))s.src=t.getAttribute('src');else s.text=t.text;t.parentNode.insertBefore(s,t.nextSibling);});};try{if(localStorage.getItem('dehumidifinder-consent')==='granted')window.dfLoadConsented();}catch(e){}";

// Fonts are committed under ./fonts (Latin subset, from Fontsource, SIL OFL)
// rather than loaded with next/font/google, which downloads them from Google
// Fonts during every build: a bad response there failed a Filmproof deploy
// outright. next/font needs every option written out literally.
const display = localFont({
  src: [
    { path: './fonts/quicksand-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: './fonts/quicksand-latin-700-normal.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-display',
  display: 'swap',
});
const body = localFont({
  src: [
    { path: './fonts/inter-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/inter-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/inter-latin-600-normal.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-sans',
  display: 'swap',
});

// One light theme on every device; see color-scheme in globals.css.
export const viewport = { colorScheme: 'only light', themeColor: '#FFFFFF' };

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'DehumidiFinder | Compare UK dehumidifier prices',
    template: '%s | DehumidiFinder',
  },
  description: 'Compare dehumidifier prices from UK retailers, and find the right one for your home.',
  openGraph: {
    type: 'website',
    siteName: 'DehumidiFinder',
    locale: 'en_GB',
  },
  twitter: { card: 'summary_large_image' },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-GB" className={`${display.variable} ${body.variable}`}>
      <head>
        {IMPACT_UTT_ID && (
          <script type="text/plain" data-consent="impact" dangerouslySetInnerHTML={{ __html: impactSnippet(IMPACT_UTT_ID) }} />
        )}
      </head>
      <body>
        <Analytics />
        <SiteNav />
        <main className="main">{children}</main>
        <SiteFooter />
        <CookieConsent />
        {/* Skimlinks' snippet, just before </body> as it asks. */}
        {SKIMLINKS_ID && (
          <script type="text/plain" data-consent="skimlinks" src={`https://s.skimresources.com/js/${SKIMLINKS_ID}.skimlinks.js`} />
        )}
        {(SKIMLINKS_ID || IMPACT_UTT_ID) && <script dangerouslySetInnerHTML={{ __html: LOADER }} />}
      </body>
    </html>
  );
}
