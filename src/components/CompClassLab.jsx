import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Slider, Stats, C, range, rng } from "./labKit";
import { Plane, Arrow, shade, boundary, num, ON, OFF } from "./CompPlane";

/* Regularisation with two weights, and the binary perceptron. All data are simulated. */

/* ---------------------------------------------------------------- ridge regression with two weights */

const TRUE = [1, .5];
const solve2 = (a, b, d, u, v) => { const D = a * d - b * b; return Math.abs(D) < 1e-9 ? [0, 0] : [(d * u - b * v) / D, (a * v - b * u) / D]; };
export function RidgeTwo() {
  const [rho, setRho] = useState(.95);
  const [l, setL] = useState(0);
  const [seed, setSeed] = useState(1);
  const lam = l ? 10 ** ((l - 21) / 10) : 0;
  const sets = useMemo(() => { const r = rng(seed * 71 + 3); return Array.from({ length: 30 }, () => { let a = 0, b = 0, d = 0, u = 0, v = 0; const n = 8; for (let i = 0; i < n; i++) { const x = r.n(), y = rho * x + Math.sqrt(1 - rho * rho) * r.n(), t = TRUE[0] * x + TRUE[1] * y + .6 * r.n(); a += x * x / n; b += x * y / n; d += y * y / n; u += x * t / n; v += y * t / n; } return [a, b, d, u, v]; }); }, [rho, seed]);
  const sol = sets.map(([a, b, d, u, v]) => solve2(a + lam, b, d + lam, u, v));
  const u = [TRUE[0] + rho * TRUE[1], rho * TRUE[0] + TRUE[1]], best = solve2(1 + lam, rho, 1 + lam, ...u);
  const rms = Math.sqrt(sol.reduce((s, w) => s + (w[0] - TRUE[0]) ** 2 + (w[1] - TRUE[1]) ** 2, 0) / sol.length);
  const loss = (x, y) => { const p = x - best[0], q = y - best[1]; return .5 * ((1 + lam) * (p * p + q * q) + 2 * rho * p * q); };
  return (
    <>
      <div className="glab-controls">
        <Slider label="עוצמת העונש λ" value={l} min={0} max={30} onChange={setL} show={lam ? lam.toFixed(2) : "0"} />
        <Slider label="המתאם בין שני הקלטים" value={rho} min={0} max={.98} step={.01} onChange={setRho} show={rho.toFixed(2)} />
        <div className="glab-actions"><button type="button" onClick={() => setSeed(seed + 1)}>לדגום שוב</button></div>
      </div>
      <Plane x={[-3, 4]} y={[-3, 4]} paint={(x, y) => shade(Math.sqrt(loss(x, y) / 14), 14)} deps={[rho, lam]} ticksX={[-2, 0, 2, 4]} xLabel="w₁" yLabel="w₂" desc="קווי הגובה של פונקציית ההפסד, ופתרונות משלושים דגימות">
        {(X, Y) => <>
          {sol.map(([a, b], i) => <circle key={i} cx={X(a)} cy={Y(b)} r="4" fill={C.orange} stroke="#fff" strokeWidth="1" />)}
          <path d={`M${X(TRUE[0]) - 8},${Y(TRUE[1])}h16M${X(TRUE[0])},${Y(TRUE[1]) - 8}v16`} stroke="#163c2b" strokeWidth="3.5" />
        </>}
      </Plane>
      <Stats items={[["λ", lam ? lam.toFixed(2) : "0 (OLS)"], ["המרחק הטיפוסי מהמשקלים האמיתיים", rms.toFixed(2)]]} />
      <Note tone={lam === 0 && rho > .8 ? "warn" : undefined}><Rich text={lam === 0 ? (rho > .8 ? "כל נקודה כתומה היא פתרון ממדגם אחר. הקלטים כמעט זהים, ולכן התחתית היא **תעלה**, והפתרון קופץ לאורכה." : "הקלטים שונים זה מזה, והפתרון יציב יותר גם בלי רגולריזציה.") : lam > 2 ? "העונש חזק מדי: כל הפתרונות יציבים, אבל **נמשכים לאפס** ורחוקים מהמשקלים האמיתיים (הצלב)." : "העונש הופך את התעלה ל**קערה**. הפתרונות מתכנסים זה לזה, במחיר הסטה קטנה לכיוון האפס."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- which side of the line? */

const ANIMALS = [[-.6, 3.2, 1], [.4, 2.4, 1], [1.4, 2.1, 1], [2.4, .9, 1], [3.6, .9, 1], [-1.8, 2.6, 1], [1.2, -.2, 1], [3, -1.2, 1], [-2.6, .8, -1], [-1.6, .3, -1], [-2.4, -.5, -1], [-.4, -1, -1], [-1.2, -1.7, -1], [1, -1.5, -1], [-2.6, -2.2, -1], [.9, -2.7, -1]];
export function Classify() {
  const [w, setW] = useState([2, 3]);
  const [b, setB] = useState(0);
  const [x, setX] = useState([2, 1]);
  const [mode, setMode] = useState("x");
  const s = w[0] * x[0] + w[1] * x[1] + b, line = boundary(w[0], w[1], b);
  const wrong = ANIMALS.filter(([p, q, y]) => y * (w[0] * p + w[1] * q + b) <= 0).length;
  const ang = Math.hypot(...w) * Math.hypot(...x) > .01 ? Math.acos(Math.max(-1, Math.min(1, (w[0] * x[0] + w[1] * x[1]) / Math.hypot(...w) / Math.hypot(...x)))) * 180 / Math.PI : 0;
  const snap = v => Math.round(v * 2) / 2;
  return (
    <>
      <div className="glab-controls">
        <Seg label="לחיצה על המפה מזיזה את" value={mode} onChange={setMode} options={[{ value: "x", label: "הדוגמה $\\vec x$" }, { value: "w", label: "המשקלים $\\vec w$" }]} />
        <Slider label="ההטיה b" value={b} min={-6} max={6} step={.5} onChange={setB} show={num(b, 1)} />
      </div>
      <Plane x={[-4, 4]} y={[-4, 4]} paint={(p, q) => (w[0] * p + w[1] * q + b > 0 ? ON : OFF)} deps={[w[0], w[1], b]} ticksX={[-4, -2, 0, 2, 4]} xLabel="x₁: friendliness" yLabel="x₂: size" desc="מישור הקלטים, גבול ההחלטה ווקטור המשקלים" onPick={(p, q) => (mode === "x" ? setX([snap(p), snap(q)]) : setW([snap(p), snap(q)]))}>
        {(X, Y) => <>
          {ANIMALS.map(([p, q, y], i) => y > 0 ? <circle key={i} cx={X(p)} cy={Y(q)} r="6" fill={C.blue} stroke="#fff" strokeWidth="1.5" /> : <rect key={i} x={X(p) - 5.5} y={Y(q) - 5.5} width="11" height="11" fill={C.orange} stroke="#fff" strokeWidth="1.5" />)}
          {line && <line x1={X(line[0][0])} y1={Y(line[0][1])} x2={X(line[1][0])} y2={Y(line[1][1])} stroke="#163c2b" strokeWidth="2.5" strokeDasharray="7 5" />}
          <Arrow from={[X(0), Y(0)]} to={[X(w[0]), Y(w[1])]} />
          <Arrow from={[X(0), Y(0)]} to={[X(x[0]), Y(x[1])]} color="orange" />
        </>}
      </Plane>
      <p className="clab-legend"><span><i style={{ background: C.blue, borderRadius: 9 }} />כלב (1)</span><span><i style={{ background: C.orange }} />חתול (−1)</span><span><i style={{ background: "#163c2b", height: 3 }} />המשקלים</span><span><i style={{ background: "#d9541a", height: 3 }} />הדוגמה שלך</span></p>
      <Stats items={[[b ? "$\\vec w\\cdot\\vec x+b$" : "$\\vec w\\cdot\\vec x$", num(s)], ["הזווית ביניהם", `${ang.toFixed(0)}°`], ["הסיווג", s > 0 ? "1: כלב" : s < 0 ? "−1: חתול" : "0: על הגבול"], ["טעויות בכל החיות", `${wrong} מתוך 16`, wrong ? undefined : "good"]]} />
      <Note><Rich text={b ? "ההטיה **מזיזה** את הגבול במקביל, בלי לסובב אותו. עכשיו הזווית לבדה כבר לא קובעת את הסיווג." : s === 0 ? "בדיוק על הגבול: הזווית היא 90 מעלות, והמכפלה אפס." : "בלי הטיה: זווית **קטנה מ־90°** נותנת 1, וזווית גדולה ממנה נותנת $-1$. אורך החצים לא משנה."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- perceptron learning, one example at a time */

const SETS = {
  far: { label: "רחוקות מהגבול", pts: [[2, 2.6, 1], [3, 1.6, 1], [1, 3.2, 1], [3.2, 3, 1], [-2.4, -1.8, -1], [-3.2, -2.6, -1], [-1.2, -3, -1], [-3, -.8, -1]] },
  near: { label: "דוגמה אחת קרובה לגבול", pts: [[2, 2.6, 1], [3.4, -1.1, 1], [1, 3.2, 1], [3.2, 3, 1], [-2.4, 1.5, -1], [-3.2, -2.6, -1], [-1.2, -3, -1], [2.6, -1.5, -1]] },
  mixed: { label: "לא ניתנות להפרדה", pts: [[2, 2.6, 1], [3, .6, 1], [1, 3.2, 1], [-2, -1, 1], [-2.4, 1, -1], [-3.2, -2.6, -1], [-1.2, -3, -1], [2, 1.2, -1]] }
};
const FIVE = [[-2, 1, -1], [-1, 0, -1], [0, -1, -1], [1, 0, 1], [0, 1, 1]];
const TUTORIAL = {
  five: { label: "חמש הדוגמאות", pts: FIVE },
  six: { label: "ועוד $\\vec x^{\\,6}$", pts: [...FIVE, [-.5, 1, -1]] },
  seven: { label: "ועוד $\\vec x^{\\,7}$", pts: [...FIVE, [-.5, 1, -1], [0, -2, 1]] }
};
const START = { w: [-2, 2], i: 0, updates: 0, clean: 0, last: null };
const stepP = (s, pts, eta) => {
  const [p, q, y] = pts[s.i % pts.length], z = s.w[0] * p + s.w[1] * q, bad = y * z <= 0;
  const w = bad ? [s.w[0] + eta * y * p, s.w[1] + eta * y * q] : s.w;
  return { w, i: s.i + 1, updates: s.updates + (bad ? 1 : 0), clean: bad ? 0 : s.clean + 1, last: { p, q, y, z, bad, from: s.w } };
};
export function PercepLearn({ tutorial = false }) {
  const sets = tutorial ? TUTORIAL : SETS, start = tutorial ? { ...START, w: [1, 1] } : START, lim = tutorial ? 2.5 : 4;
  const [k, setK] = useState(tutorial ? "six" : "far");
  const [eta, setEta] = useState(tutorial ? .3 : .5);
  const [s, setS] = useState(start);
  const pts = sets[k].pts, done = s.clean >= pts.length;
  const run = n => { let t = s; for (let i = 0; i < n && t.clean < pts.length; i++) t = stepP(t, pts, eta); setS(t); };
  const wrong = pts.filter(([p, q, y]) => y * (s.w[0] * p + s.w[1] * q) <= 0).length;
  const line = boundary(...s.w, 0), L = s.last, big = Math.max(1, Math.hypot(...s.w) / (lim * .9));
  return (
    <>
      <div className="glab-controls">
        <Seg label="הדוגמאות" value={k} onChange={v => { setK(v); setS(start); }} options={Object.entries(sets).map(([value, v]) => ({ value, label: v.label }))} />
        <Slider label="קצב הלמידה η" value={eta} min={.1} max={1} step={.1} onChange={v => { setEta(v); setS(start); }} show={eta.toFixed(1)} />
      </div>
      <div className="glab-actions">
        <button type="button" disabled={done} onClick={() => run(1)}>דוגמה הבאה</button>
        <button type="button" disabled={done} onClick={() => run(200)}>להריץ 200 דוגמאות</button>
        <button type="button" disabled={!s.i} onClick={() => setS(start)}>מההתחלה</button>
      </div>
      <Plane x={[-lim, lim]} y={[-lim, lim]} paint={(p, q) => (s.w[0] * p + s.w[1] * q > 0 ? ON : OFF)} deps={s.w} ticksX={tutorial ? [-2, -1, 0, 1, 2] : [-4, -2, 0, 2, 4]} xLabel="x₁" yLabel="x₂" desc="הדוגמאות, גבול ההחלטה ווקטור המשקלים">
        {(X, Y) => <>
          {line && <line x1={X(line[0][0])} y1={Y(line[0][1])} x2={X(line[1][0])} y2={Y(line[1][1])} stroke="#163c2b" strokeWidth="2.5" strokeDasharray="7 5" />}
          {L && <circle cx={X(L.p)} cy={Y(L.q)} r="13" fill="none" stroke={L.bad ? C.red : C.aqua} strokeWidth="3" />}
          {pts.map(([p, q, y], i) => y > 0 ? <circle key={i} cx={X(p)} cy={Y(q)} r="6.5" fill={C.blue} stroke="#fff" strokeWidth="1.5" /> : <rect key={i} x={X(p) - 6} y={Y(q) - 6} width="12" height="12" fill={C.orange} stroke="#fff" strokeWidth="1.5" />)}
          {L?.bad && <line x1={X(0)} y1={Y(0)} x2={X(L.from[0] / big)} y2={Y(L.from[1] / big)} stroke="#8a9a92" strokeWidth="2" strokeDasharray="3 3" />}
          <Arrow from={[X(0), Y(0)]} to={[X(s.w[0] / big), Y(s.w[1] / big)]} />
        </>}
      </Plane>
      <p className="clab-legend"><span><i style={{ background: C.blue, borderRadius: 9 }} /><Rich text="$y_0=1$" /></span><span><i style={{ background: C.orange }} /><Rich text="$y_0=-1$" /></span></p>
      <Stats items={[["דוגמאות שהוצגו", String(s.i)], ["עדכונים", String(s.updates)], ["$\\vec w$", `(${num(s.w[0])}, ${num(s.w[1])})`], ["טעויות כרגע", `${wrong} מתוך ${pts.length}`, wrong ? undefined : "good"]]} />
      <Note tone={done ? "good" : s.i >= 190 ? "warn" : undefined}><Rich text={done ? `**נעצר:** כל הדוגמאות מסווגות נכון, אחרי ${s.updates} עדכונים.` : s.i >= 190 ? "**לא נעצר, ולא ייעצר.** אין קו ישר שמפריד בין הקבוצות, ולכן תמיד תישאר טעות שתזיז את המשקלים." : !L ? "לחצי ״דוגמה הבאה״. אם הסיווג נכון, כלום לא קורה." : L.bad ? `טעות: $\\vec w\\cdot\\vec x=${L.z.toFixed(2)}$, אבל $y_0=${L.y}$. ${L.y > 0 ? "**מוסיפים** למשקלים $\\eta\\vec x$, והחץ מסתובב לעבר הדוגמה." : "**מחסירים** $\\eta\\vec x$, והחץ מתרחק מהדוגמה."}` : "הסיווג נכון, ולכן המשקלים לא משתנים."} /></Note>
    </>
  );
}
