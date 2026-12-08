'use client';
import { useState, useRef, useEffect, useId } from 'react';
import { usePathname } from 'next/navigation';

// A top-bar item that opens a mega menu panel. The panel's content is passed
// in as children, rendered on the server (components/mega-menu.js), so only
// this open and close behaviour ships as client code.
//
// Hover opens it with a mouse; click, Enter or Space toggles it; Escape, a
// click outside, following a link in it or moving to another page closes it.
// Opening one menu closes any other, so two panels never stack.
const OPEN_EVENT = 'df-navmenu-open';

export function NavMenu({ label, activePrefix, children }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const wrapRef = useRef(null);
  const btnRef = useRef(null);
  const timer = useRef(null);
  const id = useId();
  const panelId = `${id}-panel`;

  useEffect(() => setOpen(false), [pathname]);

  // Tell the other menus when this one opens, and close when another does.
  useEffect(() => {
    const onOther = (e) => {
      if (e.detail !== id) {
        clearTimeout(timer.current);
        setOpen(false);
      }
    };
    window.addEventListener(OPEN_EVENT, onOther);
    return () => window.removeEventListener(OPEN_EVENT, onOther);
  }, [id]);
  useEffect(() => {
    if (open) window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: id }));
  }, [open, id]);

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

  // A link followed to the page already open changes no path, so close here.
  const onPanelClick = (e) => {
    if (e.target.closest('a')) setOpen(false);
  };

  const active = activePrefix && pathname?.startsWith(activePrefix);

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
      <div id={panelId} className="mega-panel" hidden={!open} onClick={onPanelClick}>
        {children}
      </div>
    </div>
  );
}
