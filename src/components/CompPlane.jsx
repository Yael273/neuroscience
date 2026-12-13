import React, { useMemo } from "react";

/* Shared drawing pieces for the computation-and-cognition models. */

// Light to dark green in steps, so that the borders between steps read as contour lines.
const LOW = [244, 250, 246], HIGH = [52, 132, 92];
export const shade = (u, steps = 12) => {
  const k = Math.max(0, Math.min(steps - 1, Math.floor(u * steps))) / (steps - 1);
  return LOW.map((v, i) => Math.round(v + (HIGH[i] - v) * k));
};
export const hex = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const ON = hex("#cfe3fa"), OFF = hex("#f4f1ec");

// A square x-y plane. paint(x, y) returns [r, g, b]; children(X, Y) draws on top of it.
export function Plane({ x, y, paint, deps = [], ticksX, ticksY, xLabel, yLabel, desc, onPick, children, n = 120, className = "" }) {
  const W = 360, L = 40, B = 38, T = 10, R = 10, w = W - L - R, h = W - T - B;
  const X = v => L + ((v - x[0]) / (x[1] - x[0])) * w;
  const Y = v => T + h - ((v - y[0]) / (y[1] - y[0])) * h;
  const image = useMemo(() => {
    if (!paint) return null;
    const c = document.createElement("canvas"); c.width = c.height = n;
    const ctx = c.getContext("2d"), img = ctx.createImageData(n, n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const [r, g, b] = paint(x[0] + ((i + .5) / n) * (x[1] - x[0]), y[1] - ((j + .5) / n) * (y[1] - y[0]));
      img.data.set([r, g, b, 255], (j * n + i) * 4);
    }
    ctx.putImageData(img, 0, 0);
    return c.toDataURL();
  }, [n, x[0], x[1], y[0], y[1], ...deps]);
  const pick = (e) => {
    if (!onPick || (e.type === "pointermove" && e.buttons !== 1)) return;
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W, py = ((e.clientY - box.top) / box.height) * W;
    const clamp = (v, [a, b]) => Math.max(a, Math.min(b, v));
    onPick(clamp(x[0] + ((px - L) / w) * (x[1] - x[0]), x), clamp(y[0] + ((T + h - py) / h) * (y[1] - y[0]), y));
  };
  return (
    <figure className={`clab-plane ${className}`} dir="ltr">
      <svg viewBox={`0 0 ${W} ${W}`} role="img" aria-label={desc} onPointerDown={pick} onPointerMove={pick} style={onPick ? { cursor: "crosshair" } : undefined}>
        <defs>
          <clipPath id="clab-clip"><rect x={L} y={T} width={w} height={h} /></clipPath>
          {[["ink", "#163c2b"], ["orange", "#d9541a"], ["blue", "#257de0"]].map(([k, c]) => (
            <marker key={k} id={`clab-arrow-${k}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10z" fill={c} /></marker>
          ))}
        </defs>
        {image && <image href={image} x={L} y={T} width={w} height={h} preserveAspectRatio="none" />}
        <rect x={L} y={T} width={w} height={h} fill="none" stroke="#cfdcd5" />
        {x[0] < 0 && x[1] > 0 && <line x1={X(0)} x2={X(0)} y1={T} y2={T + h} stroke="#8a9a92" strokeWidth="1" />}
        {y[0] < 0 && y[1] > 0 && <line x1={L} x2={L + w} y1={Y(0)} y2={Y(0)} stroke="#8a9a92" strokeWidth="1" />}
        {(ticksX || []).map(v => <text key={v} x={X(v)} y={T + h + 15} textAnchor="middle" className="glab-tick">{v}</text>)}
        {(ticksY || ticksX || []).map(v => <text key={v} x={L - 6} y={Y(v) + 4} textAnchor="end" className="glab-tick">{v}</text>)}
        <g clipPath="url(#clab-clip)">{children?.(X, Y)}</g>
        {xLabel && <text x={L + w / 2} y={W - 5} textAnchor="middle" className="glab-axis">{xLabel}</text>}
        {yLabel && <text x={11} y={T + h / 2} textAnchor="middle" transform={`rotate(-90 11 ${T + h / 2})`} className="glab-axis">{yLabel}</text>}
      </svg>
    </figure>
  );
}

// An arrow from (x, y) with components (dx, dy), already in screen coordinates.
export const Arrow = ({ from, to, color = "ink", width = 2.6 }) => (
  <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} strokeWidth={width} markerEnd={`url(#clab-arrow-${color})`}
    stroke={{ ink: "#163c2b", orange: "#d9541a", blue: "#257de0" }[color]} />
);

// The line w1*x + w2*y + b = 0 as two far points.
export function boundary(w1, w2, b) {
  const n = w1 * w1 + w2 * w2;
  if (n < 1e-9) return null;
  const px = -b * w1 / n, py = -b * w2 / n, k = 1000 / Math.sqrt(n);
  return [[px - w2 * k, py + w1 * k], [px + w2 * k, py - w1 * k]];
}

export const num = (v, d = 2) => { const r = +v.toFixed(d); return String(Object.is(r, -0) ? 0 : r).replace("-", "−"); };
