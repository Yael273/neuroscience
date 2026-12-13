import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Slider, Stats, Plot, C, range, rng } from "./labKit";
import { num } from "./CompPlane";

/* Probability for learning: density and cumulative distribution, expectation, generalisation error. */

const erf = z => { const t = 1 / (1 + .3275911 * Math.abs(z)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-z * z); return z < 0 ? -y : y; };
const DIST = {
  ramp: { label: "עולה לינארית", f: x => (x < 0 || x > 10 ? 0 : x / 50), F: x => Math.max(0, Math.min(1, x * x / 100)), x: [0, 10], top: .22, mean: 20 / 3 },
  flat: { label: "אחידה", f: x => (x < 2 || x > 8 ? 0 : 1 / 6), F: x => Math.max(0, Math.min(1, (x - 2) / 6)), x: [0, 10], top: .22, mean: 5 },
  bell: { label: "פעמון", f: x => Math.exp(-((x - 5) ** 2) / 4.5) / (1.5 * Math.sqrt(2 * Math.PI)), F: x => (1 + erf((x - 5) / (1.5 * Math.SQRT2))) / 2, x: [0, 10], top: .3, mean: 5 }
};

/* ---------------------------------------------------------------- pdf and cdf side by side */

export function Density() {
  const [k, setK] = useState("ramp");
  const [a, setA] = useState(3);
  const [b, setB] = useState(5);
  const d = DIST[k], lo = Math.min(a, b), hi = Math.max(a, b), p = d.F(hi) - d.F(lo);
  const ys = [0, .1, .2];
  return (
    <>
      <div className="glab-controls">
        <Seg label="צורת הצפיפות" value={k} onChange={setK} options={Object.entries(DIST).map(([value, v]) => ({ value, label: v.label }))} />
        <Slider label="מ־a" value={a} min={0} max={10} step={.1} onChange={setA} show={num(a, 1)} />
        <Slider label="עד b" value={b} min={0} max={10} step={.1} onChange={setB} show={num(b, 1)} />
      </div>
      <Plot height={210} x={d.x} y={[0, d.top]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={ys} xLabel="x" yLabel="f(x)" desc="פונקציית הצפיפות" legend={false}
        series={[{ name: "", color: "#a9cdf3", pts: range(lo, hi, 90).flatMap(x => [[x, 0], [x, d.f(x)], [x, 0]]) }, { name: "הצפיפות f", color: C.blue, pts: range(...d.x, 300).map(x => [x, d.f(x)]) }]} marks={[{ x: lo }, { x: hi }]} />
      <Plot height={190} x={d.x} y={[0, 1.05]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[0, .5, 1]} xLabel="x" yLabel="F(x)" desc="ההתפלגות המצטברת" legend={false}
        series={[{ name: "", color: C.orange, dash: true, pts: [[lo, d.F(lo)], [0, d.F(lo)]] }, { name: "", color: C.orange, dash: true, pts: [[hi, d.F(hi)], [0, d.F(hi)]] }, { name: "המצטברת F", color: C.blue, pts: range(...d.x, 200).map(x => [x, d.F(x)]) }, { name: "", color: C.orange, dots: true, r: 6, pts: [[lo, d.F(lo)], [hi, d.F(hi)]] }]} />
      <Stats items={[["$F(b)$", d.F(hi).toFixed(3)], ["$F(a)$", d.F(lo).toFixed(3)], ["$P(a\\le X\\le b)=F(b)-F(a)$", p.toFixed(3), "good"]]} />
      <Note><Rich text={hi - lo < .05 ? "השטח מעל נקודה אחת הוא אפס. לכן $P(X=x)=0$, גם כשהצפיפות שם גבוהה." : "השטח הצבוע למעלה שווה בדיוק ל**הפרש הגבהים** בין שתי הנקודות הכתומות למטה."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- the average approaches the expectation */

const GAMES = {
  red: { label: "רולטה: 100 ש״ח על אדום", draw: u => (u < 18 / 37 ? 100 : -100), mean: -100 / 37, y: [-60, 60], ticks: [-50, 0, 50] },
  die: { label: "קובייה", draw: u => 1 + Math.floor(u * 6), mean: 3.5, y: [1, 6], ticks: [1, 2, 3, 4, 5, 6] }
};
export function Expect() {
  const [k, setK] = useState("red");
  const [n, setN] = useState(3);
  const [seed, setSeed] = useState(5);
  const g = GAMES[k], N = [10, 100, 1000, 10000, 100000][n];
  const pts = useMemo(() => { const r = rng(seed * 53 + 11), o = []; let s = 0; const step = Math.max(1, Math.floor(N / 250)); for (let i = 1; i <= N; i++) { s += g.draw(r.u()); if (i % step === 0 || i === 1) o.push([i, s / i]); } return o; }, [k, N, seed]);
  const last = pts[pts.length - 1][1];
  return (
    <>
      <div className="glab-controls">
        <Seg label="המשחק" value={k} onChange={setK} options={Object.entries(GAMES).map(([value, v]) => ({ value, label: v.label }))} />
        <Slider label="מספר המשחקים" value={n} min={0} max={4} onChange={setN} show={N.toLocaleString("en")} />
        <div className="glab-actions"><button type="button" onClick={() => setSeed(seed + 1)}>לשחק מחדש</button></div>
      </div>
      <Plot height={220} x={[1, N]} y={g.y} xTicks={[1, N / 2, N]} yTicks={g.ticks} xLabel="n" yLabel="mean" desc="הממוצע המצטבר" legend={false} marks={[{ y: g.mean, label: "E[X]" }]} series={[{ name: "הממוצע עד כה", color: C.blue, pts }]} />
      <Stats items={[["הממוצע שהתקבל", num(last)], ["התוחלת", num(g.mean)]]} />
      <Note><Rich text={N < 1000 ? "במעט משחקים הממוצע קופץ הרבה. נסי ״לשחק מחדש״ כמה פעמים." : "ככל שמשחקים יותר, הממוצע מתקרב לתוחלת. **התוחלת עצמה היא לא תוצאה אפשרית**: אין קובייה שנוחתת על 3.5."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- generalisation error as an integral */

const target = x => 5 / x, genErr = w => 25 / 6 - 5 * w + 13 * w * w / 6; // half the mean of (wx - 5/x)^2 on [1,3]
export function GenErr() {
  const [w, setW] = useState(2.2);
  const E = genErr(w), best = 15 / 13, ok = Math.abs(w - best) < .04;
  return (
    <>
      <Slider label="המשקל w" value={w} min={0} max={3} step={.01} onChange={setW} show={num(w)} />
      <div className="glab-actions"><button type="button" onClick={() => setW(1.15)}>המשקל האופטימלי</button></div>
      <Plot height={230} x={[1, 3]} y={[0, 9]} xTicks={[1, 1.5, 2, 2.5, 3]} yTicks={[0, 3, 6, 9]} xLabel="x" yLabel="y" desc="החוק האמיתי והניבוי של הנוירון"
        series={[{ name: "", color: "#f9c9a8", thin: true, pts: range(1, 3, 60).flatMap(x => [[x, target(x)], [x, w * x], [x, target(x)]]) }, { name: "החוק $5/x$", color: "#163c2b", pts: range(1, 3, 80).map(x => [x, target(x)]) }, { name: "הנוירון $wx$", color: C.blue, pts: [[1, w], [3, 3 * w]] }]} />
      <Plot height={180} x={[0, 3]} y={[0, 9]} xTicks={[0, 1, 2, 3]} yTicks={[0, 3, 6, 9]} xLabel="w" yLabel="error" desc="שגיאת ההכללה לפי המשקל" legend={false}
        series={[{ name: "שגיאת ההכללה", color: C.blue, pts: range(0, 3, 100).map(v => [v, genErr(v)]) }, { name: "", color: C.orange, dots: true, r: 7, pts: [[w, E]] }]} />
      <Stats items={[["שגיאת ההכללה", E.toFixed(3), ok ? "good" : undefined], ["המינימום", genErr(best).toFixed(3)]]} />
      <Note tone={ok ? "good" : undefined}><Rich text={ok ? "זה המינימום, $w=\\frac{15}{13}\\approx1.15$. השגיאה **אינה אפס**: קו ישר דרך הראשית לא יכול להתאים ל־$5/x$." : "האזור הכתום הוא הפער בכל $x$. שגיאת ההכללה היא ממוצע הפער **בריבוע** על כל הטווח."} /></Note>
    </>
  );
}
