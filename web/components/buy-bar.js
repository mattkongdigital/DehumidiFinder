'use client';

import { useEffect, useState } from 'react';

// Phones only (CSS hides it wider): once the price table has scrolled up out
// of view, a bar at the foot of the screen keeps the best price and its deal
// link in reach. It reserves its height under the footer (--buy-space) while
// it shows, so it never hides the page's last links.
export function BuyBar({ price, retailer, href, rel, track }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const offers = document.getElementById('offers');
    if (!offers || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([e]) => {
      // Only once the table is above the screen, not before the reader reaches it.
      setShow(!e.isIntersecting && e.boundingClientRect.bottom < 0);
    });
    io.observe(offers);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (show) root.style.setProperty('--buy-space', '76px');
    else root.style.removeProperty('--buy-space');
    return () => root.style.removeProperty('--buy-space');
  }, [show]);

  return (
    <div className={`buy-bar${show ? ' buy-bar-on' : ''}`} aria-hidden={!show}>
      <div className="buy-bar-text">
        <span className="badge badge-deal">Best price</span>
        <strong className="price">{price}</strong>
        <span className="buy-bar-shop">at {retailer}</span>
      </div>
      <a className="btn" href={href} rel={rel} {...track} tabIndex={show ? 0 : -1}>View deal</a>
    </div>
  );
}
