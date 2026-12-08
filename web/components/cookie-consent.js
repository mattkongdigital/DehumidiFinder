'use client';
import { useState, useEffect, useRef } from 'react';
import { ANALYTICS_ON } from '../lib/config';

const KEY = 'dehumidifinder-consent';

// The banner. Shows once until a choice is made; re-openable via the footer link.
export function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  // The banner is fixed to the bottom of the screen, so while it shows, the
  // page gets room at its foot (--cookie-space, read by .site-footer) to
  // scroll the footer's last links out from under it.
  useEffect(() => {
    const root = document.documentElement;
    const el = ref.current;
    if (!visible || !el) return undefined;
    const set = () => root.style.setProperty('--cookie-space', `${el.offsetHeight + 32}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty('--cookie-space');
    };
  }, [visible]);

  useEffect(() => {
    if (!ANALYTICS_ON) return;
    try { if (!localStorage.getItem(KEY)) setVisible(true); } catch (e) {}
    const open = () => setVisible(true);
    window.addEventListener('dehumidifinder:cookie-settings', open);
    return () => window.removeEventListener('dehumidifinder:cookie-settings', open);
  }, []);

  const choose = (granted) => {
    try { localStorage.setItem(KEY, granted ? 'granted' : 'denied'); } catch (e) {}
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', { analytics_storage: granted ? 'granted' : 'denied' });
    }
    setVisible(false);
  };

  if (!ANALYTICS_ON || !visible) return null;

  return (
    <div ref={ref} className="cookie-banner" role="dialog" aria-label="Cookie consent">
      <p className="cookie-text">
        We'd like to set Google Analytics cookies to see which pages are popular, so we can
        make DehumidiFinder better. Nothing is set unless you accept. See our{' '}
        <a href="/privacy/">privacy policy</a>.
      </p>
      <div className="cookie-actions">
        <button className="cookie-btn reject" onClick={() => choose(false)}>Reject</button>
        <button className="cookie-btn accept" onClick={() => choose(true)}>Accept</button>
      </div>
    </div>
  );
}

// Footer link that re-opens the banner so a visitor can change their mind.
export function CookieSettingsLink() {
  if (!ANALYTICS_ON) return null;
  return (
    <button
      type="button"
      className="foot-cookie"
      onClick={() => window.dispatchEvent(new Event('dehumidifinder:cookie-settings'))}
    >
      Cookie settings
    </button>
  );
}
