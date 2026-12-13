import React, { useEffect, useId, useRef, useState } from "react";
import Tex from "./Tex";
import { isolateLtr } from "../utils/bidi";

/* Building blocks shared by the interactive lesson models (NeuroLab, ImagingLab). */

// Text with **bold** and $formula$ spans.
const withMath = (text) => text.split(/\$([^$]+)\$/g).map((part, i) =>
  i % 2 ? <Tex key={i} tex={part} /> : <React.Fragment key={i}>{isolateLtr(part)}</React.Fragment>);

export function Rich({ text }) {
  if (!text) return null;
  return String(text).split(/\*\*(.+?)\*\*/g).map((part, i) =>
    i % 2 ? <strong key={i}>{withMath(part)}</strong> : <React.Fragment key={i}>{withMath(part)}</React.Fragment>);
}

export function Seg({ label, options, value, onChange }) {
  return (
    <div className="glab-seg" role="group" aria-label={label}>
      {label && <span className="glab-seg-label">{label}</span>}
      <div className="glab-seg-options">
        {options.map(o => (
          <button key={String(o.value)} type="button" aria-pressed={o.value === value}
            className={o.value === value ? "is-on" : ""} onClick={() => onChange(o.value)}>
            <Rich text={o.label} />
          </button>
        ))}
      </div>
    </div>
  );
}

export const Note = ({ children, tone }) => <p className={`glab-note${tone ? ` glab-note--${tone}` : ""}`} aria-live="polite">{children}</p>;

export function Slider({ label, value, min, max, step = 1, onChange, show }) {
  return (
    <label className="glab-slider">
      <span>{label}: <b><bdi>{show ?? value}</bdi></b></span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(+e.target.value)} />
    </label>
  );
}

export function Check({ label, checked, onChange }) {
  return (
    <label className="glab-check">
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
      <span><Rich text={label} /></span>
    </label>
  );
}

// Numbers that summarise the current state: [[label, value, tone?], ...]
export function Stats({ items }) {
  return (
    <dl className="glab-stats">
      {items.map(([k, v, tone]) => (
        <div key={k} className={tone ? `is-${tone}` : undefined}><dt><Rich text={k} /></dt><dd><bdi>{v}</bdi></dd></div>
      ))}
    </dl>
  );
}

// Categorical order is fixed across all imaging models (validated for colour-blind separation).
export const C = { blue: "#257de0", orange: "#f47230", aqua: "#00b894", yellow: "#f2a600", red: "#ec4647", ink: "#163c2b", gray: "#8a9a92" };

const fmt = (v) => Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 10 ? v.toFixed(1) : v.toFixed(2);

/*
 * Line plot. series: [{ name, color, pts: [[x, y]], dash, dots, thin }]
 * marks: [{ x | y, label }]  bands: [{ x0, x1, label, color }]
 * Hover or touch shows the value of every series at the nearest x.
 */
export function Plot({ series, x, y, xLabel, yLabel, xTicks, yTicks, marks = [], bands = [], height = 220, desc, unit = "", xUnit = "", hideY, legend = true }) {
  const [hover, setHover] = useState(null);
  // The drawing is as wide as its place on the page, so the labels keep their size in narrow columns.
  const box = useRef(null);
  const [W, setW] = useState(640);
  useEffect(() => {
    if (!box.current || typeof ResizeObserver === "undefined") return;
    const seen = new ResizeObserver(([e]) => setW(Math.round(Math.max(260, Math.min(640, e.contentRect.width)))));
    seen.observe(box.current);
    return () => seen.disconnect();
  }, []);
  const H = height, L = hideY ? 18 : 50, R = 14, T = 16, B = 40;
  const X = v => L + ((v - x[0]) / (x[1] - x[0])) * (W - L - R);
  const Y = v => H - B - ((v - y[0]) / (y[1] - y[0])) * (H - T - B);
  const clampY = v => Math.max(T - 4, Math.min(H - B + 4, Y(v)));
  // Lines that leave the plot are clipped, not bent, so a straight line keeps its slope.
  const clip = `plot-${useId().replace(/[^\w-]/g, "")}`;
  const path = pts => pts.map(([a, b], i) => `${i ? "L" : "M"}${X(a).toFixed(1)},${Math.max(-40 * H, Math.min(40 * H, Y(b))).toFixed(1)}`).join("");
  const at = (pts, v) => {
    let best = null;
    for (const p of pts) if (!best || Math.abs(p[0] - v) < Math.abs(best[0] - v)) best = p;
    return best;
  };
  const move = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W;
    const v = x[0] + ((px - L) / (W - L - R)) * (x[1] - x[0]);
    setHover(v < x[0] || v > x[1] ? null : v);
  };
  const named = series.filter(s => s.name && s.pts.length);
  return (
    <figure className="glab-plot" dir="ltr" ref={box}>
      {legend && named.length > 1 && (
        <ul className="glab-keys" dir="rtl">
          {named.map(s => <li key={s.name}><i style={s.dots ? { background: s.color, height: 8, width: 8, borderRadius: 4 } : { borderTop: `3px ${s.dash ? "dashed" : "solid"} ${s.color}` }} /><Rich text={s.name} /></li>)}
        </ul>
      )}
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={desc} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setHover(null)}>
        <clipPath id={clip}><rect x={L - 2} y={T - 4} width={W - L - R + 4} height={H - T - B + 8} /></clipPath>
        {bands.map((b, i) => (
          <g key={i}>
            <rect x={X(Math.max(x[0], b.x0))} y={T} width={Math.max(0, X(Math.min(x[1], b.x1)) - X(Math.max(x[0], b.x0)))} height={H - T - B} fill={b.color || "#e9eef2"} />
            {b.label && <text x={X((Math.max(x[0], b.x0) + Math.min(x[1], b.x1)) / 2)} y={T + 12} textAnchor="middle" className="glab-tick">{b.label}</text>}
          </g>
        ))}
        {(yTicks || []).map(v => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={Y(v)} y2={Y(v)} stroke="#e6ece9" />
            {!hideY && <text x={L - 7} y={Y(v) + 4} textAnchor="end" className="glab-tick">{v}</text>}
          </g>
        ))}
        {(xTicks || []).map(v => <text key={v} x={X(v)} y={H - B + 17} textAnchor={String(v).length > 4 && X(v) > W - R - 8 ? "end" : "middle"} className="glab-tick">{v}</text>)}
        <line x1={L} x2={W - R} y1={H - B} y2={H - B} stroke="#aebbb4" />
        {y[0] < 0 && <line x1={L} x2={W - R} y1={Y(0)} y2={Y(0)} stroke="#aebbb4" />}
        {series.map((s, i) => s.dots
          ? <g key={i}>{s.pts.map(([a, b], j) => <circle key={j} cx={X(a)} cy={clampY(b)} r={s.r || 4} fill={s.color} stroke="#fff" strokeWidth="1.5" />)}</g>
          : <path key={i} d={path(s.pts)} clipPath={`url(#${clip})`} fill="none" stroke={s.color} strokeWidth={s.thin ? 1.2 : 2.2} strokeDasharray={s.dash ? "6 4" : undefined} strokeLinejoin="round" opacity={s.thin ? .65 : 1} />)}
        {marks.map((m, i) => m.x != null ? (
          <g key={i}>
            <line x1={X(m.x)} x2={X(m.x)} y1={T} y2={H - B} stroke={m.color || "#163c2b"} strokeDasharray="3 3" />
            {m.label && <text x={X(m.x) + (X(m.x) > W - 110 ? -6 : 6)} y={T + 11 + (m.row || 0) * 15} textAnchor={X(m.x) > W - 110 ? "end" : "start"} className="glab-mark">{m.label}</text>}
          </g>
        ) : (
          <g key={i}>
            <line x1={L} x2={W - R} y1={Y(m.y)} y2={Y(m.y)} stroke={m.color || "#163c2b"} strokeDasharray="3 3" />
            {m.label && <text x={W - R - 4} y={Y(m.y) - 5} textAnchor="end" className="glab-mark">{m.label}</text>}
          </g>
        ))}
        {hover != null && <line x1={X(hover)} x2={X(hover)} y1={T} y2={H - B} stroke="#8a9a92" />}
        {xLabel && <text x={(L + W - R) / 2} y={H - 6} textAnchor="middle" className="glab-axis">{xLabel}</text>}
        {yLabel && <text x={12} y={(H - B + T) / 2} textAnchor="middle" transform={`rotate(-90 12 ${(H - B + T) / 2})`} className="glab-axis">{yLabel}</text>}
      </svg>
      <p className="glab-readout" aria-hidden="true">
        {hover != null ? <>
          <b>{fmt(hover)}{xUnit && ` ${xUnit}`}</b>
          {named.map(s => { const p = at(s.pts, hover); return p ? <span key={s.name}><i style={{ background: s.color }} /><Rich text={s.name} /> {fmt(p[1])}{unit}</span> : null; })}
        </> : " "}
      </p>
    </figure>
  );
}

// Draws a square pixel map. data: Float32Array/Array of n*n values (0..1), or rgb(i) => [r,g,b].
export function PixelMap({ n, data, rgb, label, size = 190, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const ctx = ref.current.getContext("2d");
    const img = ctx.createImageData(n, n);
    for (let i = 0; i < n * n; i++) {
      const g = data ? Math.max(0, Math.min(255, data[i] * 255)) : 0;
      const [r, gg, b] = (rgb && rgb(i)) || [g, g, g];
      img.data[i * 4] = r; img.data[i * 4 + 1] = gg; img.data[i * 4 + 2] = b; img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }, [n, data, rgb]);
  return (
    <figure className="glab-pix" style={{ maxWidth: size }}>
      <div><canvas ref={ref} width={n} height={n} role="img" aria-label={label} />{children}</div>
      <figcaption><Rich text={label} /></figcaption>
    </figure>
  );
}

/* ---------- numbers ---------- */

export const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

// Seeded noise, so a model looks the same on every render.
export function rng(seed) {
  let s = seed >>> 0;
  const u = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return { u, n: () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()) };
}

// Double-gamma haemodynamic response: peak ~5-6 s, undershoot ~15 s, normalised to 1.
const gammaPdf = (t, a) => { let g = 1; for (let i = 2; i < a; i++) g *= i; return t <= 0 ? 0 : (Math.pow(t, a - 1) * Math.exp(-t)) / g; };
export const hrf = (t) => (gammaPdf(t, 6) - gammaPdf(t, 16) / 6) / 0.1755;

// Axial head slice: 0 air, 1 scalp fat, 2 CSF, 3 gray matter, 4 white matter.
export function phantom(n) {
  const out = new Uint8Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = ((i + .5) / n - .5) * 2.1, y = ((j + .5) / n - .5) * 2.1;
    const r = Math.hypot(x / .78, y / .95), a = Math.atan2(y / .95, x / .78);
    let v = 0;
    if (r < 1) v = 1;
    if (r < .93) v = 0;              // skull: almost no signal
    if (r < .88) v = 2;
    const fold = .045 * Math.sin(17 * a) + .02 * Math.sin(29 * a + 1);
    if (r < .82 + fold) v = 3;
    if (r < .66 + fold * 1.7) v = 4;
    if (Math.abs(x) < .018 && r < .86 && Math.abs(y) > .38) v = 2; // midline fissure
    if (Math.hypot((Math.abs(x) - .24) / .1, (y - .04) / .15) < 1) v = 3; // deep nuclei
    if (Math.hypot((Math.abs(x) - .09 - .12 * Math.abs(y) ) / .055, y / .34) < 1) v = 2; // ventricles
    out[j * n + i] = v;
  }
  return out;
}

