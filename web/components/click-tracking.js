'use client';

import { useEffect } from 'react';

// Sends a GA4 `affiliate_click` event when a visitor follows a /go/ link.
// It fires here, on the page the link sits on, not from the /go/ page: that
// page forwards at once, usually before gtag.js has loaded, so a page view
// there would miss most clicks. GA4 sends events with sendBeacon, so the hit
// survives the navigation. One delegated listener covers every /go/ link;
// the link's data-go-* attributes (goData() in lib/urls.js) add the details.
// Consent Mode still applies: without consent GA gets a cookieless ping only.
export function ClickTracking() {
  useEffect(() => {
    const onClick = (e) => {
      if (e.type === 'auxclick' && e.button !== 1) return; // middle click only
      const a = e.target instanceof Element && e.target.closest('a[href^="/go/"]');
      if (!a || typeof window.gtag !== 'function') return;
      const [, , retailer, model] = a.getAttribute('href').split('/');
      const d = a.dataset;
      window.gtag('event', 'affiliate_click', {
        retailer: d.goRetailer || retailer,
        retailer_slug: retailer,
        model: model || undefined,
        placement: d.goPlacement || 'other',
        price: d.goPrice ? Number(d.goPrice) : undefined,
        currency: d.goPrice ? 'GBP' : undefined,
        stock: d.goStock || undefined,
        network: d.goNetwork || 'direct',
        page_type: document.location.pathname.split('/')[1] || 'home',
      });
    };
    document.addEventListener('click', onClick, true);
    document.addEventListener('auxclick', onClick, true);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('auxclick', onClick, true);
    };
  }, []);
  return null;
}
