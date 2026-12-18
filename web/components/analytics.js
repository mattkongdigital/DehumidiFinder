import Script from 'next/script';
import { ClickTracking } from './click-tracking';
import { GTM_ID, GA_ID, ANALYTICS_ON } from '../lib/config';

// Consent Mode v2. Every storage type defaults to DENIED before any Google
// script loads, so GTM's tags (GA4 included) set no analytics cookies until
// the visitor accepts via the cookie banner. A returning visitor who accepted
// earlier is restored immediately. Tags in the container must respect
// consent (Google's own tags do; check any third-party tag added there).
export function Analytics() {
  if (!ANALYTICS_ON) return null;
  return (
    <>
      <Script id="consent-default" strategy="beforeInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});
try{if(localStorage.getItem('dehumidifinder-consent')==='granted'){gtag('consent','update',{analytics_storage:'granted'});}}catch(e){}`}
      </Script>
      {GTM_ID && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
        </Script>
      )}
      {GA_ID && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">
            {`gtag('js',new Date());gtag('config','${GA_ID}');`}
          </Script>
          <ClickTracking />
        </>
      )}
    </>
  );
}
