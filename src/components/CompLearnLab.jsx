import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Slider, Stats, Plot, C, range, rng } from "./labKit";
import { Plane, shade, num } from "./CompPlane";

/* Models for learning in a linear neuron: fitting a line, gradient descent,
   the guessing game, and training against generalisation error. All data are simulated. */

/* ---------------------------------------------------------------- fit a line by hand */

const PTS = [[1, 4.4], [2, 5.4], [3, 5.5], [4, 7.1], [5, 7.2], [6, 8.6], [7, 8.7]];
const mse = (w, b) => PTS.reduce((s, [x, y]) => s + (w * x + b - y) ** 2, 0) / (2 * PTS.length);
const sums = PTS.reduce((s, [x, y]) => ({ x: s.x + x, y: s.y + y, xx: s.xx + x * x, xy: s.xy + x * y }), { x: 0, y: 0, xx: 0, xy: 0 });
const N = PTS.length;
const bestB = (() => { const w = (N * sums.xy - sums.x * sums.y) / (N * sums.xx - sums.x ** 2); return [w, (sums.y - w * sums.x) / N]; })();
const best0 = [sums.xy / sums.xx, 0];
export function FitLine({ bias: startBias = true }) {
  const [bias, setBias] = useState(startBias);
  const [w, setW] = useState(.3);
  const [b, setB] = useState(0);
  const bb = bias ? b : 0, opt = bias ? bestB : best0, E = mse(w, bb), Eo = mse(...opt);
  const good = E - Eo < .02;
  const P = { x: v => 46 + v * 70, y: v => 250 - v * 22 };
  return (
    <>
      <div className="glab-controls">
        <Seg label="פרמטר הטיה" value={bias} onChange={setBias} options={[{ value: true, label: "עם b" }, { value: false, label: "בלי b" }]} />
        <Slider label="המשקל w" value={w} min={-.5} max={2.5} step={.02} onChange={setW} show={num(w)} />
        {bias && <Slider label="ההטיה b" value={b} min={-2} max={8} step={.05} onChange={setB} show={num(b)} />}
      </div>
      <div className="glab-actions"><button type="button" onClick={() => { setW(+opt[0].toFixed(3)); setB(+opt[1].toFixed(3)); }}>הפתרון האופטימלי</button></div>
      <figure className="clab-wide" dir="ltr">
        <svg viewBox="0 0 560 285" role="img" aria-label={`שבע נקודות, קו ניבוי, והסטיות בריבוע. השגיאה ${E.toFixed(2)}`}>
          <defs><clipPath id="clab-fit"><rect x="46" y="8" width="504" height="242" /></clipPath></defs>
          <line x1="46" x2="550" y1="250" y2="250" stroke="#aebbb4" /><line x1="46" x2="46" y1="8" y2="250" stroke="#aebbb4" />
          <g clipPath="url(#clab-fit)">
            {PTS.map(([x, y]) => { const p = w * x + bb, k = Math.abs(P.y(p) - P.y(y)); return <rect key={x} x={P.x(x)} y={Math.min(P.y(p), P.y(y))} width={k} height={k} fill="#f47230" opacity=".28" />; })}
            <line x1={P.x(0)} y1={P.y(bb)} x2={P.x(7.2)} y2={P.y(w * 7.2 + bb)} stroke={C.blue} strokeWidth="3" />
            {PTS.map(([x, y]) => <circle key={x} cx={P.x(x)} cy={P.y(y)} r="6" fill="#163c2b" stroke="#fff" strokeWidth="1.5" />)}
          </g>
          {range(0, 7, 7).map(v => <text key={v} x={P.x(v)} y="267" textAnchor="middle" className="glab-tick">{v}</text>)}
          {[0, 5, 10].map(v => <text key={v} x="38" y={P.y(v) + 4} textAnchor="end" className="glab-tick">{v}</text>)}
          <text x="300" y="283" textAnchor="middle" className="glab-axis">x</text><text x="14" y="130" className="glab-axis">y</text>
        </svg>
        <figcaption dir="rtl">שטח כל ריבוע כתום הוא הסטייה בריבוע של דוגמה אחת. הנתונים מדומים.</figcaption>
      </figure>
      <Stats items={[["השגיאה שלך", E.toFixed(3), good ? "good" : undefined], ["השגיאה המינימלית", Eo.toFixed(3)]]} />
      <Note tone={good ? "good" : undefined}><Rich text={good ? (bias ? "זה הקו הטוב ביותר. ההטיה היא הגובה שבו הקו חותך את הציר האנכי." : "זה הטוב ביותר **בלי הטיה**, והוא עדיין רחוק: הקו חייב לעבור בראשית הצירים. עברי ל״עם $b$״ והשווי.") : "המטרה: להקטין את **הסכום של שטחי הריבועים**. סטייה גדולה אחת יקרה יותר מכמה קטנות."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- gradient descent in one dimension */

const hilly = w => .05 * w ** 4 - .55 * w * w + .28 * w + 2.2, dHilly = w => .2 * w ** 3 - 1.1 * w + .28;
const CURVES = {
  bowl: { label: "קערה אחת", f: w => .5 * w * w, d: w => w, x: [-4, 4], y: [-.6, 8] },
  hills: { label: "שני עמקים", f: hilly, d: dHilly, x: [-4, 4], y: [-.6, 8] }
};
function walk(c, w0, eta, n) { const out = [w0]; for (let i = 0; i < n; i++) { const w = out[out.length - 1]; if (Math.abs(w) > 60) break; out.push(w - eta * c.d(w)); } return out; }
export function Descent({ start = "hills" }) {
  const [k, setK] = useState(start);
  const [w0, setW0] = useState(3.6);
  const [eta, setEta] = useState(.2);
  const [n, setN] = useState(1);
  const c = CURVES[k], all = walk(c, w0, eta, n), w = all[all.length - 1];
  const far = all.some(v => Math.abs(v) > 4.2);
  const still = Math.abs(c.d(w)) < .01;
  return (
    <>
      <div className="glab-controls">
        <Seg label="צורת השגיאה" value={k} onChange={v => { setK(v); setN(0); }} options={Object.entries(CURVES).map(([value, v]) => ({ value, label: v.label }))} />
        <Slider label="נקודת ההתחלה" value={w0} min={-3.8} max={3.8} step={.1} onChange={v => { setW0(v); setN(0); }} show={num(w0, 1)} />
        <Slider label="קצב הלמידה η" value={eta} min={.02} max={k === "bowl" ? 2.3 : 1.2} step={.02} onChange={setEta} show={eta.toFixed(2)} />
      </div>
      <div className="glab-actions">
        <button type="button" onClick={() => setN(Math.min(60, n + 1))}>צעד אחד</button>
        <button type="button" onClick={() => setN(Math.min(60, n + 10))}>עשרה צעדים</button>
        <button type="button" disabled={!n} onClick={() => setN(0)}>מההתחלה</button>
      </div>
      <Plot height={250} x={c.x} y={c.y} xTicks={[-4, -2, 0, 2, 4]} yTicks={[0, 4, 8]} xLabel="w" yLabel="E(w)" desc="עקומת השגיאה והצעדים עליה"
        series={[{ name: "השגיאה", color: C.blue, pts: range(-4, 4, 160).map(v => [v, c.f(v)]) }, { name: "", color: "#f9b48f", thin: true, pts: all.map(v => [v, c.f(v)]) }, { name: "הצעדים עד כה", color: "#f9a273", dots: true, r: 4, pts: all.slice(0, -1).map(v => [v, c.f(v)]) }, { name: "עכשיו", color: C.orange, dots: true, r: 7, pts: [[w, c.f(w)]] }]} />
      <Stats items={[["צעדים", String(n)], ["w", num(w)], ["השיפוע כאן", num(c.d(w))], ["הצעד הבא: −η·שיפוע", num(-eta * c.d(w))]]} />
      <Note tone={far ? "warn" : still ? "good" : undefined}><Rich text={far ? "הצעדים גדולים מדי: כל צעד עובר את המינימום ונוחת גבוה יותר. זו **התבדרות**." : still ? (k === "hills" && w > 0 ? "הגענו למינימום, אבל **רק מקומי**: העמק השמאלי עמוק יותר. נקודת התחלה אחרת תגיע אליו." : "השיפוע כמעט אפס, ולכן הצעדים נעצרים מעצמם. הגענו למינימום.") : "השיפוע חיובי? זזים שמאלה. שלילי? זזים ימינה. הצעדים מתקצרים כשהשיפוע קטן, גם כש־η קבוע."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- gradient descent in two dimensions */

export function Descent2() {
  const [eta, setEta] = useState(.1);
  const [p, setP] = useState([-2.6, 2.4]);
  const path = useMemo(() => { const o = [p]; for (let i = 0; i < 25; i++) { const [x, y] = o[i]; if (Math.hypot(x, y) > 50) break; o.push([x - eta * 2 * x, y - eta * 4 * y]); } return o; }, [p, eta]);
  const bad = eta >= .5;
  return (
    <>
      <Slider label="קצב הלמידה η" value={eta} min={.02} max={.56} step={.02} onChange={setEta} show={eta.toFixed(2)} />
      <Plane x={[-3, 3]} y={[-3, 3]} paint={(x, y) => shade((x * x + 2 * y * y) / 27, 14)} ticksX={[-3, -2, -1, 0, 1, 2, 3]} xLabel="w₁" yLabel="w₂" desc="קווי גובה של השגיאה ומסלול הירידה" onPick={(x, y) => setP([x, y])}>
        {(X, Y) => <>
          <polyline points={path.map(q => `${X(q[0])},${Y(q[1])}`).join(" ")} fill="none" stroke="#163c2b" strokeWidth="2" />
          {path.map((q, i) => <circle key={i} cx={X(q[0])} cy={Y(q[1])} r={i ? 4 : 7} fill={i ? "#163c2b" : C.orange} stroke="#fff" strokeWidth="1.5" />)}
        </>}
      </Plane>
      <Note tone={bad ? "warn" : undefined}><Rich text={bad ? "בציר $w_2$ המשטח תלול יותר, ושם הצעדים כבר לא מתכנסים. **מספיק כיוון תלול אחד כדי להרוס את הלמידה.**" : eta > .27 ? "המסלול מזגזג: הוא עובר את התחתית בכיוון התלול ומתקן בכל פעם." : "השגיאה כאן היא $w_1^2+2w_2^2$. כל צעד יוצא **במאונך לקו הגובה**. לחצי על המפה כדי לבחור התחלה אחרת."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- the guessing game */

export function Guess({ mu = 10, b0 = 25 }) {
  const [eta, setEta] = useState(.3);
  const [runs, setRuns] = useState(1);
  const [seed, setSeed] = useState(4);
  const n = 30;
  const all = useMemo(() => { const r = rng(seed * 97 + 5); return Array.from({ length: runs }, () => { const o = [b0]; for (let i = 0; i < n; i++) o.push(Math.max(-1e4, Math.min(1e4, (1 - eta) * o[i] + eta * (mu + 2 * r.n())))); return o; }); }, [eta, runs, seed, mu, b0]);
  const mean = Array.from({ length: n + 1 }, (_, i) => all.reduce((s, o) => s + o[i], 0) / runs);
  const theory = Array.from({ length: n + 1 }, (_, i) => mu + (1 - eta) ** i * (b0 - mu));
  const kind = eta > 2.001 ? "explode" : Math.abs(eta - 2) < .001 ? "two" : eta > 1.001 ? "osc" : Math.abs(eta - 1) < .001 ? "one" : eta < .001 ? "zero" : "smooth";
  const text = {
    zero: "$\\eta=0$: אין למידה. הניחוש נשאר $b_0$ לתמיד.",
    smooth: "$0<\\eta<1$: **התכנסות חלקה.** בכל צעד נשאר אותו חלק $(1-\\eta)$ מהמרחק הממוצע אל $\\mu$.",
    one: "$\\eta=1$: הניחוש הבא הוא פשוט **העתק של הדגימה האחרונה**. בממוצע מגיעים ל־$\\mu$ כבר בצעד הראשון, אבל כל הרצה ממשיכה לקפוץ.",
    osc: "$1<\\eta<2$: **התכנסות תנודתית.** בכל צעד עוברים את $\\mu$ לצד השני, והמרחק קטן.",
    two: "$\\eta=2$: הממוצע קופץ מצד לצד באותו מרחק **לנצח**, בלי להתכנס ובלי לברוח.",
    explode: "$\\eta>2$: **התבדרות.** עוברים את $\\mu$ ומתרחקים ממנו יותר ויותר, אף על פי שכל תיקון הוא בכיוון הנכון."
  }[kind];
  return (
    <>
      <div className="glab-controls">
        <Slider label="קצב הלמידה η" value={eta} min={0} max={2.2} step={.05} onChange={setEta} show={eta.toFixed(2)} />
        <Seg label="כמה הרצות?" value={runs} onChange={setRuns} options={[{ value: 1, label: "1" }, { value: 20, label: "20" }, { value: 200, label: "200" }]} />
        <div className="glab-actions"><button type="button" onClick={() => setSeed(seed + 1)}>דגימות חדשות</button></div>
      </div>
      <Plot height={260} x={[0, n]} y={[-10, 30]} xTicks={[0, 5, 10, 15, 20, 25, 30]} yTicks={[-10, 0, 10, 20, 30]} xLabel="n (updates)" yLabel="b" desc="הניחוש לאורך הלמידה" marks={[{ y: mu, label: "μ" }]}
        series={[...all.slice(0, 12).map(o => ({ name: "", color: runs === 1 ? C.blue : "#a9cdf3", thin: runs > 1, pts: o.map((v, i) => [i, v]) })),
          runs > 1 ? { name: `ממוצע של ${runs} הרצות`, color: C.blue, pts: mean.map((v, i) => [i, v]) } : { name: "הרצה אחת", color: C.blue, dots: true, r: 3, pts: all[0].map((v, i) => [i, v]) },
          { name: "החישוב האנליטי", color: C.orange, dash: true, pts: theory.map((v, i) => [i, v]) }]} />
      <Note tone={kind === "explode" ? "warn" : kind === "smooth" ? "good" : undefined}><Rich text={text} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- exponential with any base */

export function Expo() {
  const [b, setB] = useState(.8);
  const pts = Array.from({ length: 21 }, (_, t) => [t, Math.max(-9, Math.min(9, b ** t))]);
  const kind = b > 1 ? "גידול: הערך מתרחק מאפס בקצב הולך וגובר." : b === 1 ? "הערך לא משתנה." : b > 0 ? "דעיכה חלקה לאפס." : b === 0 ? "אחרי צעד אחד הערך אפס." : b > -1 ? "דעיכה עם החלפת סימן בכל צעד." : b === -1 ? "קפיצה בין 1 ל־(1−) בלי סוף." : "החלפת סימן וגידול: התבדרות תנודתית.";
  return (
    <>
      <Slider label="הבסיס (1−η)" value={b} min={-1.2} max={1.2} step={.1} onChange={v => setB(+v.toFixed(1))} show={`${num(b, 1)}, כלומר η = ${num(1 - b, 1)}`} />
      <Plot height={210} x={[0, 20]} y={[-3, 3]} xTicks={[0, 5, 10, 15, 20]} yTicks={[-2, -1, 0, 1, 2]} xLabel="n" yLabel="baseⁿ" desc="חזקות של הבסיס"
        series={[{ name: "", color: "#a9cdf3", pts }, { name: "החזקה", color: C.blue, dots: true, r: 4, pts }]} />
      <Note tone={Math.abs(b) < 1 ? "good" : "warn"}><Rich text={kind} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- decreasing the learning rate */

export function Schedule() {
  const [k, setK] = useState("n");
  const [seed, setSeed] = useState(2);
  const rate = { const: () => .3, n: i => 1 / i, n2: i => .6 / (i * i) }[k], n = 60;
  const path = useMemo(() => { const r = rng(seed * 31 + 7), o = [25]; for (let i = 1; i <= n; i++) { const e = rate(i); o.push((1 - e) * o[i - 1] + e * (10 + 4 * r.n())); } return o; }, [k, seed]);
  return (
    <>
      <div className="glab-controls">
        <Seg label="איך קצב הלמידה משתנה?" value={k} onChange={setK} options={[{ value: "const", label: "קבוע: 0.3" }, { value: "n", label: "דועך כמו 1/n" }, { value: "n2", label: "דועך כמו 1/n²" }]} />
        <div className="glab-actions"><button type="button" onClick={() => setSeed(seed + 1)}>דגימות חדשות</button></div>
      </div>
      <Plot height={230} x={[0, n]} y={[0, 28]} xTicks={[0, 20, 40, 60]} yTicks={[0, 10, 20]} xLabel="n" yLabel="b" desc="הניחוש לאורך הלמידה" marks={[{ y: 10, label: "μ" }]} legend={false}
        series={[{ name: "b", color: C.blue, pts: path.map((v, i) => [i, v]) }]} />
      <Note tone={k === "n" ? "good" : k === "n2" ? "warn" : undefined}><Rich text={{ const: "מגיעים מהר, אבל **לא נרגעים**: כל דגימה רועשת ממשיכה להזיז את הניחוש.", n: "מתחילים בצעדים גדולים ונרגעים. במקרה הזה הניחוש הוא בדיוק ממוצע הדגימות עד כה.", n2: "הצעדים נגמרים מוקדם מדי. סכום כל הצעדים סופי, ולכן **הלמידה נתקעת לפני $\\mu$**." }[k]} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- online learning of y = 3x with random inputs */

export function OnlineMean() {
  const [eta, setEta] = useState(.3);
  const [runs, setRuns] = useState(200);
  const [seed, setSeed] = useState(3);
  const n = 14, q = 1 - 4 * eta / 3, cut = v => Math.max(-60, Math.min(60, v));
  const all = useMemo(() => { const r = rng(seed * 41 + 9); return Array.from({ length: runs }, () => { const o = [0]; for (let t = 0; t < n; t++) { const x = 2 * r.u(); o.push(cut(o[t] + eta * (3 - o[t]) * x * x)); } return o; }); }, [eta, runs, seed]);
  const kind = eta === 0 ? "אין למידה." : Math.abs(eta - .75) < .001 ? "$q=0$: בממוצע מגיעים ל־3 בצעד אחד." : eta < .75 ? "$0<q<1$: התכנסות בלי תנודות." : eta < 1.499 ? "$-1<q<0$: תנודות שדועכות." : eta < 1.501 ? "$q=-1$: תנודות קבועות, ואין התכנסות." : "$q<-1$: התבדרות.";
  return (
    <>
      <div className="glab-controls">
        <Slider label="קצב הלמידה η" value={eta} min={0} max={1.7} step={.05} onChange={setEta} show={eta.toFixed(2)} />
        <Seg label="כמה ריצות?" value={runs} onChange={setRuns} options={[{ value: 1, label: "1" }, { value: 200, label: "200" }]} />
        <div className="glab-actions"><button type="button" onClick={() => setSeed(seed + 1)}>דגימות חדשות</button></div>
      </div>
      <Plot height={250} x={[0, n]} y={[-4, 10]} xTicks={[0, 2, 4, 6, 8, 10, 12, 14]} yTicks={[-4, 0, 3, 6, 10]} xLabel="t" yLabel="w" desc="המשקל לאורך הלמידה" marks={[{ y: 3, label: "w = 3" }]}
        series={[...all.slice(0, 12).map(o => ({ name: "", color: runs === 1 ? C.blue : "#a9cdf3", thin: runs > 1, pts: o.map((v, i) => [i, v]) })), { name: runs > 1 ? "ממוצע הריצות" : "ריצה אחת", color: C.blue, pts: Array.from({ length: n + 1 }, (_, t) => [t, all.reduce((s, o) => s + o[t], 0) / runs]) }, { name: "החישוב: $3-3q^t$", color: C.orange, dash: true, pts: Array.from({ length: n + 1 }, (_, t) => [t, 3 - 3 * q ** t]) }]} />
      <Stats items={[["$q=1-\\frac43\\eta$", num(q)], ["התוחלת אחרי 5 צעדים", num(3 - 3 * q ** 5)]]} />
      <Note tone={eta > 1.49 ? "warn" : eta > 0 ? "good" : undefined}><Rich text={kind} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- training and generalisation error */

// Least squares for a polynomial with an optional weight penalty.
export function polyfit(pts, deg, lambda = 0, bias = false) {
  const m = deg + 1, A = Array.from({ length: m }, () => Array(m + 1).fill(0));
  for (const [x, y] of pts) { const v = Array.from({ length: m }, (_, i) => x ** i); for (let i = 0; i < m; i++) { for (let j = 0; j < m; j++) A[i][j] += v[i] * v[j] / pts.length; A[i][m] += v[i] * y / pts.length; } }
  for (let i = 0; i < m; i++) A[i][i] += (i || bias ? lambda : 0) + 1e-9;
  for (let i = 0; i < m; i++) { let p = i; for (let r = i + 1; r < m; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; for (let r = 0; r < m; r++) if (r !== i) { const k = A[r][i] / A[i][i]; for (let c = i; c <= m; c++) A[r][c] -= k * A[i][c]; } }
  return A.map((r, i) => r[m] / r[i]);
}
export const poly = (c, x) => c.reduce((s, a, i) => s + a * x ** i, 0);
const truth = x => Math.sin(2.6 * x) + .4 * x;
const sample = (n, seed, sd = .28) => { const r = rng(seed); return Array.from({ length: n }, (_, i) => { const x = -1 + 2 * (i + .15 + .7 * r.u()) / n; return [x, truth(x) + sd * r.n()]; }); };
const TEST = sample(400, 991);
const err = (c, pts) => pts.reduce((s, [x, y]) => s + (poly(c, x) - y) ** 2, 0) / (2 * pts.length);
export function Overfit({ lambda = false }) {
  const [deg, setDeg] = useState(lambda ? 9 : 3);
  const [n, setN] = useState(10);
  const [seed, setSeed] = useState(3);
  const [l, setL] = useState(-6);
  const lam = lambda && l > -6 ? 10 ** l : 0;
  const pts = useMemo(() => sample(n, seed), [n, seed]);
  const fit = polyfit(pts, deg, lam), tr = err(fit, pts), te = err(fit, TEST);
  const curve = useMemo(() => (lambda ? range(-6, 1, 28).map(v => { const c = polyfit(pts, deg, v > -6 ? 10 ** v : 0); return [v, err(c, pts), err(c, TEST)]; }) : range(0, 9, 9).map(d => { const c = polyfit(pts, d); return [d, err(c, pts), err(c, TEST)]; })), [pts, deg, lambda]);
  const cap = v => Math.min(.32, v), state = te > .16 && tr < .05 ? "over" : tr > .08 ? "under" : "ok";
  return (
    <>
      <div className="glab-controls">
        {lambda ? <Slider label="עוצמת העונש λ" value={l} min={-6} max={1} step={.25} onChange={setL} show={lam ? lam.toPrecision(2) : "0"} />
          : <Slider label="מספר הפרמטרים P" value={deg + 1} min={1} max={10} onChange={v => setDeg(v - 1)} />}
        <Slider label="מספר דוגמאות האימון N" value={n} min={10} max={60} step={5} onChange={setN} />
        <div className="glab-actions"><button type="button" onClick={() => setSeed(seed + 1)}>דוגמאות חדשות</button></div>
      </div>
      <Plot height={240} x={[-1, 1]} y={[-2, 2]} xTicks={[-1, 0, 1]} yTicks={[-1, 0, 1]} xLabel="x" yLabel="y" desc="דוגמאות האימון והמודל שהותאם להן"
        series={[{ name: "הקשר האמיתי", color: "#8a9a92", dash: true, pts: range(-1, 1, 80).map(x => [x, truth(x)]) }, { name: "המודל שנלמד", color: C.blue, pts: range(-1, 1, 200).map(x => [x, poly(fit, x)]) }, { name: "דוגמאות האימון", color: C.orange, dots: true, r: 5, pts }]} />
      <Stats items={[["שגיאת האימון", tr.toFixed(3)], ["שגיאה על 400 דוגמאות חדשות", te > 5 ? "מעל 5" : te.toFixed(3), state === "ok" ? "good" : undefined]]} />
      <Plot height={200} x={lambda ? [-6, 1] : [1, 10]} y={[0, .32]} xTicks={lambda ? [-6, -4, -2, 0] : [1, 2, 4, 6, 8, 10]} yTicks={[0, .1, .2, .3]} xLabel={lambda ? "log10(λ)" : "P"} yLabel="error" desc="שגיאת האימון ושגיאת המבחן" marks={[{ x: lambda ? l : deg + 1, label: "" }]}
        series={[{ name: "אימון", color: C.blue, pts: curve.map(([x, a]) => [lambda ? x : x + 1, cap(a)]) }, { name: "דוגמאות חדשות", color: C.orange, pts: curve.map(([x, , b]) => [lambda ? x : x + 1, cap(b)]) }]} />
      <Note tone={state === "ok" ? "good" : "warn"}><Rich text={state === "over" ? "**התאמת יתר:** המודל עובר כמעט בכל נקודת אימון, כולל הרעש שלה, ונכשל על דוגמאות חדשות." : state === "under" ? "**התאמת חסר:** המודל פשוט מדי, ולכן הוא טועה גם על דוגמאות האימון." : lambda ? "איזון טוב: העונש מרגיע את המשקלים, אבל לא מוחק את הצורה." : "איזון טוב. נסי להגדיל את $P$ בלי להוסיף דוגמאות, ואז להוסיף דוגמאות."} /></Note>
    </>
  );
}
