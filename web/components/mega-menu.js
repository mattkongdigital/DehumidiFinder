'use client';
import { useState, useRef, useEffect, useId } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';

// The "Dehumidifiers" item in the top bar: a button that opens a panel of the
// published hubs, use cases ("Start with the problem") then types, then the
// brands with a hub, and a row of the buyer's guides, the running cost
// calculator and the shops we compare, with links to every model, brand and
// guide and to the stores page. Hover opens
// it with a mouse; click, Enter or Space toggles it; Escape, a click outside
// or moving to another page closes it.
// Props are plain summaries (hubs: slug, path, short, tagline; brands: slug,
// path, name, count; guides: slug, path, title; stores: slug, name, count),
// never models.
export function MegaMenu({ label, allPath, allCount, useCases, types, brands = [], brandsPath, guides = [], guidesPath, tools = [], stores = [], storesPath }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const wrapRef = useRef(null);
  const btnRef = useRef(null);
  const timer = useRef(null);
  const panelId = useId();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Hover only for a mouse, with a short delay on leaving so a diagonal move
  // from the button to the panel doesn't snap it shut.
  const hover = (next) => (e) => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(next), next ? 0 : 150);
  };

  const active = pathname?.startsWith(allPath);
  const close = () => setOpen(false);

  const group = (title, hubs, line) =>
    hubs.length > 0 && (
      <div className="mega-group">
        <p className="eyebrow">{title}</p>
        <ul className="mega-list">
          {hubs.map((h) => (
            <li key={h.slug}>
              <Link href={h.path} className={`mega-link${line ? ' mega-link-line' : ''}`} onClick={close}>
                <strong>{h.short}</strong>
                <span>{h.tagline}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );

  return (
    <div className="mega" ref={wrapRef} onPointerEnter={hover(true)} onPointerLeave={hover(false)}>
      <button
        ref={btnRef}
        type="button"
        className="mega-btn"
        aria-expanded={open}
        aria-controls={panelId}
        aria-current={active ? 'page' : undefined}
        onClick={() => setOpen((o) => !o)}
      >
        {label}
        <svg className="mega-caret" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div id={panelId} className="mega-panel" hidden={!open}>
        <div className="mega-inner">
          {group('Start with the problem', useCases, true)}
          {group('Shop by type', types, false)}
          {brands.length > 0 && (
            <div className="mega-group">
              <p className="eyebrow">Shop by brand</p>
              <ul className="mega-brands">
                {brands.map((b) => (
                  <li key={b.slug}>
                    <Link href={b.path} onClick={close}>
                      {b.name} <span className="muted">({b.count})</span>
                    </Link>
                  </li>
                ))}
              </ul>
              {brandsPath && (
                <p className="mega-more">
                  <Link href={brandsPath} onClick={close}>All brands →</Link>
                </p>
              )}
            </div>
          )}
          {(guides.length > 0 || tools.length > 0 || stores.length > 0) && (
            <div className="mega-extra">
              {guides.length > 0 && (
                <div className="mega-guides">
                  <p className="eyebrow">Buyer’s guides</p>
                  <ul className="mega-guide-list">
                    {guides.map((g) => (
                      <li key={g.slug}>
                        <Link href={g.path} onClick={close}>{g.title}</Link>
                      </li>
                    ))}
                  </ul>
                  {guidesPath && (
                    <p className="mega-more">
                      <Link href={guidesPath} onClick={close}>All guides →</Link>
                    </p>
                  )}
                </div>
              )}
              {tools.length > 0 && (
                <div className="mega-tools">
                  <p className="eyebrow">Tools</p>
                  {tools.map((t) => (
                    <Link key={t.path} href={t.path} className="mega-link" onClick={close}>
                      <strong>{t.title}</strong>
                      <span>{t.blurb}</span>
                    </Link>
                  ))}
                </div>
              )}
              {stores.length > 0 && (
                <div className="mega-stores">
                  <p className="eyebrow">Shops we compare</p>
                  <ul className="mega-store-list">
                    {stores.map((r) => (
                      <li key={r.slug}>
                        {r.name} <span className="muted">({r.count})</span>
                      </li>
                    ))}
                  </ul>
                  {storesPath && (
                    <p className="mega-more">
                      <Link href={storesPath} onClick={close}>How we compare prices →</Link>
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
          <p className="mega-all">
            <Link href={allPath} onClick={close}>See all {allCount} dehumidifiers →</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
