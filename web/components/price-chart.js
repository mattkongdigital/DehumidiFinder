'use client';
import { useEffect, useRef, useState } from 'react';

// The lowest price on offer per day (not out of stock), as a step line (a price holds until it
// changes). Drawn on the server at a default width, then redrawn at the
// container's width in the browser, where a crosshair snaps to the nearest
// day on hover, touch or arrow keys. The table under it carries every value
// without hovering.
const H = 200;
const PAD = { top: 12, right: 16, bottom: 28, left: 56 };
const gbp = (n) => '£' + Number(n).toFixed(2);
const dayLabel = (d, withYear) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', {
  day: 'numeric', month: 'short', ...(withYear ? { year: 'numeric' } : {}), timeZone: 'UTC',
});
const t = (d) => Date.parse(`${d}T12:00:00Z`);

// Round gridline steps: 1, 2 or 5 times a power of ten.
function ticks(lo, hi) {
  if (lo === hi) { lo -= 10; hi += 10; }
  const raw = (hi - lo) / 3;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * pow).find((s) => s >= raw);
  const start = Math.floor(lo / step) * step;
  const out = [];
  for (let v = start; v <= hi + step * 0.001; v += step) out.push(v);
  if (out.at(-1) < hi) out.push(out.at(-1) + step);
  return out;
}

export function PriceChart({ points }) {
  const wrap = useRef(null);
  const [width, setWidth] = useState(640);
  const [active, setActive] = useState(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const W = width;
  const prices = points.map((p) => p.p);
  const yt = ticks(Math.min(...prices), Math.max(...prices));
  const y0 = yt[0], y1 = yt.at(-1);
  const x0 = t(points[0].d), x1 = t(points.at(-1).d);
  const sx = (d) => PAD.left + ((t(d) - x0) / (x1 - x0 || 1)) * (W - PAD.left - PAD.right);
  const sy = (p) => PAD.top + (1 - (p - y0) / (y1 - y0)) * (H - PAD.top - PAD.bottom);

  let line = `M${sx(points[0].d)},${sy(points[0].p)}`;
  for (let i = 1; i < points.length; i++) line += `H${sx(points[i].d)}V${sy(points[i].p)}`;
  const base = sy(y0);
  const area = `${line}V${base}H${sx(points[0].d)}Z`;

  const nearest = (clientX) => {
    const r = wrap.current.getBoundingClientRect();
    const x = clientX - r.left;
    let best = 0;
    for (let i = 1; i < points.length; i++) if (Math.abs(sx(points[i].d) - x) < Math.abs(sx(points[best].d) - x)) best = i;
    return best;
  };
  const onKey = (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const i = active ?? points.length - 1;
    setActive(Math.min(points.length - 1, Math.max(0, i + (e.key === 'ArrowRight' ? 1 : -1))));
  };

  const a = active != null ? points[active] : null;
  const last = points.at(-1);
  const withYear = points[0].d.slice(0, 4) !== last.d.slice(0, 4);

  return (
    <div className="chart" ref={wrap}>
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={`Lowest price on offer per day, from ${dayLabel(points[0].d, true)} to ${dayLabel(last.d, true)}. Use the arrow keys to read each day.`}
        tabIndex={0}
        onPointerMove={(e) => setActive(nearest(e.clientX))}
        onPointerDown={(e) => setActive(nearest(e.clientX))}
        onPointerLeave={() => setActive(null)}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
      >
        {yt.map((v) => (
          <g key={v}>
            <line className="chart-grid" x1={PAD.left} x2={W - PAD.right} y1={sy(v)} y2={sy(v)} />
            <text className="chart-axis" x={PAD.left - 8} y={sy(v)} dy="0.32em" textAnchor="end">£{v % 1 ? v.toFixed(2) : v}</text>
          </g>
        ))}
        <text className="chart-axis" x={PAD.left} y={H - 8} textAnchor="start">{dayLabel(points[0].d, withYear)}</text>
        <text className="chart-axis" x={W - PAD.right} y={H - 8} textAnchor="end">{dayLabel(last.d, withYear)}</text>
        <path className="chart-area" d={area} />
        <path className="chart-line" d={line} />
        {a && <line className="chart-cross" x1={sx(a.d)} x2={sx(a.d)} y1={PAD.top} y2={base} />}
        <circle className="chart-dot" cx={sx((a || last).d)} cy={sy((a || last).p)} r="4" />
      </svg>
      {a && (
        <div
          className="chart-tip"
          style={{ left: Math.min(W - 120, Math.max(0, sx(a.d) - 60)) }}
          aria-live="polite"
        >
          <strong className="tabular">{gbp(a.p)}</strong>
          <span>{dayLabel(a.d, true)}</span>
        </div>
      )}
    </div>
  );
}
