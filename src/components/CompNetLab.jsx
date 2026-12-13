import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Slider, Stats, Plot, C, range, rng } from "./labKit";
import { Plane, boundary, num, ON, OFF } from "./CompPlane";
import { ACT, forward, backward, update, newNet, predict, trainNet, alignmentRun } from "../utils/tinyNet";

/* Multilayer networks and back-propagation. All data are simulated. */

/* ---------------------------------------------------------------- a hand-made feature */

const LINE = [-2.6, -2.1, -1.7, -.7, -.2, .3, .8, 1.6, 2.2, 2.7].map(x => [x, Math.abs(x) < 1.2 ? 1 : 0]);
export function Feature() {
  const [lift, setLift] = useState(0);
  const [t, setT] = useState(4.5);
  const p = lift / 10, on = x => (p * x * x + (1 - p) * 2 < t ? 1 : 0), wrong = LINE.filter(([x, y]) => on(x) !== y).length;
  return (
    <>
      <div className="glab-controls">
        <Slider label="כמה להרים: הציר השני הוא x²" value={lift} min={0} max={10} onChange={setLift} show={`${lift * 10}%`} />
        <Slider label="גובה הקו המפריד" value={t} min={0} max={8} step={.25} onChange={setT} show={num(t)} />
      </div>
      <Plane x={[-3, 3]} y={[-.5, 8]} paint={(a, b) => (b < t ? ON : OFF)} deps={[t]} ticksX={[-3, -2, -1, 0, 1, 2, 3]} ticksY={[0, 2, 4, 6, 8]} xLabel="x" yLabel="x²" desc="עשר דוגמאות לפני ואחרי הוספת המאפיין x בריבוע">
        {(X, Y) => <>
          <path d={range(-3, 3, 60).map((x, i) => `${i ? "L" : "M"}${X(x)},${Y(p * x * x + (1 - p) * 2)}`).join("")} fill="none" stroke="#8a9a92" strokeWidth="1.5" />
          <line x1={X(-3)} x2={X(3)} y1={Y(t)} y2={Y(t)} stroke="#163c2b" strokeWidth="2.5" strokeDasharray="7 5" />
          {LINE.map(([x, y]) => { const h = p * x * x + (1 - p) * 2; return y ? <circle key={x} cx={X(x)} cy={Y(h)} r="7" fill={C.blue} stroke="#fff" strokeWidth="1.5" /> : <rect key={x} x={X(x) - 6} y={Y(h) - 6} width="12" height="12" fill={C.orange} stroke="#fff" strokeWidth="1.5" />; })}
        </>}
      </Plane>
      <Stats items={[["טעויות", `${wrong} מתוך 10`, wrong ? undefined : "good"], ["המאפיינים", lift ? "x וגם x²" : "x בלבד"]]} />
      <Note tone={!wrong ? "good" : undefined}><Rich text={!wrong ? "קו ישר אחד הפריד הכול. לא שינינו את המסווג, שינינו את **הייצוג**." : lift < 10 ? "הקבוצה הכחולה כלואה באמצע, ואין נקודה אחת על הציר שמפרידה. הרימי את הנקודות." : "עכשיו כל נקודה יושבת בגובה $x^2$. מצאי גובה שמפריד בין הצבעים."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- one training step, stage by stage */

const NETS = {
  two: { label: "תרגיל 1", x: [5, -3], y0: 2, W: [[[1, 3], [2, 4]], [[5], [1]]], eta: .05 },
  exam: { label: "מבחן 2023", x: [.8, .5, .1], y0: 12, W: [[[1, 0], [-1, -1], [0, 1]], [[20], [4]]], eta: .1 }
};
const STAGES = ["הקלט", "השכבה החבויה", "הפלט והשגיאה", "אות השגיאה בפלט", "אות השגיאה בשכבה החבויה", "הגרדיאנט", "אחרי העדכון"];
export function Backprop({ start = "two" }) {
  const [k, setK] = useState(start);
  const [a, setA] = useState("relu");
  const [s, setS] = useState(0);
  const N = NETS[k], act = ACT[a], f = forward(N.x, N.W, act), b = backward(f, [N.y0], N.W, act), next = update(N.W, b.grads, N.eta), y2 = forward(N.x, next, act).y[0];
  const n = N.x.length, ys = c => Array.from({ length: c }, (_, i) => 170 + (i - (c - 1) / 2) * (c === 3 ? 125 : 170));
  const P = [ys(n).map(y => [52, y]), ys(2).map(y => [262, y]), [[468, 170]]];
  const w = (l, i, j) => (s < 5 ? num(N.W[l][i][j]) : s === 5 ? num(b.grads[l][i][j]) : num(next[l][i][j]));
  const pick = v => { setK(v); setS(0); };
  const text = [
    `הקלט הוא $\\vec x=(${N.x.map(v => num(v).replace("−", "-")).join(",\\,")})$. המספרים על החצים הם המשקלים.`,
    "כל נוירון חבוי סוכם קלט כפול משקל, ומקבל $z$. אחר כך מפעילים את האקטיבציה ומקבלים $h$.",
    "אותו חישוב פעם נוספת, והפעם הקלטים הם $h$. משווים לתשובת המורה ומחשבים את השגיאה.",
    "$\\delta=(y-y_0)\\,g'(z)$. מכאן הולכים **אחורה**.",
    "כל נוירון חבוי מקבל את $\\delta$ של הפלט, כפול המשקל שמחבר ביניהם, כפול $g'(z)$ שלו.",
    "על כל חץ מופיע עכשיו **הגרדיאנט**: הערך בתחילת החץ כפול $\\delta$ שבסופו.",
    `כל המשקלים התעדכנו יחד, לפי $\\eta=${N.eta}$.${k === "exam" && a === "relu" ? " שימי לב: הקלט הזה נותן עכשיו פלט של כ־224. הצעד היה **גדול מדי**, אבל זה מה שהשאלה ביקשה." : ""}`
  ][s];
  return (
    <>
      <div className="glab-controls">
        <Seg label="הרשת" value={k} onChange={pick} options={Object.entries(NETS).map(([value, v]) => ({ value, label: v.label }))} />
        <Seg label="האקטיבציה" value={a} onChange={v => { setA(v); setS(0); }} options={[{ value: "relu", label: "ReLU" }, { value: "sigmoid", label: "סיגמואיד" }, { value: "tanh", label: "tanh" }]} />
      </div>
      <div className="glab-actions">
        <button type="button" disabled={!s} onClick={() => setS(s - 1)}>הקודם</button>
        <button type="button" className="is-on" disabled={s === 6} onClick={() => setS(s + 1)}>השלב הבא</button>
        <strong>{s + 1}/7: {STAGES[s]}</strong>
      </div>
      <figure className="clab-wide" dir="ltr">
        <svg viewBox="0 0 560 350" role="img" aria-label={`רשת בשלב: ${STAGES[s]}`}>
          {N.W.map((W, l) => W.map((row, i) => row.map((_, j) => { const [x1, y1] = P[l][i], [x2, y2] = P[l + 1][j], u = l ? .45 : (j === 0 ? .3 : .62), gone = s === 5 && Math.abs(b.grads[l][i][j]) < 1e-9, moved = s === 6 && Math.abs(next[l][i][j] - N.W[l][i][j]) > 1e-9, back = s >= 3 && s <= 5; return (
            <g key={`${l}${i}${j}`}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={moved ? "#0b8f55" : back && !gone ? C.orange : "#b9c8c0"} strokeWidth={moved || back ? 2.6 : 1.8} strokeDasharray={back ? "6 4" : undefined} />
              <rect x={x1 + (x2 - x1) * u - 25} y={y1 + (y2 - y1) * u - 11} width="50" height="21" rx="6" fill="#fff" stroke={moved ? "#0b8f55" : "#dfe8e3"} /><text x={x1 + (x2 - x1) * u} y={y1 + (y2 - y1) * u + 5} textAnchor="middle" className="glab-mark">{w(l, i, j)}</text></g>
          ); })))}
          {P[0].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="29" fill="#fff2e9" stroke={C.orange} strokeWidth="2.5" /><text x={x} y={y - 4} textAnchor="middle" className="glab-tick">x{i + 1}</text><text x={x} y={y + 14} textAnchor="middle" className="glab-mark">{num(N.x[i])}</text></g>)}
          {[1, 2].map(l => P[l].map(([x, y], i) => { const live = s >= l, d = s >= 3 + (l === 1 ? 1 : 0) && s < 6; return <g key={`${l}${i}`}><circle cx={x} cy={y} r="37" fill={live ? (l === 2 ? "#fff8dd" : "#e6f1fd") : "#fff"} stroke={l === 2 ? C.yellow : C.blue} strokeWidth="2.5" /><text x={x} y={y - 8} textAnchor="middle" className="glab-tick">{live ? `z = ${num(f.zs[l - 1][i])}` : l === 2 ? "y" : `h${i + 1}`}</text>{live && <text x={x} y={y + 13} textAnchor="middle" className="glab-mark">{l === 2 ? "y" : "h"} = {num(s === 6 && l === 2 ? y2 : f.hs[l][i])}</text>}{d && <><rect x={x - 43} y={y + 41} width="86" height="23" rx="7" fill="#b84208" /><text x={x} y={y + 57} textAnchor="middle" fontSize="14" fontWeight="700" fill="#fff">δ = {num(b.deltas[l - 1][i])}</text></>}</g>; }))}
        </svg>
      </figure>
      <Stats items={[["הפלט הרצוי", String(N.y0)], ["הפלט", s < 2 ? "?" : num(s === 6 ? y2 : f.y[0])], ["השגיאה", s < 2 ? "?" : num(.5 * ((s === 6 ? y2 : f.y[0]) - N.y0) ** 2, 3)]]} />
      <Note tone={s === 6 && k === "exam" && a === "relu" ? "warn" : undefined}><Rich text={text} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- the error signal shrinks on its way back */

// 0.000025 is written 2.5·10⁻⁵
const sci = (v, d) => { const [m, e] = v.toExponential(d).split("e"); return `${m}·10${e.replace("+", "").replace(/[-\d]/g, c => c === "-" ? "⁻" : "⁰¹²³⁴⁵⁶⁷⁸⁹"[c])}`; };

export function DeltaChain() {
  const [a, setA] = useState("sigmoid");
  const [w, setW] = useState(1);
  const n = 8, act = ACT[a], Ws = Array.from({ length: n }, () => [[w]]), f = forward([1], Ws, act), D = backward(f, [f.y[0] - 1], Ws, act).deltas.map(d => Math.abs(d[0])), top = Math.max(...D, 1e-12);
  const ratio = D[0] / Math.max(D[n - 1], 1e-12);
  return (
    <>
      <div className="glab-controls">
        <Seg label="האקטיבציה" value={a} onChange={setA} options={[{ value: "sigmoid", label: "סיגמואיד" }, { value: "tanh", label: "tanh" }, { value: "relu", label: "ReLU" }]} />
        <Slider label="כל המשקלים ברשת" value={w} min={.4} max={1.6} step={.1} onChange={setW} show={num(w, 1)} />
      </div>
      <figure className="clab-wide" dir="ltr">
        <svg viewBox="0 0 560 215" role="img" aria-label="גודל אות השגיאה בכל שכבה">
          {D.map((d, i) => { const x = 25 + i * 65, h = (d / top) * 130; return <g key={i}><rect x={x} y={160 - h} width="42" height={Math.max(1.5, h)} rx="4" fill={C.orange} /><text x={x + 21} y={152 - h} textAnchor="middle" className="glab-tick">{d < .0005 ? sci(d, 0) : d.toPrecision(2)}</text><text x={x + 21} y="180" textAnchor="middle" className="glab-axis">{i + 1}</text></g>; })}
          <line x1="15" x2="545" y1="160" y2="160" stroke="#aebbb4" /><text x="280" y="204" textAnchor="middle" className="glab-axis">layer</text>
        </svg>
        <figcaption dir="rtl">הגובה הוא גודל אות השגיאה בכל שכבה. הפלט בצד ימין, והאות נע שמאלה. השגיאה בפלט קבועה: 1.</figcaption>
      </figure>
      <Stats items={[["אות השגיאה בשכבה 1, יחסית לשכבה 8", ratio < .001 ? sci(ratio, 1) : ratio.toFixed(3)]]} />
      <Note tone={ratio < .02 ? "warn" : undefined}><Rich text={ratio < .02 ? "האות כמעט נעלם בדרך אחורה, והשכבות הראשונות כמעט לא לומדות. בסיגמואיד כל שכבה מכפילה ב־$g'\\le0.25$." : ratio > 3 ? "משקלים גדולים מ־1 **מגדילים** את האות מצעד לצעד, והעדכונים עלולים להתבדר." : "האות מגיע לשכבות הראשונות בגודל סביר. ב־ReLU פעיל הנגזרת היא 1, ולא מקטינה אותו."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- learning a curved boundary */

const GEN = {
  xor: { label: "XOR", make: r => Array.from({ length: 80 }, () => { const a = 2 * r.u() - 1, b = 2 * r.u() - 1; return [a * 2.8, b * 2.8, +(a * b < 0)]; }) },
  ring: { label: "טבעת", make: r => Array.from({ length: 80 }, (_, i) => { const t = 2 * Math.PI * r.u(), q = i % 2 ? 1.1 * Math.sqrt(r.u()) : 1.9 + .8 * r.u(); return [q * Math.cos(t), q * Math.sin(t), i % 2]; }) }
};
export function TrainNet() {
  const [k, setK] = useState("xor");
  const [n, setN] = useState(4);
  const [seed, setSeed] = useState(1);
  const fresh = (c, q) => ({ net: newNet(c, rng(q * 13 + c)), t: 0 });
  const [s, setS] = useState(() => fresh(4, 1));
  const pts = useMemo(() => GEN[k].make(rng(7)), [k]);
  const reset = (c = n, q = seed) => { setN(c); setSeed(q); setS(fresh(c, q)); };
  const run = m => setS({ net: trainNet(s.net, pts, m, .5), t: s.t + m });
  const wrong = pts.filter(([a, b, y]) => (predict(s.net, a, b) > .5 ? 1 : 0) !== y).length;
  const paint = (a, b) => { const u = predict(s.net, a, b); return ON.map((v, i) => Math.round(OFF[i] + (v - OFF[i]) * u - (i < 2 ? 34 * u : 0))); };
  return (
    <>
      <div className="glab-controls">
        <Seg label="הבעיה" value={k} onChange={v => { setK(v); reset(); }} options={Object.entries(GEN).map(([value, v]) => ({ value, label: v.label }))} />
        <Seg label="נוירונים חבויים" value={n} onChange={v => reset(v)} options={[1, 2, 3, 4, 8].map(v => ({ value: v, label: String(v) }))} />
      </div>
      <div className="glab-actions">
        <button type="button" onClick={() => run(50)}>50 צעדים</button><button type="button" disabled={s.t > 12000} onClick={() => run(1000)}>1000 צעדים</button><button type="button" onClick={() => reset(n, seed + 1)}>משקלים התחלתיים חדשים</button>
      </div>
      <Plane x={[-3, 3]} y={[-3, 3]} paint={paint} deps={[s]} n={90} ticksX={[-3, 0, 3]} xLabel="x₁" yLabel="x₂" desc="הסיווג של הרשת בכל נקודה">
        {(X, Y) => <>
          {s.net.w.map(([p, q, t], i) => { const l = boundary(p, q, t); return l && <line key={i} x1={X(l[0][0])} y1={Y(l[0][1])} x2={X(l[1][0])} y2={Y(l[1][1])} stroke="#163c2b" strokeWidth="1.4" strokeDasharray="5 5" opacity=".6" />; })}
          {pts.map(([a, b, y], i) => y ? <circle key={i} cx={X(a)} cy={Y(b)} r="4.5" fill={C.blue} stroke="#fff" strokeWidth="1.2" /> : <rect key={i} x={X(a) - 4} y={Y(b) - 4} width="8" height="8" fill={C.orange} stroke="#fff" strokeWidth="1.2" />)}
        </>}
      </Plane>
      <Stats items={[["צעדים", String(s.t)], ["טעויות", `${wrong} מתוך 80`, wrong < 4 ? "good" : undefined]]} />
      <Note tone={wrong < 4 ? "good" : undefined}><Rich text={wrong < 4 ? "הרשת למדה **לבד** את המאפיינים שדרושים. כל קו מקווקו הוא גבול של נוירון חבוי אחד." : n === 1 ? "נוירון חבוי אחד נותן קו אחד. זה לא מספיק לאף אחת משתי הבעיות." : s.t < 1000 ? "הריצי עוד צעדים, ועקבי אחרי הקווים המקווקווים: כל אחד הוא נוירון חבוי שמחפש מקום." : "הרשת נתקעה. נסי משקלים התחלתיים אחרים, או עוד נוירונים חבויים."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- feedback alignment */

export function Align() {
  const [seed, setSeed] = useState(1);
  const [show, setShow] = useState("err");
  const L = useMemo(() => Object.fromEntries(["shallow", "bp", "fa"].map(m => [m, alignmentRun(m, rng(seed * 17))])), [seed]);
  const end = m => L[m][L[m].length - 1], col = show === "err" ? 1 : 2, line = (m, name, color, dash) => ({ name, color, dash, pts: L[m].map(r => [r[0], r[col]]) });
  return (
    <>
      <div className="glab-controls">
        <Seg label="מה לראות?" value={show} onChange={setShow} options={[{ value: "err", label: "השגיאה" }, { value: "ang", label: "הזווית בין $W^T$ ל־$B$" }]} />
        <div className="glab-actions"><button type="button" onClick={() => setSeed(seed % 12 + 1)}>הגרלה חדשה</button></div>
      </div>
      <Plot height={250} x={[0, 6000]} y={show === "err" ? [0, .5] : [0, 120]} xTicks={[0, 2000, 4000, 6000]} yTicks={show === "err" ? [0, .1, .2, .3, .4, .5] : [0, 30, 60, 90, 120]} xLabel="training steps" yLabel={show === "err" ? "relative error" : "angle (deg)"} desc="השוואה בין שלוש דרכי למידה" marks={show === "ang" ? [{ y: 90, label: "90°: no relation" }] : []}
        series={[...(show === "err" ? [line("shallow", "רק שכבת הפלט לומדת", C.gray)] : []), line("bp", "היזון לאחור", "#163c2b"), line("fa", "Feedback alignment", C.aqua)]} />
      <Stats items={[["שגיאה: רק שכבת הפלט", end("shallow")[1].toFixed(3)], ["שגיאה: היזון לאחור", end("bp")[1].toFixed(3)], ["שגיאה: משוב אקראי", end("fa")[1].toFixed(3), "good"]]} />
      <Note><Rich text={show === "err" ? "גם עם משקלי משוב **אקראיים** השכבה החבויה לומדת, והרבה יותר טוב מאשר רשת שהשכבה החבויה שלה קפואה." : "משקלי המשוב $B$ לא משתנים. המשקלים הקדמיים הם שמסתובבים, עד שהזווית ביניהם **קטנה מ־90°**. אז אות המשוב מצביע בערך לכיוון הנכון."} /></Note>
    </>
  );
}
