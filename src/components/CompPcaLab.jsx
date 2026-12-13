import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Slider, Stats, Plot, C, range, rng } from "./labKit";
import { Plane, Arrow, num } from "./CompPlane";
import { eigen, covariance } from "../utils/tinyNet";

/* Covariance and principal component analysis. All data are simulated, except the exam example. */

const deg = a => a * Math.PI / 180;
const ellipse = (X, Y, m, values, vectors, k = 2) => range(0, 2 * Math.PI, 60).map((t, i) => { const a = k * Math.sqrt(Math.max(0, values[0])) * Math.cos(t), b = k * Math.sqrt(Math.max(0, values[1])) * Math.sin(t); return `${i ? "L" : "M"}${X(m[0] + a * vectors[0][0] + b * vectors[1][0])},${Y(m[1] + a * vectors[0][1] + b * vectors[1][1])}`; }).join("") + "Z";
const up = v => (v[0] + v[1] * 1e-6 < 0 ? v.map(x => -x) : v);

/* ---------------------------------------------------------------- the covariance matrix as a shape */

export function Covariance() {
  const [v1, setV1] = useState(1);
  const [v2, setV2] = useState(1);
  const [r, setR] = useState(.7);
  const c = r * Math.sqrt(v1 * v2), E = eigen([[v1, c], [c, v2]]), vec = E.vectors.map(up), [l1, l2] = E.values.map(v => Math.max(0, v));
  const base = useMemo(() => { const q = rng(21); return Array.from({ length: 160 }, () => [q.n(), q.n()]); }, []);
  const pts = base.map(([a, b]) => [Math.sqrt(v1) * a, Math.sqrt(v2) * (r * a + Math.sqrt(1 - r * r) * b)]);
  return (
    <>
      <div className="glab-controls">
        <Slider label="השונות של x₁" value={v1} min={.2} max={3} step={.1} onChange={setV1} show={num(v1, 1)} />
        <Slider label="השונות של x₂" value={v2} min={.2} max={3} step={.1} onChange={setV2} show={num(v2, 1)} />
        <Slider label="המתאם ρ" value={r} min={-1} max={1} step={.05} onChange={setR} show={num(r)} />
      </div>
      <div className="clab-two">
        <Plane x={[-5, 5]} y={[-5, 5]} ticksX={[-4, -2, 0, 2, 4]} xLabel="x₁" yLabel="x₂" desc="ענן נקודות, האליפסה שלו והרכיבים העיקריים">
          {(X, Y) => <>
            {pts.map(([a, b], i) => <circle key={i} cx={X(a)} cy={Y(b)} r="3" fill={C.blue} opacity=".5" />)}
            <path d={ellipse(X, Y, [0, 0], [l1, l2], vec)} fill="none" stroke="#163c2b" strokeWidth="2" />
            {vec.map((v, i) => <Arrow key={i} from={[X(0), Y(0)]} to={[X(v[0] * 2 * Math.sqrt([l1, l2][i])), Y(v[1] * 2 * Math.sqrt([l1, l2][i]))]} color={i ? "blue" : "orange"} width={3.4} />)}
          </>}
        </Plane>
        <div className="ilab-col">
          <table className="clab-matrix" dir="ltr" aria-label="מטריצת השונות המשותפת"><tbody><tr><td className="is-diag">{num(v1)}</td><td>{num(c)}</td></tr><tr><td>{num(c)}</td><td className="is-diag">{num(v2)}</td></tr></tbody></table>
          <p className="clab-legend"><span><i style={{ background: "#d9541a", height: 3 }} />PC1</span><span><i style={{ background: "#257de0", height: 3 }} />PC2</span></p>
          <Stats items={[["λ₁", num(l1)], ["λ₂", num(l2)], ["λ₁ + λ₂", num(l1 + l2)], ["סכום האלכסון", num(v1 + v2)]]} />
        </div>
      </div>
      <Note><Rich text={Math.abs(r) > .99 ? "מתאם מלא: כל הנקודות על קו אחד, ו־$\\lambda_2=0$. ממד אחד מספיק." : Math.abs(r) < .03 ? (Math.abs(v1 - v2) < .05 ? "אין מתאם, והשונויות שוות: עיגול. כל כיוון טוב כמו כל כיוון אחר." : "אין מתאם: הרכיבים העיקריים הם פשוט הצירים המקוריים.") : "החצים הם **הווקטורים העצמיים** של המטריצה. סכום הערכים העצמיים תמיד שווה לסכום האלכסון."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- look for the best direction by hand */

const CLOUD = (() => { const r = rng(8), a = deg(34); const p = Array.from({ length: 36 }, () => { const u = 1.75 * r.n(), v = .6 * r.n(); return [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a)]; }); const { mean } = covariance(p); return p.map(([x, y]) => [x - mean[0], y - mean[1]]); })();
const CE = eigen(covariance(CLOUD).C);
export function Projection() {
  const [a, setA] = useState(120);
  const u = [Math.cos(deg(a)), Math.sin(deg(a))], z = CLOUD.map(([x, y]) => x * u[0] + y * u[1]), n = CLOUD.length - 1;
  const total = CE.values[0] + CE.values[1], v = z.reduce((s, q) => s + q * q, 0) / n, best = v / CE.values[0];
  return (
    <>
      <Slider label="כיוון הציר" value={a} min={0} max={180} onChange={setA} show={`${a}°`} />
      <Plane x={[-4.5, 4.5]} y={[-4.5, 4.5]} ticksX={[-4, -2, 0, 2, 4]} xLabel="x₁ − mean" yLabel="x₂ − mean" desc="הטלת הנקודות על ציר שאפשר לסובב">
        {(X, Y) => <>
          <line x1={X(-9 * u[0])} y1={Y(-9 * u[1])} x2={X(9 * u[0])} y2={Y(9 * u[1])} stroke="#163c2b" strokeWidth="2" />
          {CLOUD.map(([x, y], i) => <line key={i} x1={X(x)} y1={Y(y)} x2={X(z[i] * u[0])} y2={Y(z[i] * u[1])} stroke="#f3a57c" strokeWidth="1.5" />)}
          {CLOUD.map(([x, y], i) => <circle key={i} cx={X(x)} cy={Y(y)} r="4" fill={C.blue} opacity=".55" />)}
          {z.map((q, i) => <circle key={i} cx={X(q * u[0])} cy={Y(q * u[1])} r="3.6" fill={C.orange} stroke="#fff" />)}
        </>}
      </Plane>
      <Stats items={[["השונות על הציר", v.toFixed(2), best > .995 ? "good" : undefined], ["שגיאת השחזור הממוצעת", (total - v).toFixed(2)], ["הסכום שלהן", total.toFixed(2)], ["שונות מוסברת", `${(100 * v / total).toFixed(0)}%`]]} />
      <Note tone={best > .995 ? "good" : undefined}><Rich text={best > .995 ? "מצאת את **PC1**: השונות הגדולה ביותר, ולכן גם הקווים הכתומים הקצרים ביותר." : v < CE.values[1] * 1.03 ? "זה הכיוון הגרוע ביותר, PC2. כל הנקודות נערמות יחד." : "סובבי את הציר כך שהנקודות הכתומות יתפזרו כמה שיותר. שימי לב לסכום: הוא לא משתנה, ולכן יותר שונות פירושה פחות שגיאה."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- three cameras, one ball */

const CAM = (() => { const r = rng(19); return Array.from({ length: 3 }, () => { const a = [r.n(), r.n(), r.n()], n = Math.hypot(...a), e = a.map(x => x / n), b = [r.n(), r.n(), r.n()], d = b.reduce((s, x, i) => s + x * e[i], 0), g = b.map((x, i) => x - d * e[i]), m = Math.hypot(...g); return [e, g.map(x => x / m)]; }).flat(); })();
export function Cameras() {
  const [d, setD] = useState(1);
  const [noise, setNoise] = useState(0);
  const X = useMemo(() => { const r = rng(4); return Array.from({ length: 400 }, (_, i) => { const t = i / 20, p = [Math.sin(t), d > 1 ? .75 * Math.cos(1.31 * t) : 0, d > 2 ? .6 * Math.sin(1.73 * t + 1) : 0]; return CAM.map(c => c.reduce((s, v, j) => s + v * p[j], 0) + noise * r.n()); }); }, [d, noise]);
  const { values } = eigen(covariance(X).C), tot = values.reduce((a, b) => a + b, 0), cum = values.map((_, i) => values.slice(0, i + 1).reduce((a, b) => a + b, 0) / tot), need = cum.findIndex(v => v >= .95) + 1;
  return (
    <>
      <div className="glab-controls">
        <Seg label="איך הכדור נע?" value={d} onChange={setD} options={[{ value: 1, label: "על קו" }, { value: 2, label: "במישור" }, { value: 3, label: "במרחב" }]} />
        <Slider label="רעש במצלמות" value={noise} min={0} max={.4} step={.05} onChange={setNoise} show={noise.toFixed(2)} />
      </div>
      <Plot height={130} x={[0, 20]} y={[-1.8, 1.8]} xTicks={[0, 5, 10, 15, 20]} yTicks={[-1, 0, 1]} xLabel="time" yLabel="raw" legend={false} desc="ששת אותות המצלמות" series={CAM.map((_, j) => ({ name: "", color: [C.blue, C.orange, C.aqua, C.yellow, C.red, C.gray][j], thin: true, pts: X.map((r, i) => [i / 20, r[j]]) }))} />
      <Plot height={220} x={[.5, 6.5]} y={[0, 1.08]} xTicks={[1, 2, 3, 4, 5, 6]} yTicks={[0, .5, 1]} xLabel="principal component" yLabel="explained" desc="שונות מוסברת של כל רכיב" marks={[{ y: .95, label: "95%" }]}
        series={[{ name: "כל רכיב לבד", color: C.orange, pts: values.map((v, i) => [i + 1, Math.max(0, v / tot)]) }, { name: "מצטבר", color: C.blue, pts: cum.map((v, i) => [i + 1, v]) }, { name: "", color: C.blue, dots: true, r: 5, pts: cum.map((v, i) => [i + 1, v]) }, { name: "", color: C.orange, dots: true, r: 5, pts: values.map((v, i) => [i + 1, Math.max(0, v / tot)]) }]} />
      <Stats items={[["ממדים שנמדדו", "6"], ["רכיבים ל־95% מהשונות", String(need), need === d ? "good" : undefined]]} />
      <Note><Rich text={noise === 0 ? "שישה אותות, אבל רק " + ["", "**לרכיב אחד** יש", "**לשני רכיבים** יש", "**לשלושה רכיבים** יש"][d] + " שונות. PCA מגלה את הממד האמיתי של התנועה, בלי לדעת איפה המצלמות." : need > d ? "הרעש נמצא בכל הכיוונים, ולכן כל הרכיבים קיבלו קצת שונות. עכשיו מספר הממדים הוא **שיקול דעת**." : "גם עם קצת רעש, הקפיצה בגרף עדיין מסגירה כמה ממדים יש."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- encode and reconstruct one example */

const SETS = {
  exam23: { label: "מבחן 2023", mean: [20, 22], C: [[4, 4], [4, 4]], lim: 13, start: [10, 10], step: 1 },
  exam24: { label: "מבחן 2024", mean: [0, 0], C: [[13, 3], [3, 5]], lim: 8, start: [2, 5], step: .5 }
};
export function Encode({ start = "exam24" }) {
  const [k, setK] = useState(start);
  const [K, setKK] = useState(1);
  const [d, setD] = useState(SETS[start].start);
  const S = SETS[k], E = eigen(S.C), U = E.vectors.map(v => (v[0] < 0 && k === "exam23" ? v.map(x => -x) : v)).map((v, i) => (k === "exam24" && i === 1 ? [-Math.abs(v[0]), Math.abs(v[1])] : v[0] < 0 && i === 0 ? v.map(x => -x) : v));
  const z = U.map(u => u[0] * d[0] + u[1] * d[1]), r = [0, 1].map(i => U.slice(0, K).reduce((s, u, j) => s + u[i] * z[j], 0)), err = Math.hypot(d[0] - r[0], d[1] - r[1]);
  const at = v => v.map((q, i) => num(q + S.mean[i])).join(", "), snap = v => Math.round(v / S.step) * S.step, m = S.lim;
  const ticks = [-1, -.5, 0, .5, 1].map(q => q * (m > 10 ? 12 : 8));
  return (
    <>
      <div className="glab-controls">
        <Seg label="הנתונים" value={k} onChange={v => { setK(v); setD(SETS[v].start); }} options={Object.entries(SETS).map(([value, v]) => ({ value, label: v.label }))} />
        <Seg label="כמה רכיבים לשמור?" value={K} onChange={setKK} options={[{ value: 1, label: "1" }, { value: 2, label: "2" }]} />
      </div>
      <Plane x={[-m, m]} y={[-m, m]} ticksX={ticks} xLabel="x₁ − mean" yLabel="x₂ − mean" desc="דוגמה, הקידוד שלה והשחזור" onPick={(a, b) => setD([snap(a), snap(b)])}>
        {(X, Y) => <>
          {U.map((u, i) => <line key={i} x1={X(-30 * u[0])} y1={Y(-30 * u[1])} x2={X(30 * u[0])} y2={Y(30 * u[1])} stroke={i ? "#8fb9ec" : "#d9541a"} strokeWidth={i ? 1.5 : 2.2} strokeDasharray={i ? "5 5" : undefined} />)}
          <path d={ellipse(X, Y, [0, 0], E.values, U)} fill="#257de022" stroke="#257de0" strokeWidth={E.values[1] < 1e-6 ? 5 : 1.5} />
          <line x1={X(d[0])} y1={Y(d[1])} x2={X(r[0])} y2={Y(r[1])} stroke="#163c2b" strokeWidth="2" strokeDasharray="4 4" />
          <circle cx={X(d[0])} cy={Y(d[1])} r="8" fill={C.blue} stroke="#fff" strokeWidth="2" />
          <rect x={X(r[0]) - 6} y={Y(r[1]) - 6} width="12" height="12" fill={C.orange} stroke="#fff" strokeWidth="2" />
        </>}
      </Plane>
      <p className="clab-legend"><span><i style={{ background: C.blue, borderRadius: 9 }} />הדוגמה (לחצי כדי להזיז)</span><span><i style={{ background: C.orange }} />השחזור</span></p>
      <Stats items={[["הדוגמה", `(${at(d)})`], ["הקוד", K === 1 ? num(z[0]) : `(${num(z[0])}, ${num(z[1])})`], ["השחזור", `(${at(r)})`], ["המרחק ביניהם", num(err), err < .01 ? "good" : undefined]]} />
      <Note tone={err < .01 ? "good" : undefined}><Rich text={K === 2 ? "שומרים את כל הרכיבים, ולכן השחזור מדויק תמיד. לא חסכנו דבר." : err < .01 ? "הדוגמה יושבת בדיוק על PC1, ולכן **מספר אחד** מספיק לשחזר אותה." : "מה שאבד הוא החלק שלאורך PC2: הקו המקווקו, שניצב ל־PC1."} /></Note>
    </>
  );
}
