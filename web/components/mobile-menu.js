'use client';
import { useState, useRef, useEffect } from 'react';
import { usePathname } from 'next/navigation';

// The top bar's menu on phones and small tablets, where the four mega menus
// don't fit (CSS swaps them at 940px). A Menu button opens a native modal
// <dialog> as a sheet from the right: the browser keeps focus inside it,
// closes it on Escape and puts it above the cookie banner. Its sections are
// rendered on the server (MobileMenuSections in components/mega-menu.js).
// Following a link, tapping the backdrop or moving to another page closes it,
// and the page behind doesn't scroll while it is open.
export function MobileMenu({ children }) {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef(null);
  const pathname = usePathname();

  const close = () => {
    if (dialogRef.current?.open) dialogRef.current.close();
  };

  useEffect(() => {
    close();
  }, [pathname]);

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open);
    return () => document.documentElement.classList.remove('menu-open');
  }, [open]);

  const show = () => {
    dialogRef.current?.showModal();
    setOpen(true);
  };

  const onClick = (e) => {
    // The dialog box itself is the backdrop; its content sits in .drawer-sheet.
    if (e.target === dialogRef.current || e.target.closest('a')) close();
  };

  return (
    <>
      <button type="button" className="menu-btn" aria-haspopup="dialog" aria-expanded={open} onClick={show}>
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
          <path d="M3 5.5h14M3 10h14M3 14.5h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        Menu
      </button>
      <dialog ref={dialogRef} className="drawer" aria-label="Menu" onClose={() => setOpen(false)} onClick={onClick}>
        <div className="drawer-sheet">
          <div className="drawer-head">
            <span className="drawer-title">Menu</span>
            <button type="button" className="drawer-close" aria-label="Close menu" onClick={close}>
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <div className="drawer-body">{children}</div>
        </div>
      </dialog>
    </>
  );
}
