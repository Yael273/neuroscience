import React, { useMemo, useState } from "react";
import { Rich, Seg, Slider, Note, Stats, C, Plot, range, rng } from "./labKit";
import { Plane, Arrow, num, shade } from "./CompPlane";

/* Interactive models for the semester's online drill exercises
 * ("stack" exercises) in introduction to computation and cognition. */

const fx = (v, d = 2) => num(v, d);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);

const Tbl = ({ head, rows, label }) => (
  <div style={{ overflowX: "auto" }}>
    <table className="alab-table clab-table" aria-label={label}>
      <thead><tr>{head.map((h, i) => <th key={i}><Rich text={h} /></th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={j === 0 ? "is-mark" : undefined}><bdi><Rich text={String(c)} /></bdi></td>)}</tr>)}</tbody>
    </table>
  </div>
);

// One bar, rounded only at the data end, anchored on the baseline.
const barPath = (x, w, yTop, yBase, r = 4) => {
  const h = Math.abs(yBase - yTop), rr = Math.max(0, Math.min(r, w / 2, h));
  const s = yTop < yBase ? 1 : -1;
  return `M${x},${yBase} L${x},${yTop + s * rr} Q${x},${yTop} ${x + rr},${yTop} L${x + w - rr},${yTop} Q${x + w},${yTop} ${x + w},${yTop + s * rr} L${x + w},${yBase} Z`;
};

/* items: [{ label, value, color, note }] */
function Bars({ items, lo, hi, height = 158, d = 2, label, suffix = "", rule }) {
  const W = 420, L = 12, R = 12, T = 20, B = 36;
  const n = items.length, w = (W - L - R) / n;
  const Y = v => T + ((hi - Math.max(lo, Math.min(hi, v))) / (hi - lo)) * (height - T - B);
  const zero = Y(Math.max(lo, Math.min(hi, 0)));
  return (
    <figure className="glab-plot" dir="ltr">
      <svg viewBox={`0 0 ${W} ${height}`} role="img" aria-label={label}>
        <line x1={L} x2={W - R} y1={zero} y2={zero} stroke="#aebbb4" />
        {rule != null && <line x1={L} x2={W - R} y1={Y(rule.value)} y2={Y(rule.value)} stroke="#163c2b" strokeDasharray="4 4" />}
        {rule != null && rule.label && <text x={W - R - 2} y={Y(rule.value) - 5} textAnchor="end" className="glab-mark">{rule.label}</text>}
        {items.map((it, i) => {
          const x = L + i * w + 13, bw = w - 26, y = Y(it.value);
          return (
            <g key={i}>
              <path d={barPath(x, bw, y, zero)} fill={it.color} stroke="#fff" strokeWidth="2" />
              <text x={x + bw / 2} y={it.value >= 0 ? Math.min(y, zero) - 6 : Math.max(y, zero) + 14} textAnchor="middle" className="glab-mark">{fx(it.value, d) + suffix}</text>
              <text x={x + bw / 2} y={height - 12} textAnchor="middle" className="glab-tick">{it.label}</text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}

/* ====== 1. stack 2, parts 1-3: partial derivatives and the directional derivative ====== */
const fXY = (x, y) => Math.exp(x * x * y) + Math.sin(3 * x);
const GX = 3 * Math.cos(3), GY = 1;             // the gradient at (1, 0)
const GN = Math.hypot(GX, GY);

export function DirDeriv() {
  const [k, setK] = useState(-0.5);             // the slope of the step: dy = k * dx
  const ux = 1 / Math.hypot(1, k), uy = k / Math.hypot(1, k);
  const rate = GX * ux + GY * uy;
  const kBest = GY / GX;                        // the direction (1, k) closest to the gradient line
  const curve = useMemo(() => range(-3, 3, 240).map(v => {
    const n = Math.hypot(1, v);
    return [v, (GX + GY * v) / n];
  }), []);
  return (
    <>
      <div className="glab-controls">
        <Slider label="היחס בין הצעדים: כמה y זז על כל יחידה של x" value={k} min={-3} max={3} step={0.05} onChange={setK} show={fx(k, 2)} />
      </div>
      <div className="glab-actions">
        <button type="button" onClick={() => setK(-0.5)}>נתוני התרגיל</button>
        <button type="button" onClick={() => setK(Math.round(kBest / 0.05) * 0.05)}>הכיוון התלול ביותר</button>
        <button type="button" onClick={() => setK(Math.round(-GX / GY / 0.05) * 0.05)}>הכיוון שבו שום דבר לא משתנה</button>
      </div>
      <Plane x={[0.7, 1.3]} y={[-0.3, 0.3]} ticksX={[0.7, 0.85, 1, 1.15, 1.3]} ticksY={[-0.3, -0.15, 0, 0.15, 0.3]}
        xLabel="x" yLabel="y" deps={[]} desc="מפת הגבהים של הפונקציה סביב הנקודה, עם וקטור הגרדיאנט ווקטור הכיוון"
        paint={(x, y) => shade((fXY(x, y) + 0.1) / 2.7, 14)}>
        {(X, Y) => (
          <>
            <Arrow from={[X(1), Y(0)]} to={[X(1 + 0.055 * GX / GN), Y(0 + 0.055 * GY / GN)]} color="blue" />
            <Arrow from={[X(1), Y(0)]} to={[X(1 + 0.055 * ux), Y(0 + 0.055 * uy)]} color="orange" />
            <circle cx={X(1)} cy={Y(0)} r="4.5" fill="#163c2b" stroke="#fff" strokeWidth="1.5" />
            <text x={X(1) + 8} y={Y(0) + 22} className="glab-mark">(1, 0)</text>
          </>
        )}
      </Plane>
      <p className="glab-readout" aria-hidden="true"><span><i style={{ background: C.blue }} />הגרדיאנט</span><span><i style={{ background: C.orange }} />הכיוון שנבחר</span></p>
      <Plot height={200} x={[-3, 3]} y={[-3.4, 1.6]} xTicks={[-3, -2, -1, 0, 1, 2, 3]} yTicks={[-3, -2, -1, 0, 1]}
        xLabel="היחס בין הצעדים" yLabel="קצב השינוי"
        marks={[{ x: k, label: "הכיוון שנבחר", color: C.orange }, { y: -GN, label: "מינוס אורך הגרדיאנט", color: C.gray }]}
        series={[{ name: "קצב השינוי", color: C.blue, pts: curve }]} desc="קצב השינוי כפונקציה של יחס הצעדים" />
      <Stats items={[
        ["הנגזרת לפי x", fx(GX, 2)],
        ["הנגזרת לפי y", fx(GY, 2)],
        ["הווקטור המנורמל", `(${fx(ux, 3)}, ${fx(uy, 3)})`],
        ["קצב השינוי", fx(rate, 3), rate < 0 ? "warn" : "good"],
        ["אורך הגרדיאנט", fx(GN, 3)]
      ]} />
      <Note tone={Math.abs(rate + GN) < 0.05 ? "good" : undefined}>
        <Rich text={Math.abs(rate + GN) < 0.05
          ? "זה הכיוון של **הירידה התלולה ביותר**: קצב השינוי שווה בדיוק למינוס אורך הגרדיאנט. אי אפשר לרדת מהר יותר."
          : Math.abs(rate) < 0.05
            ? "הכיוון הזה **מאונך לגרדיאנט** — הוא זז לאורך קו גובה, והפונקציה כמעט לא משתנה."
            : `קצב השינוי הוא ${fx(rate, 3)}. הכיוון של התרגיל (יחס $-0.5$) כמעט זהה לכיוון הירידה התלולה ביותר — ולכן הקצב שלו כל כך קרוב למינוס אורך הגרדיאנט.`} />
      </Note>
    </>
  );
}

/* ====== 2. stack 2, part 4: the analytic least-squares solution ====== */
const NX = [[1, 4], [3, 2], [5, 1], [1, -3]], NY = [-7, -1, 3, 7];
const errOf = (w1, w2) => 0.5 * NX.reduce((a, x, i) => a + (x[0] * w1 + x[1] * w2 - NY[i]) ** 2, 0);

export function NormalEq() {
  const [w1, setW1] = useState(0), [w2, setW2] = useState(0);
  const E = errOf(w1, w2), at = Math.abs(w1 - 1) < 0.05 && Math.abs(w2 + 2) < 0.05;
  return (
    <>
      <div className="glab-controls">
        <Slider label="המשקל הראשון" value={w1} min={-2} max={4} step={0.1} onChange={setW1} show={fx(w1, 1)} />
        <Slider label="המשקל השני" value={w2} min={-5} max={1} step={0.1} onChange={setW2} show={fx(w2, 1)} />
      </div>
      <div className="glab-actions">
        <button type="button" onClick={() => { setW1(1); setW2(-2); }}>הפתרון האנליטי</button>
        <button type="button" onClick={() => { setW1(0); setW2(0); }}>מהתחלה</button>
      </div>
      <Plane x={[-2, 4]} y={[-5, 1]} ticksX={[-2, -1, 0, 1, 2, 3, 4]} ticksY={[-5, -4, -3, -2, -1, 0, 1]}
        xLabel="w1" yLabel="w2" deps={[]} desc="מפת השגיאה הריבועית במישור המשקלים, עם המינימום היחיד"
        paint={(a, b) => shade(Math.sqrt(errOf(a, b) / 190), 13)}>
        {(X, Y) => (
          <>
            <circle cx={X(1)} cy={Y(-2)} r="6" fill="none" stroke="#d9541a" strokeWidth="2.5" />
            <circle cx={X(w1)} cy={Y(w2)} r="5" fill="#257de0" stroke="#fff" strokeWidth="2" />
          </>
        )}
      </Plane>
      <Tbl head={["דוגמה", "הקלט", "הניבוי", "המטרה", "השארית"]} label="הניבוי של כל דוגמה"
        rows={NX.map((x, i) => {
          const yh = x[0] * w1 + x[1] * w2;
          return [`#${i + 1}`, `(${x[0]}, ${x[1]})`, fx(yh, 2), String(NY[i]), fx(yh - NY[i], 2)];
        })} />
      <Stats items={[
        ["השגיאה הריבועית", fx(E, 3), at ? "good" : "warn"],
        ["הפתרון האנליטי", "(1, −2)"],
        ["מספר המשוואות", "4"],
        ["מספר הנעלמים", "2"]
      ]} />
      <Note tone={at ? "good" : undefined}>
        <Rich text={at
          ? "השגיאה היא **אפס בדיוק**, למרות שיש ארבע משוואות ורק שני נעלמים. זה אומר שהנתונים נוצרו בדיוק מהכלל $y_0 = x_1 - 2x_2$, בלי רעש."
          : "הזיזי את שני המחוונים וחפשי את התחתית של הקערה. הפתרון האנליטי מוצא אותה בחישוב אחד, בלי אף צעד של ירידה בגרדיאנט."} />
      </Note>
      <Note><Rich text={"המשוואות הנורמליות כאן הן $X^\\top X\\,\\vec w = X^\\top \\vec y_0$, כלומר $\\begin{pmatrix}36&12\\\\12&30\\end{pmatrix}\\vec w = \\begin{pmatrix}12\\\\-48\\end{pmatrix}$."} /></Note>
    </>
  );
}

/* ====== 3. stack 3 part 1: generalization error over a discrete input ====== */
export function GenDisc() {
  const [w, setW] = useState(0), [p, setP] = useState(0.75);
  const E = v => (1 - p) * 0.5 * (5 - v) ** 2 + p * 0.5 * (v - 3) ** 2;
  const wStar = 5 - 2 * p;
  const curve = useMemo(() => range(0, 7, 160).map(v => [v, E(v)]), [p]);
  const low = useMemo(() => range(0, 7, 160).map(v => [v, (1 - p) * 0.5 * (5 - v) ** 2]), [p]);
  const high = useMemo(() => range(0, 7, 160).map(v => [v, p * 0.5 * (v - 3) ** 2]), [p]);
  return (
    <>
      <div className="glab-controls">
        <Slider label="המשקל w" value={w} min={0} max={7} step={0.05} onChange={setW} show={fx(w, 2)} />
        <Slider label="ההסתברות שהקלט יהיה 1" value={p} min={0} max={1} step={0.05} onChange={setP} show={fx(p, 2)} />
      </div>
      <div className="glab-actions">
        <button type="button" onClick={() => { setP(0.75); setW(3.5); }}>נתוני התרגיל, בפתרון</button>
        <button type="button" onClick={() => setW(wStar)}>קפצי למינימום</button>
        <button type="button" onClick={() => { setP(0.75); setW(0); }}>מהתחלה</button>
      </div>
      <Plot height={220} x={[0, 7]} y={[0, 9]} xTicks={[0, 1, 2, 3, 4, 5, 6, 7]} yTicks={[0, 2, 4, 6, 8]}
        xLabel="w" yLabel="שגיאת ההכללה"
        marks={[{ x: w, label: "ה־w שנבחר", color: C.blue }, { x: wStar, label: "המינימום", color: C.ink, row: 1 }]}
        series={[
          { name: "שגיאת ההכללה", color: C.blue, pts: curve },
          { name: "החלק של הקלט 1−", color: C.orange, pts: low, thin: true, dash: true },
          { name: "החלק של הקלט 1", color: C.aqua, pts: high, thin: true, dash: true }
        ]} desc="שגיאת ההכללה ושני החלקים שמרכיבים אותה" />
      <Plot height={190} x={[-1.6, 1.6]} y={[-7, 5]} xTicks={[-1.5, -1, -0.5, 0, 0.5, 1, 1.5]} yTicks={[-6, -4, -2, 0, 2, 4]}
        xLabel="x" yLabel="y"
        series={[
          { name: "המורה", color: C.orange, pts: [[-1.6, 4 * -1.6 - 1], [1.6, 4 * 1.6 - 1]] },
          { name: "התלמיד", color: C.blue, pts: [[-1.6, -1.6 * w], [1.6, 1.6 * w]] },
          { name: "", color: C.orange, dots: true, r: 6, pts: [[-1, -5], [1, 3]] }
        ]} desc="קו המורה מול קו התלמיד, ושתי נקודות הקלט היחידות" />
      <Stats items={[
        ["שגיאת ההכללה", fx(E(w), 3), Math.abs(w - wStar) < 0.06 ? "good" : "warn"],
        ["המשקל האופטימלי", fx(wStar, 2)],
        ["השארית בקלט 1−", fx(-w + 5, 2)],
        ["השארית בקלט 1", fx(w - 3, 2)],
        ["השגיאה המינימלית", fx(E(wStar), 3)]
      ]} />
      <Note><Rich text={"קו התלמיד **חייב לעבור דרך הראשית** — אין לו היסט. הוא לא יכול לפגוע בשתי הנקודות יחד, ולכן המינימום הוא פשרה: $w^* = 5 - 2p$. הזיזי את ההסתברות וראי איך המינימום נע בין 3 (רק הקלט החיובי) ל־5 (רק השלילי)."} /></Note>
    </>
  );
}

/* ====== 4. stack 3 part 2: generalization error as an integral ====== */
export function GenInt() {
  const [a, setA] = useState(6), [b, setB] = useState(-2);
  const err = useMemo(() => {
    let s = 0; const n = 4000;
    for (let i = 0; i < n; i++) { const x = ((i + 0.5) * 2) / n; s += (a * x + b - 3 * x * x) ** 2 * (2 / n); }
    return s / 2;
  }, [a, b]);
  const best = Math.abs(a - 6) < 0.06 && Math.abs(b + 2) < 0.06;
  const sq = useMemo(() => range(0, 2, 120).map(x => [x, (a * x + b - 3 * x * x) ** 2]), [a, b]);
  return (
    <>
      <div className="glab-controls">
        <Slider label="השיפוע של התלמיד" value={a} min={0} max={10} step={0.1} onChange={setA} show={fx(a, 1)} />
        <Slider label="ההיסט של התלמיד" value={b} min={-6} max={3} step={0.1} onChange={setB} show={fx(b, 1)} />
      </div>
      <div className="glab-actions">
        <button type="button" onClick={() => { setA(6); setB(-2); }}>מה שהתלמיד למד</button>
        <button type="button" onClick={() => { setA(0); setB(0); }}>מהתחלה</button>
      </div>
      <Plot height={220} x={[0, 2]} y={[-6, 13]} xTicks={[0, 0.5, 1, 1.5, 2]} yTicks={[-6, -3, 0, 3, 6, 9, 12]}
        xLabel="x" yLabel="y"
        series={[
          { name: "המורה", color: C.orange, pts: range(0, 2, 120).map(x => [x, 3 * x * x]) },
          { name: "התלמיד", color: C.blue, pts: [[0, b], [2, 2 * a + b]] },
          { name: "ההפרש בריבוע", color: C.aqua, pts: sq, thin: true, dash: true }
        ]} desc="פונקציית המורה, הקו שהתלמיד למד, וההפרש ביניהם בריבוע" />
      <Stats items={[
        ["שגיאת ההכללה", fx(err, 3), best ? "good" : "warn"],
        ["הקו הלינארי הטוב ביותר", "6x − 2"],
        ["השגיאה שלו", "0.8"],
        ["צפיפות ההסתברות", "0.5"]
      ]} />
      <Note tone={best ? "good" : undefined}>
        <Rich text={best
          ? "זה **הקו הלינארי הטוב ביותר שקיים** עבור הפרבולה הזו בתחום הזה. השגיאה $4/5$ שנשארה היא לא כישלון של האימון — היא הגבול של המודל עצמו. קו ישר פשוט לא יכול להיות פרבולה."
          : "הזיזי את השיפוע ואת ההיסט וחפשי את השגיאה הקטנה ביותר. היא נעצרת ב־0.8 ולא יורדת לאפס."} />
      </Note>
      <Note><Rich text={"שימי לב מאיפה בא ה־$\\tfrac12$ שבתשובה: זו **צפיפות ההסתברות** $f(x) = \\tfrac{1}{b-a} = \\tfrac12$, ולא חצי שמגיע מהגדרת השגיאה. כאן השגיאה מוגדרת בלי חצי."} /></Note>
    </>
  );
}

/* ====== 5. stack 5: softmax, cross-entropy and its gradient ====== */
const CLS = [C.blue, C.orange, C.aqua];
export function SoftCe() {
  const [z, setZ] = useState([0, Math.log(2), Math.log(7)]);
  const [j, setJ] = useState(1);
  const ex = z.map(Math.exp), S = ex.reduce((m, v) => m + v, 0), yh = ex.map(v => v / S);
  const ce = -Math.log(yh[j]), grad = yh.map((v, i) => v - (i === j ? 1 : 0));
  const set = (i, v) => setZ(z.map((o, k) => (k === i ? v : o)));
  const names = ["מחלקה 1", "מחלקה 2", "מחלקה 3"];
  return (
    <>
      <div className="glab-controls">
        {z.map((v, i) => <Slider key={i} label={`הפלט הגולמי ${i + 1}`} value={v} min={-3} max={3} step={0.05} onChange={x => set(i, x)} show={fx(v, 2)} />)}
      </div>
      <Seg label="המחלקה האמיתית" value={j} onChange={setJ} options={names.map((n, i) => ({ value: i, label: n }))} />
      <div className="glab-actions">
        <button type="button" onClick={() => { setZ([0, Math.log(2), Math.log(7)]); setJ(1); }}>נתוני התרגיל</button>
        <button type="button" onClick={() => setZ([0, 0, 0])}>הכול שווה</button>
      </div>
      <Bars label="ההסתברויות אחרי softmax" lo={0} hi={1} d={3}
        items={yh.map((v, i) => ({ label: names[i] + (i === j ? " ✓" : ""), value: v, color: CLS[i] }))} />
      <Bars label="הגרדיאנט לפי הפלטים הגולמיים" lo={-1} hi={1} d={3}
        items={grad.map((v, i) => ({ label: names[i], value: v, color: CLS[i] }))} />
      <Stats items={[
        ["המחלקה שהמודל בוחר", names[yh.indexOf(Math.max(...yh))]],
        ["ההסתברות של המחלקה הנכונה", fx(yh[j], 3)],
        ["האנטרופיה הצולבת", fx(ce, 3), ce < 0.4 ? "good" : "warn"],
        ["סכום הגרדיאנט", fx(grad.reduce((m, v) => m + v, 0), 3)]
      ]} />
      <Note><Rich text={"הגרדיאנט הוא **תמיד** $\\hat y_i - \\delta_{ij}$: ההסתברות שהמודל נתן, פחות 1 במקום של המחלקה האמיתית בלבד. הסכום שלו הוא אפס תמיד — מה שמוריד ממחלקה אחת עולה לאחרות."} /></Note>
      <Note tone={ce < 0.4 ? "good" : "warn"}>
        <Rich text={ce < 0.4
          ? "המודל בטוח במחלקה הנכונה, ולכן ההפסד קטן והגרדיאנט כמעט מתאפס."
          : `ההפסד הוא ${fx(ce, 3)}. הוא תלוי **רק** בהסתברות שניתנה למחלקה האמיתית — הווקטור one-hot מאפס את כל שאר האיברים בסכום.`} />
      </Note>
    </>
  );
}

/* ====== 6. stack 8: covariance, eigenvalues, how many components, reconstruction ====== */
const PX = [[8, 5, 5], [4, 9, 3], [0, -3, 3], [-4, 1, 5]];
const MU = [2, 3, 4], LAM = [128 / 3, 32 / 3, 4 / 3], LTOT = LAM[0] + LAM[1] + LAM[2];
const U = [[1 / Math.SQRT2, 1 / Math.SQRT2, 0], [1 / Math.SQRT2, -1 / Math.SQRT2, 0], [0, 0, 1]];

export function PcaVar() {
  const [thr, setThr] = useState(90);
  const [xt, setXt] = useState([5, 6, 5]);
  const cum = LAM.map((_, i) => (100 * LAM.slice(0, i + 1).reduce((m, v) => m + v, 0)) / LTOT);
  const K = cum.findIndex(v => v >= thr - 1e-9) + 1;
  const xc = xt.map((v, j) => v - MU[j]);
  const z = U.map(u => dot(xc, u));
  const xh = MU.map((m, j) => m + z.slice(0, K).reduce((s, zi, i) => s + zi * U[i][j], 0));
  const eps = 0.5 * xt.reduce((a, v, j) => a + (v - xh[j]) ** 2, 0);
  const set = (i, v) => setXt(xt.map((o, k) => (k === i ? v : o)));
  return (
    <>
      <div className="glab-controls">
        <Slider label="כמה מהשונות לשמר, באחוזים" value={thr} min={50} max={100} step={1} onChange={setThr} show={thr + "%"} />
        {xt.map((v, i) => <Slider key={i} label={`דוגמת המבחן, רכיב ${i + 1}`} value={v} min={-6} max={12} step={0.5} onChange={x => set(i, x)} show={fx(v, 1)} />)}
      </div>
      <div className="glab-actions">
        <button type="button" onClick={() => { setThr(90); setXt([5, 6, 5]); }}>נתוני התרגיל</button>
      </div>
      <Bars label="אחוז השונות המצטבר" lo={0} hi={100} d={1} suffix="%" rule={{ value: thr, label: `${thr}%` }}
        items={cum.map((v, i) => ({ label: `עד רכיב ${i + 1}`, value: v, color: i < K ? CLS[i] : C.gray }))} />
      <Tbl head={["הרכיב", "הערך העצמי", "הווקטור העצמי", "אחוז השונות"]} label="הערכים העצמיים"
        rows={LAM.map((l, i) => [`${i + 1}`, `${[128, 32, 4][i]}/3 = ${fx(l, 2)}`,
          `(${U[i].map(v => fx(v, 3)).join(", ")})`, fx((100 * l) / LTOT, 2) + "%"])} />
      <Tbl head={["הגודל", "הערך"]} label="השחזור של דוגמת המבחן" rows={[
        ["הדוגמה המקורית", `(${xt.map(v => fx(v, 1)).join(", ")})`],
        ["אחרי חיסור הממוצע", `(${xc.map(v => fx(v, 1)).join(", ")})`],
        ["הקידוד המלא", `(${z.map(v => fx(v, 3)).join(", ")})`],
        [`הקידוד שנשמר (${K} רכיבים)`, `(${z.slice(0, K).map(v => fx(v, 3)).join(", ")})`],
        ["השחזור", `(${xh.map(v => fx(v, 3)).join(", ")})`]
      ]} />
      <Stats items={[
        ["מספר הרכיבים", String(K)],
        ["השונות שנשמרה", fx(cum[K - 1], 2) + "%"],
        ["שגיאת השחזור", fx(eps, 3), eps < 0.01 ? "good" : "warn"],
        ["הממוצע", "(2, 3, 4)"]
      ]} />
      <Note><Rich text={"הרכיב השלישי הוא $(0,0,1)$ והערך העצמי שלו הוא $4/3$ בלבד — ולכן הוא הראשון שנזרק. כל מה שהשחזור מפסיד הוא **הסטייה ברכיב השלישי**, וזה בדיוק מה ששגיאת השחזור מודדת."} /></Note>
      <Note tone={Math.abs(z[1]) < 0.01 ? "good" : undefined}>
        <Rich text={Math.abs(z[1]) < 0.01
          ? "לדוגמה הזו הקידוד השני יוצא **אפס**, ולכן רכיב אחד מספיק בשבילה בדיוק כמו שניים. בדיוק המקרה של התרגיל."
          : "שני הרכיבים הראשונים תופסים יחד 97.56% מהשונות. כדי לעבור 90% מספיקים שניים, וכדי לעבור 78% מספיק אחד."} />
      </Note>
    </>
  );
}

/* ====== 7. stack 9: two iterations of Sanger's rule ====== */
const SX = [1, 1, 0];
const sangerStep = (w1, w2, eta) => {
  const y1 = dot(w1, SX), y2 = dot(w2, SX);
  const r1 = SX.map((v, i) => v - y1 * w1[i]);
  const r2 = SX.map((v, i) => v - y1 * w1[i] - y2 * w2[i]);
  const xh = SX.map((_, i) => y1 * w1[i] + y2 * w2[i]);
  return {
    y1, y2, xh, eps: 0.5 * SX.reduce((a, v, i) => a + (v - xh[i]) ** 2, 0),
    n1: w1.map((v, i) => v + eta * y1 * r1[i]), n2: w2.map((v, i) => v + eta * y2 * r2[i])
  };
};

export function Sanger2() {
  const [eta, setEta] = useState(0.5);
  const [hist, setHist] = useState([{ w1: [1, 0, 0], w2: [1, 0, 0] }]);
  const cur = hist[hist.length - 1];
  const now = sangerStep(cur.w1, cur.w2, eta);
  const step = (k = 1) => setHist(h => {
    let { w1, w2 } = h[h.length - 1]; const add = [];
    for (let i = 0; i < k; i++) { const s = sangerStep(w1, w2, eta); w1 = s.n1; w2 = s.n2; add.push({ w1, w2 }); }
    return [...h, ...add];
  });
  const edge = (w, i, o) => {
    const x1 = 72, x2 = 234, ys = [48, 110, 172], yo = [84, 146];
    return <path key={`${o}-${i}`} d={`M${x1},${ys[i]} L${x2},${yo[o]}`} fill="none"
      stroke={o ? C.orange : C.blue} strokeWidth={0.8 + 4.2 * Math.min(1.2, Math.abs(w))}
      strokeDasharray={w < 0 ? "5 4" : undefined} opacity={Math.abs(w) < 0.02 ? 0.15 : 0.85} />;
  };
  return (
    <>
      <div className="glab-controls">
        <Slider label="קצב הלמידה" value={eta} min={0.05} max={0.9} step={0.05} onChange={setEta} show={fx(eta, 2)} />
      </div>
      <div className="glab-actions">
        <button type="button" onClick={() => step(1)}>איטרציה אחת</button>
        <button type="button" onClick={() => step(20)}>עשרים איטרציות</button>
        <button type="button" onClick={() => { setEta(0.5); setHist([{ w1: [1, 0, 0], w2: [1, 0, 0] }]); }}>מהתחלה</button>
      </div>
      <figure className="clab-wide" dir="ltr">
        <svg viewBox="0 0 306 220" role="img" aria-label="רשת סנגר: שלושה קלטים ושני נוירוני פלט, עובי הקו הוא גודל המשקל">
          {[0, 1, 2].map(i => edge(cur.w1[i], i, 0))}
          {[0, 1, 2].map(i => edge(cur.w2[i], i, 1))}
          {[48, 110, 172].map((y, i) => (
            <g key={i}>
              <circle cx={56} cy={y} r="17" fill="#eef5fd" stroke="#9fb3aa" strokeWidth="1.6" />
              <text x={56} y={y + 5} textAnchor="middle" className="glab-tick">{`x${i + 1}=${SX[i]}`}</text>
            </g>
          ))}
          {[84, 146].map((y, i) => (
            <g key={i}>
              <circle cx={250} cy={y} r="19" fill={i ? "#fdeee4" : "#eef5fd"} stroke={i ? "#d9541a" : "#257de0"} strokeWidth="2" />
              <text x={250} y={y + 5} textAnchor="middle" className="glab-tick">{`y${i + 1}`}</text>
              <text x={276} y={y + 5} className="glab-mark">{fx(i ? now.y2 : now.y1, 2)}</text>
            </g>
          ))}
        </svg>
      </figure>
      <Tbl head={["איטרציה", "וקטור המשקלים הראשון", "וקטור המשקלים השני"]} label="המשקלים לאורך האיטרציות"
        rows={hist.slice(-6).map((h, i) => [
          String(hist.length - Math.min(6, hist.length) + i),
          `[${h.w1.map(v => fx(v, 3)).join(", ")}]`,
          `[${h.w2.map(v => fx(v, 3)).join(", ")}]`
        ])} />
      <Stats items={[
        ["איטרציות שרצו", String(hist.length - 1)],
        ["הפלטים", `(${fx(now.y1, 3)}, ${fx(now.y2, 3)})`],
        ["השחזור", `(${now.xh.map(v => fx(v, 2)).join(", ")})`],
        ["שגיאת השחזור", fx(now.eps, 4), now.eps < 0.05 ? "good" : "warn"],
        ["אורך הווקטור הראשון", fx(Math.hypot(...cur.w1), 3)]
      ]} />
      <Note tone={now.eps < 0.05 ? "good" : undefined}>
        <Rich text={hist.length === 1
          ? "שני הנוירונים מתחילים **עם אותם משקלים בדיוק**. שימי לב מה קורה כבר באיטרציה הראשונה: הם מתפצלים, כי השני רואה את הקלט אחרי שהראשון כבר ״לקח״ את החלק שלו."
          : now.eps < 0.05
            ? `אחרי ${hist.length - 1} איטרציות שגיאת השחזור ירדה ל־${fx(now.eps, 4)}. הווקטור הראשון מתיישר לכיוון $(1,1,0)/\\sqrt2$, והשני מתכווץ לאפס — כי אחרי הרכיב הראשון כבר לא נשאר מה לתאר.`
            : `שגיאת השחזור כרגע היא ${fx(now.eps, 4)}. המשיכי ללחוץ וראי אותה יורדת.`} />
      </Note>
      <Note><Rich text={"ההבדל בין סנגר לאוג׳ה הוא **מה מחסרים**: הנוירון הראשון מחסר רק את עצמו, והשני מחסר גם את הראשון וגם את עצמו. זה מה שמכריח אותם לתאר כיוונים שונים."} /></Note>
    </>
  );
}

/* ====== 8. stack 10 part 1: the expected return of the two options ====== */
export function TdReturn() {
  const [p, setP] = useState(0.5), [day, setDay] = useState(-5);
  const gFix = -10 + (1 - p) * -10, gNo = 4 * day;
  const node = (x, y, i, tone) => (
    <g key={`${x}-${y}`}>
      <circle cx={x} cy={y} r="15" fill={tone} stroke="#9fb3aa" strokeWidth="1.6" />
      <text x={x} y={y + 5} textAnchor="middle" className="glab-tick">{`S${i}`}</text>
    </g>
  );
  const arrow = (x1, x2, y, label, dy = -8) => (
    <g key={`${x1}-${y}-${label}`}>
      <line x1={x1 + 16} x2={x2 - 18} y1={y} y2={y} stroke="#9fb3aa" strokeWidth="2" markerEnd="url(#stk-head)" />
      <text x={(x1 + x2) / 2} y={y + dy} textAnchor="middle" className="glab-mark">{label}</text>
    </g>
  );
  const xs = [38, 136, 234, 332, 430];
  return (
    <>
      <div className="glab-controls">
        <Slider label="הסיכוי שהתיקון יצליח כבר ביום הראשון" value={p} min={0} max={1} step={0.05} onChange={setP} show={fx(p, 2)} />
        <Slider label="הקנס היומי בלי תיקון" value={day} min={-12} max={0} step={0.5} onChange={setDay} show={fx(day, 1)} />
      </div>
      <div className="glab-actions">
        <button type="button" onClick={() => { setP(0.5); setDay(-5); }}>נתוני התרגיל</button>
      </div>
      <figure className="clab-wide" dir="ltr">
        <svg viewBox="0 0 470 230" role="img" aria-label="שני מסלולי המצבים: עם תיקון ובלי תיקון">
          <defs><marker id="stk-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10z" fill="#9fb3aa" /></marker></defs>
          <text x={8} y={18} className="glab-axis">option 1: fix</text>
          {xs.map((x, i) => node(x, 56, i, "#eef5fd"))}
          {arrow(xs[0], xs[1], 56, "R = −10")}
          <path d={`M${xs[1] + 16},50 Q${(xs[1] + xs[2]) / 2},20 ${xs[2] - 18},50`} fill="none" stroke="#9fb3aa" strokeWidth="2" markerEnd="url(#stk-head)" />
          <path d={`M${xs[1] + 16},62 Q${(xs[1] + xs[2]) / 2},92 ${xs[2] - 18},62`} fill="none" stroke="#9fb3aa" strokeWidth="2" markerEnd="url(#stk-head)" />
          <text x={(xs[1] + xs[2]) / 2} y={26} textAnchor="middle" className="glab-mark">{`P=${fx(p, 2)}, R=0`}</text>
          <text x={(xs[1] + xs[2]) / 2} y={104} textAnchor="middle" className="glab-mark">{`P=${fx(1 - p, 2)}, R=−10`}</text>
          {arrow(xs[2], xs[3], 56, "R = 0")}
          {arrow(xs[3], xs[4], 56, "R = 0")}
          <text x={8} y={146} className="glab-axis">option 2: no fix</text>
          {xs.map((x, i) => node(x, 186, i, "#fdeee4"))}
          {[0, 1, 2, 3].map(i => arrow(xs[i], xs[i + 1], 186, `R = ${fx(day, 1)}`))}
        </svg>
      </figure>
      <Bars label="תוחלת הגמול של שתי האפשרויות" lo={Math.min(-26, gFix, gNo)} hi={0} d={2}
        items={[{ label: "לתקן", value: gFix, color: C.blue }, { label: "לא לתקן", value: gNo, color: C.orange }]} />
      <Stats items={[
        ["תוחלת הגמול בתיקון", fx(gFix, 2), gFix >= gNo ? "good" : "warn"],
        ["תוחלת הגמול בלי תיקון", fx(gNo, 2), gNo > gFix ? "good" : "warn"],
        ["ההפרש", fx(gFix - gNo, 2)],
        ["ההחלטה", gFix >= gNo ? "לתקן" : "לא לתקן"]
      ]} />
      <Note><Rich text={"בחישוב הזה $\\gamma = 1$, ולכן תוחלת הגמול היא פשוט **סכום הגמולים הצפויים**, בלי שום הנחתה. בתיקון: $-10 + P\\cdot 0 + (1-P)\\cdot(-10)$."} /></Note>
      <Note tone={gFix >= gNo ? "good" : "warn"}>
        <Rich text={gFix >= gNo
          ? `עם הנתונים האלה כדאי לתקן: ${fx(gFix, 2)} מול ${fx(gNo, 2)}. שימי לב שכל עוד יש **סיכוי כלשהו** שהתיקון יצליח ביום הראשון, התיקון עדיף על ארבעה ימי קנס.`
          : `עם הנתונים האלה עדיף לא לתקן. הורידי את הקנס היומי וראי איפה ההחלטה מתהפכת.`} />
      </Note>
    </>
  );
}

/* ====== 9. stack 10 part 2: TD(0) over the two-day repair ====== */
export function TdFix() {
  const [eta, setEta] = useState(0.5);
  const [V, setV] = useState([0, 0, 0, 0]);
  const [log, setLog] = useState([]);
  const episode = (w, rs) => {
    const o = [...w];
    for (let s = 0; s < 4; s++) { const vn = s === 3 ? 0 : o[s + 1]; o[s] = o[s] + eta * (rs[s] + vn - o[s]); }
    return o;
  };
  const run = (list) => {
    let w = V; const add = [];
    for (const rs of list) { w = episode(w, rs); add.push(w[0]); }
    setV(w); setLog(l => [...l, ...add]);
  };
  const many = (n) => run(Array.from({ length: n }, () => (Math.random() < 0.5 ? [-10, 0, 0, 0] : [-10, -10, 0, 0])));
  const mean = log.length ? log.reduce((a, b) => a + b, 0) / log.length : 0;
  return (
    <>
      <div className="glab-controls">
        <Slider label="קצב הלמידה" value={eta} min={0.05} max={1} step={0.05} onChange={setEta} show={fx(eta, 2)} />
      </div>
      <div className="glab-actions">
        <button type="button" onClick={() => run([[-10, 0, 0, 0]])}>אפיזודה: התיקון הצליח</button>
        <button type="button" onClick={() => run([[-10, -10, 0, 0]])}>אפיזודה: התיקון נכשל</button>
        <button type="button" onClick={() => many(50)}>חמישים אפיזודות אקראיות</button>
        <button type="button" onClick={() => { setV([0, 0, 0, 0]); setLog([]); setEta(0.5); }}>מהתחלה</button>
      </div>
      <Bars label="הערך של כל מצב" lo={-20} hi={0} d={2}
        items={V.map((v, i) => ({ label: `S${i}`, value: v, color: i ? C.gray : C.blue }))} />
      {log.length > 1 && (
        <Plot height={190} x={[1, Math.max(4, log.length)]} y={[-22, 2]} yTicks={[-20, -15, -10, -5, 0]}
          xLabel="אפיזודה" yLabel="הערך של S0"
          marks={[{ y: -15, label: "the target: −15", color: C.orange }]}
          series={[{ name: "הערך של S0", color: C.blue, pts: log.map((v, i) => [i + 1, v]) },
          { name: "הממוצע שלו עד כה", color: C.aqua, pts: log.map((v, i) => [i + 1, log.slice(0, i + 1).reduce((a, b) => a + b, 0) / (i + 1)]), dash: true }]}
          desc="הערך של המצב הראשון לאורך האפיזודות" />
      )}
      <Stats items={[
        ["אפיזודות שרצו", String(log.length)],
        ["הערך של S0", fx(V[0], 3)],
        ["הממוצע שלו", log.length ? fx(mean, 3) : "—", Math.abs(mean + 15) < 1 && log.length > 10 ? "good" : "warn"],
        ["הערך שאליו זה מתכנס", "−15"]
      ]} />
      <Note><Rich text={"באפיזודה הראשונה רק $V(S_0)$ זז, כי כל שאר שגיאות ה־TD יוצאות אפס. בשנייה כבר גם $V(S_1)$ זז — **הגמול מחלחל אחורה מצב אחד בכל אפיזודה**."} /></Note>
      <Note tone={log.length > 10 ? "warn" : undefined}>
        <Rich text={log.length > 10
          ? "שימי לב שהקו הכחול **לא נעצר**: עם קצב למידה קבוע הערך מתנדנד לנצח. מה שמתכנס ל־15− הוא התוחלת שלו, כלומר הקו המקווקו. בדיוק אותו סיפור כמו בחיזוק חלקי ב־Rescorla–Wagner."
          : "הריצי קודם את שתי האפיזודות של התרגיל לפי הסדר: קודם ״התיקון הצליח״ ואחר כך ״התיקון נכשל״."} />
      </Note>
    </>
  );
}

/* ====== 10. stack 11 part 1: the two ways to update an action value ====== */
const SPICE = ["כמון", "זעפרן", "הל"];
export function QStep() {
  const [n0, setN0] = useState(4), [q0, setQ0] = useState(6), [R, setR] = useState(9), [eta, setEta] = useState(0.6);
  const [seed, setSeed] = useState(7);
  const qAvg = q0 + (R - q0) / (n0 + 1), qEta = q0 + eta * (R - q0);
  const sim = useMemo(() => {
    const g = rng(seed), T = 60, out = { mean: [], avg: [], eta: [] };
    let a = 0, e = 0;
    for (let t = 1; t <= T; t++) {
      const m = t <= 30 ? 3 : 8, r = m + 2 * g.n();
      a = a + (r - a) / t; e = t === 1 ? r : e + eta * (r - e);
      out.mean.push([t, m]); out.avg.push([t, a]); out.eta.push([t, e]);
    }
    return out;
  }, [seed, eta]);
  return (
    <>
      <div className="glab-controls">
        <Slider label="כמה פעמים התבלין כבר נבחר" value={n0} min={0} max={20} step={1} onChange={setN0} show={n0} />
        <Slider label="הערך המשוערך עד כה" value={q0} min={0} max={10} step={0.5} onChange={setQ0} show={fx(q0, 1)} />
        <Slider label="הגמול שהתקבל היום" value={R} min={0} max={10} step={0.5} onChange={setR} show={fx(R, 1)} />
        <Slider label="קצב הלמידה הקבוע" value={eta} min={0.05} max={1} step={0.05} onChange={setEta} show={fx(eta, 2)} />
      </div>
      <div className="glab-actions">
        <button type="button" onClick={() => { setN0(4); setQ0(6); setR(9); setEta(0.6); }}>נתוני התרגיל</button>
        <button type="button" onClick={() => setSeed(seed + 1)}>הגרילי גמולים מחדש</button>
      </div>
      <Bars label="שני העדכונים" lo={0} hi={11} d={2}
        items={[{ label: "לפני", value: q0, color: C.gray }, { label: "ממוצע פשוט", value: qAvg, color: C.blue }, { label: "צעד קבוע", value: qEta, color: C.orange }, { label: "הגמול", value: R, color: C.aqua }]} />
      <Stats items={[
        ["גודל הצעד בממוצע פשוט", `1/${n0 + 1} = ${fx(1 / (n0 + 1), 3)}`],
        ["אחרי ממוצע פשוט", fx(qAvg, 3)],
        ["אחרי צעד קבוע", fx(qEta, 3)],
        ["שגיאת הניבוי", fx(R - q0, 2)]
      ]} />
      <Note><Rich text={"שני העדכונים הם **אותה שורה בדיוק**, רק עם גודל צעד אחר: $Q \\leftarrow Q + \\text{step}\\,[R - Q]$. בממוצע פשוט הצעד הוא $1/n$ והוא מתכווץ עם הזמן; בצעד קבוע הוא נשאר $\\eta$ לנצח."} /></Note>
      <Plot height={215} x={[1, 60]} y={[0, 11]} xTicks={[1, 10, 20, 30, 40, 50, 60]} yTicks={[0, 2, 4, 6, 8, 10]}
        xLabel="יום" yLabel="הערך המשוערך"
        marks={[{ x: 30, label: "the taste changes", color: C.gray }]}
        series={[
          { name: "הגמול הממוצע האמיתי", color: C.ink, pts: sim.mean, dash: true, thin: true },
          { name: "ממוצע פשוט", color: C.blue, pts: sim.avg },
          { name: "צעד קבוע", color: C.orange, pts: sim.eta }
        ]} desc="שני השיערוכים כשטעם הקהל משתנה באמצע" />
      <Note tone="good"><Rich text={"זו כל הסיבה שהשאלה מדגישה ש**הבעיה לא סטציונרית**: אחרי השינוי ביום 30 הממוצע הפשוט זוחל לאט, כי הצעד שלו כבר זעיר. הצעד הקבוע נותן משקל גבוה למידע חדש ומדביק את השינוי מהר."} /></Note>
    </>
  );
}

/* ====== 11. stack 11 part 2: policy gradient with a baseline ====== */
export function PgSoft() {
  const [H, setH] = useState([0.8, 1.2, 0.5]);
  const [a, setA] = useState(1), [R, setR] = useState(8), [base, setBase] = useState(7), [eta, setEta] = useState(0.5);
  const ex = H.map(Math.exp), S = ex.reduce((m, v) => m + v, 0), pi = ex.map(v => v / S);
  const next = H.map((h, i) => h + eta * (R - base) * ((i === a ? 1 : 0) - pi[i]));
  const ex2 = next.map(Math.exp), S2 = ex2.reduce((m, v) => m + v, 0), pi2 = ex2.map(v => v / S2);
  const set = (i, v) => setH(H.map((o, k) => (k === i ? v : o)));
  return (
    <>
      <div className="glab-controls">
        {H.map((v, i) => <Slider key={i} label={`ערך ההעדפה של ${SPICE[i]}`} value={v} min={-2} max={3} step={0.01} onChange={x => set(i, x)} show={fx(v, 2)} />)}
        <Slider label="הגמול שהתקבל" value={R} min={0} max={10} step={0.5} onChange={setR} show={fx(R, 1)} />
        <Slider label="קו הבסיס, ממוצע הגמולים האחרונים" value={base} min={0} max={10} step={0.5} onChange={setBase} show={fx(base, 1)} />
        <Slider label="קצב הלמידה" value={eta} min={0.1} max={1} step={0.05} onChange={setEta} show={fx(eta, 2)} />
      </div>
      <Seg label="התבלין שנבחר היום" value={a} onChange={setA} options={SPICE.map((s, i) => ({ value: i, label: s }))} />
      <div className="glab-actions">
        <button type="button" onClick={() => setH(next)}>החילי את העדכון</button>
        <button type="button" onClick={() => { setH([0.8, 1.2, 0.5]); setA(1); setR(8); setBase(7); setEta(0.5); }}>נתוני התרגיל</button>
      </div>
      <Bars label="המדיניות לפני העדכון" lo={0} hi={1} d={3}
        items={pi.map((v, i) => ({ label: SPICE[i] + (i === a ? " ✓" : ""), value: v, color: CLS[i] }))} />
      <Tbl head={["התבלין", "ההעדפה עכשיו", "ההסתברות עכשיו", "השינוי", "ההעדפה אחרי", "ההסתברות אחרי"]} label="העדכון של גרדיאנט המדיניות"
        rows={SPICE.map((s, i) => [s + (i === a ? " ✓" : ""), fx(H[i], 3), fx(pi[i], 3), fx(next[i] - H[i], 4), fx(next[i], 4), fx(pi2[i], 3)])} />
      <Stats items={[
        ["שגיאת הגמול", fx(R - base, 2), R - base >= 0 ? "good" : "warn"],
        ["ההסתברות של הנבחר, לפני", fx(pi[a], 3)],
        ["ההסתברות של הנבחר, אחרי", fx(pi2[a], 3), pi2[a] >= pi[a] ? "good" : "warn"],
        ["סכום השינויים", fx(next.reduce((m, v, i) => m + v - H[i], 0), 4)]
      ]} />
      <Note><Rich text={"**קו הבסיס הוא כל הסיפור.** אם הגמול גבוה ממנו, ההעדפה של התבלין שנבחר עולה וכל השאר יורדות. אם הוא נמוך ממנו — הפוך. הורידי את הגמול מתחת לקו הבסיס וראי את החצים מתהפכים."} /></Note>
      <Note><Rich text={"סכום השינויים הוא **אפס תמיד**: מה שהנבחר מקבל, האחרים מאבדים. לכן המדיניות נשארת התפלגות תקינה בלי שום נרמול נוסף."} /></Note>
    </>
  );
}

/* ====== 12. stack 11 part 3: the two readings of epsilon-greedy ====== */
export function EpsGreedy() {
  const [Q, setQ] = useState([6, 8, 7]);
  const [eps, setEps] = useState(0.15);
  const K = 3, best = Q.indexOf(Math.max(...Q));
  const allK = Q.map((_, i) => (i === best ? 1 - eps + eps / K : eps / K));
  const others = Q.map((_, i) => (i === best ? 1 - eps : eps / (K - 1)));
  const set = (i, v) => setQ(Q.map((o, k) => (k === i ? v : o)));
  return (
    <>
      <div className="glab-controls">
        {Q.map((v, i) => <Slider key={i} label={`ערך הפעולה של ${SPICE[i]}`} value={v} min={0} max={10} step={0.5} onChange={x => set(i, x)} show={fx(v, 1)} />)}
        <Slider label="שיעור החקירה" value={eps} min={0} max={1} step={0.05} onChange={setEps} show={fx(eps, 2)} />
      </div>
      <div className="glab-actions">
        <button type="button" onClick={() => { setQ([6, 8, 7]); setEps(0.15); }}>נתוני התרגיל</button>
        <button type="button" onClick={() => setEps(0)}>חמדנות מלאה</button>
        <button type="button" onClick={() => setEps(1)}>אקראיות מלאה</button>
      </div>
      <Bars label="גרסה ראשונה: החקירה מגרילה מבין כל הפעולות" lo={0} hi={1} d={3}
        items={allK.map((v, i) => ({ label: SPICE[i] + (i === best ? " ★" : ""), value: v, color: CLS[i] }))} />
      <Bars label="גרסה שנייה: החקירה מגרילה רק מבין האחרות" lo={0} hi={1} d={3}
        items={others.map((v, i) => ({ label: SPICE[i] + (i === best ? " ★" : ""), value: v, color: CLS[i] }))} />
      <Tbl head={["הגרסה", "ההסתברות לפעולה הטובה", "ההסתברות לכל אחת מהאחרות", "הסכום"]} label="שתי הקריאות של אפסילון־חמדני"
        rows={[
          ["החקירה על כל הפעולות", fx(allK[best], 3), fx(eps / K, 3), fx(allK.reduce((m, v) => m + v, 0), 3)],
          ["החקירה רק על האחרות", fx(others[best], 3), fx(eps / (K - 1), 3), fx(others.reduce((m, v) => m + v, 0), 3)]
        ]} />
      <Stats items={[
        ["הפעולה החמדנית", SPICE[best]],
        ["שיעור החקירה", fx(eps, 2)],
        ["ההפרש בין הגרסאות", fx(allK[best] - others[best], 3)],
        ["מספר הפעולות", String(K)]
      ]} />
      <Note tone="warn"><Rich text={"**שימי לב למלכודת.** דף הנוסחאות כותב ״בהסתברות $\\epsilon$ פעולה אקראית״, כלומר הגרסה הראשונה. אבל התשובות שהתקבלו בתרגיל היו $0.85$ לפעולה הטובה ו־$0.05$ לכל אחת מהאחרות — ושתיהן יחד לא מסתכמות ל־1. במבחן: כתבי במפורש איזו הנחה את מניחה, ואז אף קורא לא יוכל להוריד לך נקודות."} /></Note>
      <Note><Rich text={"מה שבטוח בשתי הגרסאות: $\\epsilon = 0$ הוא חמדנות מלאה, $\\epsilon = 1$ הוא הגרלה אחידה, וכל $\\epsilon > 0$ משאיר הסתברות חיובית לכל פעולה — ולכן המדיניות לא מתכנסת לאופטימלית בלי להקטין את $\\epsilon$ עם הזמן."} /></Note>
    </>
  );
}

export const STACK_WIDGETS = {
  dirderiv: DirDeriv, normaleq: NormalEq, gendisc: GenDisc, genint: GenInt, softce: SoftCe,
  pcavar: PcaVar, sanger2: Sanger2, tdreturn: TdReturn, tdfix: TdFix,
  qstep: QStep, pgsoft: PgSoft, epsgreedy: EpsGreedy
};
