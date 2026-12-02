'use client';
import { useState, useMemo, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import index from '../data/search-index.json';

const gbp = (n) => '£' + Number(n).toFixed(2);

// Precompute a lowercase haystack per model once, at module load.
const ITEMS = index.map((m) => ({ ...m, hay: `${m.display} ${m.brand}`.toLowerCase() }));

// Renders nothing while the index is empty (the holding page), so there is
// never a search box that can find nothing.
export function SearchBox({ placeholder = 'Search dehumidifiers…' } = {}) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const boxRef = useRef(null);

  const results = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (query.length < 2) return [];
    const words = query.split(/\s+/);
    const scored = [];
    for (const it of ITEMS) {
      if (words.every((w) => it.hay.includes(w))) {
        const starts = it.display.toLowerCase().startsWith(query) ? 0 : 1;
        scored.push({ it, score: starts * 1000 + it.display.length });
      }
    }
    scored.sort((a, b) => a.score - b.score);
    return scored.slice(0, 8).map((s) => s.it);
  }, [q]);

  useEffect(() => {
    const onDocClick = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  if (ITEMS.length === 0) return null;

  const close = () => { setOpen(false); setQ(''); };

  return (
    <div className="search" ref={boxRef}>
      <input
        className="search-input"
        type="search"
        placeholder={placeholder}
        autoComplete="off"
        enterKeyHint="search"
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && results[0]) { close(); router.push(`/dehumidifier/${results[0].slug}`); }
          if (e.key === 'Escape') setOpen(false);
        }}
        aria-label="Search dehumidifiers"
      />
      {open && q.trim().length >= 2 && (
        <div className="search-results" role="listbox">
          {results.length ? results.map((m) => (
            <Link key={m.slug} href={`/dehumidifier/${m.slug}`} className="search-hit" onClick={close}>
              <span className="hit-name">{m.display}</span>
              {m.best != null && <span className="hit-meta">from {gbp(m.best)}</span>}
            </Link>
          )) : <div className="search-empty">No dehumidifier matches “{q.trim()}”.</div>}
        </div>
      )}
    </div>
  );
}
