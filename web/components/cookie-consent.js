'use client';
import { useState, useEffect } from 'react';
import { ANALYTICS_ON } from '../lib/config';

const KEY = 'dehumidifinder-consent';

// The banner. Shows once until a choice is made; re-openable via the footer link.
export function CookieConsent() {
  const [visible, setVisible] = useState(false);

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
    <div className="cookie-banner" role="dialog" aria-label="Cookie consent">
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
