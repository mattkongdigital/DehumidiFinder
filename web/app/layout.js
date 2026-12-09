import './globals.css';
import localFont from 'next/font/local';
import { SiteNav } from '../components/site-nav';
import { SiteFooter } from '../components/site-footer';
import { Analytics } from '../components/analytics';
import { CookieConsent } from '../components/cookie-consent';
import { SITE_URL } from '../lib/data';
import { SKIMLINKS_ID } from '../lib/config';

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
      <body>
        <Analytics />
        <SiteNav />
        <main className="main">{children}</main>
        <SiteFooter />
        <CookieConsent />
        {/* Skimlinks' snippet, just before </body> as it asks, but inert
            (text/plain is never run) until the visitor accepts cookies:
            dfLoadSkimlinks() copies it into a live script, here for a visitor
            who accepted before and from the banner's Accept. */}
        {SKIMLINKS_ID && (
          <>
            <script id="skimlinks" type="text/plain" src={`https://s.skimresources.com/js/${SKIMLINKS_ID}.skimlinks.js`} />
            <script
              dangerouslySetInnerHTML={{
                __html: "window.dfLoadSkimlinks=function(){if(window.dfSkimlinks)return;var t=document.getElementById('skimlinks');if(!t)return;window.dfSkimlinks=1;var s=document.createElement('script');s.type='text/javascript';s.src=t.getAttribute('src');document.body.appendChild(s);};try{if(localStorage.getItem('dehumidifinder-consent')==='granted')window.dfLoadSkimlinks();}catch(e){}",
              }}
            />
          </>
        )}
      </body>
    </html>
  );
}
