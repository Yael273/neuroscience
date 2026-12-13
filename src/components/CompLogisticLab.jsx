import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Slider, Stats, Plot, C, range, rng } from "./labKit";
import { Plane, Arrow, boundary, num, ON, OFF } from "./CompPlane";

/* Logistic regression and information theory. All data are simulated. */

const sig = z => 1 / (1 + Math.exp(-z));
const ln = v => Math.log(Math.max(1e-12, v));
const log2 = v => Math.log2(v);
const plogp = p => (p > 0 ? -p * log2(p) : 0);
const pct = v => `${(v * 100).toFixed(v > 0 && v < .01 ? 1 : 0)}%`;

/* ---------------------------------------------------------------- the logistic curve over one input */

const STUDENTS = [[-2.6, 0], [-1.9, 0], [-1.2, 0], [-.6, 1], [-.1, 0], [.5, 1], [1.1, 0], [1.6, 1], [2.2, 1], [2.8, 1]];
export function Logistic() {
  const [w, setW] = useState(1);
  const [b, setB] = useState(0);
  const p = x => sig(w * x + b), ce = STUDENTS.reduce((s, [x, y]) => s - (y ? ln(p(x)) : ln(1 - p(x))), 0) / STUDENTS.length;
  const mid = Math.abs(w) > .05 ? -b / w : null;
  return (
    <>
      <div className="glab-controls">
        <Slider label="המשקל w" value={w} min={-3} max={8} step={.1} onChange={setW} show={num(w, 1)} />
        <Slider label="ההטיה b" value={b} min={-4} max={4} step={.1} onChange={setB} show={num(b, 1)} />
      </div>
      <Plot height={240} x={[-3, 3]} y={[-.05, 1.05]} xTicks={[-3, -2, -1, 0, 1, 2, 3]} yTicks={[0, .5, 1]} xLabel="x" yLabel="y = P(+|x)" desc="עקומת הסיגמואיד ועשר דוגמאות" legend={false} marks={mid !== null && Math.abs(mid) < 3 ? [{ x: mid, label: "y = 0.5" }] : []}
        series={[...STUDENTS.map(([x, y]) => ({ name: "", color: "#f9b48f", thin: true, pts: [[x, y], [x, p(x)]] })), { name: "ההסתברות", color: C.blue, pts: range(-3, 3, 160).map(x => [x, p(x)]) }, { name: "", color: C.orange, dots: true, r: 6, pts: STUDENTS.filter(s => s[1]) }, { name: "", color: "#163c2b", dots: true, r: 6, pts: STUDENTS.filter(s => !s[1]) }]} />
      <Stats items={[["האנטרופיה הצולבת הממוצעת", ce.toFixed(3), ce < .46 ? "good" : undefined], ["איפה ההסתברות חצי", mid === null ? "אין" : num(mid)]]} />
      <Note tone={w < 0 ? "warn" : undefined}><Rich text={w < 0 ? "משקל שלילי: ההסתברות **יורדת** עם הקלט. כאן זה הפוך מהנתונים, והשגיאה גבוהה." : w > 5 ? "כמעט מדרגה: הנוירון **בטוח מאוד** בעצמו, ומשלם ביוקר על הדוגמאות שבצד הלא נכון." : w < .3 ? "העקומה כמעט שטוחה: הנוירון עונה בערך חצי לכולם." : "הקווים הכתומים הם המרחק מהתשובה. $w$ קובע כמה העקומה תלולה, ו־$b$ מזיז אותה לצדדים."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- squared error against cross-entropy */

export function LossShape() {
  const [z, setZ] = useState(-5);
  const y = sig(z), ce = -ln(y), sq = .5 * (1 - y) ** 2, gce = y - 1, gsq = (y - 1) * y * (1 - y);
  return (
    <>
      <Slider label="הסכום z, כשהתשובה הנכונה היא 1" value={z} min={-8} max={6} step={.1} onChange={setZ} show={num(z, 1)} />
      <Plot height={240} x={[-8, 6]} y={[0, 8]} xTicks={[-8, -6, -4, -2, 0, 2, 4, 6]} yTicks={[0, 2, 4, 6, 8]} xLabel="z" yLabel="error" desc="שתי פונקציות שגיאה לפי z"
        series={[{ name: "אנטרופיה צולבת", color: C.blue, pts: range(-8, 6, 140).map(v => [v, -ln(sig(v))]) }, { name: "שגיאה ריבועית", color: C.orange, pts: range(-8, 6, 140).map(v => [v, .5 * (1 - sig(v)) ** 2]) }, { name: "", color: C.blue, dots: true, r: 7, pts: [[z, ce]] }, { name: "", color: C.orange, dots: true, r: 7, pts: [[z, sq]] }]} />
      <Stats items={[["הפלט y", y.toFixed(3)], ["שיפוע: אנטרופיה צולבת", num(gce, 3)], ["שיפוע: שגיאה ריבועית", num(gsq, 4)]]} />
      <Note tone={z < -3 ? "warn" : undefined}><Rich text={z < -3 ? "הנוירון **טועה ובטוח בעצמו**. השגיאה הריבועית כאן שטוחה, והלמידה כמעט עומדת. באנטרופיה צולבת השיפוע הכי גדול דווקא כאן." : z > 3 ? "התשובה נכונה, ושני השיפועים קטנים: אין הרבה מה לתקן." : "באזור הביניים שתי הפונקציות מלמדות. הזיזי שמאלה כדי לראות את ההבדל."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- surprise and entropy */

const PRE = { coin: { label: "מטבע הוגן", w: [1, 1, 0, 0, 0, 0, 0, 0] }, bent: { label: "מטבע מוטה", w: [1, 3, 0, 0, 0, 0, 0, 0] }, die: { label: "קובייה", w: [1, 1, 1, 1, 1, 1, 0, 0] }, octa: { label: "שמונה פאות", w: [1, 1, 1, 1, 1, 1, 1, 1] }, sure: { label: "תמיד אותו דבר", w: [0, 1, 0, 0, 0, 0, 0, 0] } };
export function Entropy() {
  const [k, setK] = useState("coin");
  const [w, setW] = useState(PRE.coin.w);
  const sum = w.reduce((a, b) => a + b, 0) || 1, p = w.map(v => v / sum), H = p.reduce((s, v) => s + plogp(v), 0), n = p.filter(v => v > 0).length;
  const set = (i, d) => { const o = [...w]; o[i] = Math.max(0, Math.min(8, o[i] + d)); if (o.some(Boolean)) { setW(o); setK(null); } };
  return (
    <>
      <Seg label="מאיפה דוגמים?" value={k} onChange={v => { setK(v); setW(PRE[v].w); }} options={Object.entries(PRE).map(([value, v]) => ({ value, label: v.label }))} />
      <figure className="clab-wide" dir="ltr">
        <svg viewBox="0 0 560 250" role="img" aria-label="הסתברות והפתעה לכל תוצאה">
          {p.map((v, i) => { const x = 18 + i * 67, I = v > 0 ? -log2(v) : null; return (
            <g key={i} opacity={v > 0 ? 1 : .45}>
              <rect x={x} y={190 - v * 150} width="26" height={v * 150} fill={C.blue} rx="3" />
              {I !== null && <rect x={x + 28} y={190 - I * 30} width="26" height={I * 30} fill={C.orange} rx="3" />}
              <text x={x + 13} y={184 - v * 150} textAnchor="middle" className="glab-tick">{v > 0 ? v.toFixed(2) : "0"}</text>
              {I !== null && <text x={x + 41} y={184 - I * 30} textAnchor="middle" className="glab-tick">{Math.abs(I).toFixed(1)}</text>}
              {[["+", 1, x + 2], ["−", -1, x + 29]].map(([s, d, bx]) => <g key={s} role="button" tabIndex="0" aria-label={`${s} ${i + 1}`} style={{ cursor: "pointer" }} onClick={() => set(i, d)} onKeyDown={e => e.key === "Enter" && set(i, d)}><rect x={bx} y="214" width="24" height="24" rx="6" fill="#e8f2ec" /><text x={bx + 12} y="231" textAnchor="middle" className="glab-mark">{s}</text></g>)}
              <text x={x + 27} y="206" textAnchor="middle" className="glab-axis">{i + 1}</text>
            </g>
          ); })}
          <line x1="10" x2="550" y1="190" y2="190" stroke="#aebbb4" />
        </svg>
        <figcaption dir="rtl">כחול: ההסתברות. כתום: ההפתעה בביטים. הכפתורים משנים את המשקל של כל תוצאה.</figcaption>
      </figure>
      <Stats items={[["האנטרופיה: ממוצע ההפתעות", `${Math.abs(H).toFixed(2)} bits`], [`המקסימום ל־${n} תוצאות`, `${Math.abs(log2(n)).toFixed(2)} bits`]]} />
      <Note><Rich text={n === 1 ? "אין הפתעה ואין אנטרופיה: התוצאה ידועה מראש." : Math.abs(H - log2(n)) < .01 ? "כשכל התוצאות שוות, האנטרופיה **מקסימלית**: $\\log_2 " + n + "$." : "תוצאה נדירה מפתיעה מאוד, אבל היא גם נדירה, ולכן היא תורמת מעט לממוצע."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- cross-entropy of a binary prediction */

export function CrossEntropy() {
  const [p, setP] = useState(1);
  const [q, setQ] = useState(.6);
  const term = (a, b) => (a === 0 ? 0 : b === 0 ? Infinity : -a * Math.log(b));
  const H = term(p, p) + term(1 - p, 1 - p), CE = term(p, q) + term(1 - p, 1 - q), KL = CE - H;
  const show = v => (Number.isFinite(v) ? Math.abs(v).toFixed(3) : "∞");
  return (
    <>
      <div className="glab-controls">
        <Slider label="האמת P(גבוה)" value={p} min={0} max={1} step={.05} onChange={setP} show={p.toFixed(2)} />
        <Slider label="הניבוי Q(גבוה)" value={q} min={0} max={1} step={.05} onChange={setQ} show={q.toFixed(2)} />
      </div>
      <Plot height={230} x={[0, 1]} y={[0, 4]} xTicks={[0, .2, .4, .6, .8, 1]} yTicks={[0, 1, 2, 3, 4]} xLabel="Q" yLabel="H(P||Q)" desc="האנטרופיה הצולבת לפי הניבוי" legend={false} marks={[{ x: p, label: "Q = P" }, ...(H > .02 ? [{ y: H, label: "H(P)", color: "#8a9a92" }] : [])]}
        series={[{ name: "אנטרופיה צולבת", color: C.blue, pts: range(.004, .996, 160).map(v => [v, term(p, v) + term(1 - p, 1 - v)]) }, { name: "", color: C.orange, dots: true, r: 7, pts: [[q, Number.isFinite(CE) ? CE : 4]] }]} />
      <Stats items={[["$H(P\\|Q)$", show(CE)], ["$H(P)$: אי אפשר להימנע", show(H)], ["$D_{KL}$: המחיר על ניבוי לא מדויק", show(KL), KL < .001 ? "good" : undefined]]} />
      <Note tone={!Number.isFinite(CE) ? "warn" : KL < .001 ? "good" : undefined}><Rich text={!Number.isFinite(CE) ? "הניבוי נתן הסתברות **אפס** למשהו שקורה. ההפתעה אינסופית. לכן לא כדאי להיות בטוחה ב־100%." : KL < .001 ? "הניבוי שווה לאמת. האנטרופיה הצולבת במינימום, ושווה בדיוק ל־$H(P)$." : "המרחק מהאמת מוסיף הפתעה מיותרת. זה $D_{KL}$."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- learning with gradient descent in two dimensions */

const cloud = (seed, gap, sd) => { const r = rng(seed); return Array.from({ length: 24 }, (_, i) => { const y = i % 2; return [(y ? 1 : -1) * gap + sd * r.n(), (y ? .7 : -.7) * gap + sd * r.n(), y]; }); };
const CLOUDS = { mixed: { label: "קבוצות חופפות", pts: cloud(12, .9, 1) }, apart: { label: "הפרדה מלאה", pts: cloud(5, 1.7, .55) } };
const ZERO = { w: [-.8, 1.2], b: 0, n: 0, hist: [] };
export function LogLearn() {
  const [k, setK] = useState("mixed");
  const [lam, setLam] = useState(0);
  const [s, setS] = useState(ZERO);
  const pts = CLOUDS[k].pts;
  const ceOf = ({ w, b }) => pts.reduce((t, [p, q, y]) => { const o = sig(w[0] * p + w[1] * q + b); return t - (y ? ln(o) : ln(1 - o)); }, 0) / pts.length;
  const run = (n, eta = .5) => { let { w, b } = s; const hist = [...s.hist]; if (!hist.length) hist.push([0, ceOf(s)]); for (let i = 1; i <= n; i++) { let g = [0, 0, 0]; for (const [p, q, y] of pts) { const d = sig(w[0] * p + w[1] * q + b) - y; g = [g[0] + d * p, g[1] + d * q, g[2] + d]; } w = [w[0] - eta * (g[0] / pts.length + 2 * lam * w[0]), w[1] - eta * (g[1] / pts.length + 2 * lam * w[1])]; b -= eta * g[2] / pts.length; if (i % Math.max(1, n / 20) === 0) hist.push([s.n + i, ceOf({ w, b })]); } setS({ w, b, n: s.n + n, hist }); };
  const reset = () => setS(ZERO), size = Math.hypot(...s.w), line = boundary(...s.w, s.b), big = Math.max(1, size / 2.6);
  const wrong = pts.filter(([p, q, y]) => (s.w[0] * p + s.w[1] * q + s.b > 0 ? 1 : 0) !== y).length;
  const paint = (p, q) => { const u = sig(s.w[0] * p + s.w[1] * q + s.b); return ON.map((v, i) => Math.round(OFF[i] + (v - OFF[i]) * u - (i < 2 ? 30 * u : 0))); };
  return (
    <>
      <div className="glab-controls">
        <Seg label="הדוגמאות" value={k} onChange={v => { setK(v); reset(); }} options={Object.entries(CLOUDS).map(([value, v]) => ({ value, label: v.label }))} />
        <Seg label="רגולריזציה" value={lam} onChange={v => { setLam(v); reset(); }} options={[{ value: 0, label: "בלי" }, { value: .02, label: "$\\lambda=0.02$" }]} />
      </div>
      <div className="glab-actions">
        <button type="button" onClick={() => run(1)}>צעד אחד</button><button type="button" onClick={() => run(20)}>20 צעדים</button><button type="button" disabled={s.n > 12000} onClick={() => run(2000)}>2000 צעדים</button>
        <button type="button" disabled={!s.n} onClick={reset}>מההתחלה</button>
      </div>
      <Plane x={[-4, 4]} y={[-4, 4]} paint={paint} deps={[...s.w, s.b]} ticksX={[-4, -2, 0, 2, 4]} xLabel="x₁" yLabel="x₂" desc="ההסתברות שהנוירון נותן בכל נקודה">
        {(X, Y) => <>
          {line && <line x1={X(line[0][0])} y1={Y(line[0][1])} x2={X(line[1][0])} y2={Y(line[1][1])} stroke="#163c2b" strokeWidth="2.5" strokeDasharray="7 5" />}
          {pts.map(([p, q, y], i) => y ? <circle key={i} cx={X(p)} cy={Y(q)} r="5.5" fill={C.blue} stroke="#fff" strokeWidth="1.5" /> : <rect key={i} x={X(p) - 5} y={Y(q) - 5} width="10" height="10" fill={C.orange} stroke="#fff" strokeWidth="1.5" />)}
          <Arrow from={[X(0), Y(0)]} to={[X(s.w[0] / big), Y(s.w[1] / big)]} />
        </>}
      </Plane>
      <Stats items={[["צעדים", String(s.n)], ["אנטרופיה צולבת", ceOf(s).toFixed(3)], ["אורך וקטור המשקלים", size.toFixed(2)], ["טעויות", `${wrong} מתוך 24`]]} />
      <Note tone={k === "apart" && !lam && s.n > 1000 ? "warn" : lam && s.n > 1000 ? "good" : undefined}><Rich text={k === "apart" && !lam ? (s.n > 1000 ? "אין טעויות כבר מזמן, אבל המשקלים **ממשיכים לגדול בלי סוף**: תמיד אפשר להיות עוד קצת יותר בטוחים. לחצי שוב על 2000 ועקבי אחרי האורך." : "כאן יש קו שמפריד בלי שום טעות. הריצי הרבה צעדים ועקבי אחרי אורך המשקלים.") : lam ? "העונש עוצר את הגדילה: אורך המשקלים מתייצב על ערך קבוע." : s.n > 1000 ? "המשקלים התייצבו, אף שנשארו טעויות. הפרספטרון לא היה נעצר כאן." : "הצבע הוא ההסתברות: כחול יותר, קרוב יותר ל־1. המעבר הדרגתי, ולא קפיצה."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- softmax */

const CLASSES = [["יונק", C.blue], ["זוחל", C.orange], ["עוף", C.aqua]];
export function Softmax() {
  const [z, setZ] = useState([1, 4, 2]);
  const e = z.map(Math.exp), S = e.reduce((a, b) => a + b, 0), p = e.map(v => v / S), top = p.indexOf(Math.max(...p));
  return (
    <>
      <div className="glab-controls">{CLASSES.map(([name], i) => <Slider key={name} label={`הציון של ${name}`} value={z[i]} min={-4} max={6} step={.5} onChange={v => setZ(z.map((o, j) => (j === i ? v : o)))} show={num(z[i], 1)} />)}</div>
      <div className="glab-actions"><button type="button" onClick={() => setZ(z.map(v => Math.min(6, v + 1)))}>להוסיף 1 לכולם</button><button type="button" onClick={() => setZ([1, 4, 2])}>הדוגמה מההרצאה</button></div>
      <div className="clab-bars">{CLASSES.map(([name, color], i) => <div key={name}><span>{name}</span><i><b style={{ width: `${p[i] * 100}%`, background: color }} /></i><em><bdi>{pct(p[i])}</bdi></em></div>)}</div>
      <Stats items={[["$\\sum_j e^{z_j}$", S.toFixed(2)], ["סכום ההסתברויות", "1"], ["הבחירה", CLASSES[top][0], "good"]]} />
      <Note><Rich text={Math.max(...p) < .34 ? "כל הציונים שווים, ולכן ההסתברות מתחלקת שווה." : "רק **ההפרשים** בין הציונים קובעים. הוסיפי 1 לכולם: ההסתברויות לא ישתנו (כל עוד אף ציון לא נתקע בקצה הסרגל)."} /></Note>
    </>
  );
}
