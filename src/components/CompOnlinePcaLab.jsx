import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Slider, Check, Stats, Plot, C, range, rng } from "./labKit";
import { Plane, Arrow, num } from "./CompPlane";
import { eigen, covariance } from "../utils/tinyNet";

/* Online PCA: explained variance, residuals, and the Oja and Sanger learning rules.
   Every cloud of points here is simulated, from a fixed seed. */

const deg = a => (a * Math.PI) / 180;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const norm = v => Math.hypot(v[0], v[1]);
const unit = v => { const n = norm(v) || 1; return [v[0] / n, v[1] / n]; };
const up = v => (v[0] + v[1] * 1e-6 < 0 ? v.map(x => -x) : v);
/* The angle between two directions, ignoring the arrow's sign (0° = same axis). */
const axisAngle = (a, b) => {
  const c = Math.min(1, Math.abs(dot(unit(a), unit(b))));
  return (Math.acos(c) * 180) / Math.PI;
};

/* A centred cloud with a known first principal component. */
function cloud(seed, angle, sx, sy, n = 40) {
  const r = rng(seed), a = deg(angle);
  const p = Array.from({ length: n }, () => {
    const u = sx * r.n(), v = sy * r.n();
    return [u * Math.cos(a) - v * Math.sin(a), u * Math.sin(a) + v * Math.cos(a)];
  });
  const { mean } = covariance(p);
  return p.map(([x, y]) => [x - mean[0], y - mean[1]]);
}

/* ---------------------------------------------------------------- how many components are enough? */

export function Variance() {
  const [p, setP] = useState(8);
  const [decay, setDecay] = useState(.55);
  const [K, setK] = useState(2);
  const [target, setTarget] = useState(90);
  const lam = useMemo(() => range(0, p - 1, p - 1).map(i => Math.pow(decay, i)), [p, decay]);
  const total = lam.reduce((a, b) => a + b, 0);
  const share = lam.map(v => v / total);
  const cum = share.map((_, i) => share.slice(0, i + 1).reduce((a, b) => a + b, 0));
  const need = cum.findIndex(v => v >= target / 100 - 1e-9) + 1;
  const kept = cum[Math.min(K, p) - 1] * 100;
  return (
    <>
      <div className="glab-controls">
        <Slider label="כמה משתנים נמדדו (P)" value={p} min={3} max={12} onChange={v => { setP(v); setK(Math.min(K, v)); }} show={String(p)} />
        <Slider label="כמה מהר דועכים הערכים העצמיים" value={decay} min={.3} max={1} step={.05} onChange={setDecay} show={decay.toFixed(2)} />
        <Slider label="כמה רכיבים שומרים (K)" value={K} min={1} max={p} onChange={setK} show={String(K)} />
        <Seg label="כמה שונות רוצים לשמור" value={target} onChange={setTarget} options={[{ value: 80, label: "80%" }, { value: 90, label: "90%" }, { value: 95, label: "95%" }]} />
      </div>
      <Plot height={230} x={[.4, p + .6]} y={[0, 1.06]} xTicks={range(1, p, p - 1)} yTicks={[0, .25, .5, .75, 1]}
        xLabel="principal component" yLabel="שיעור השונות" desc="שונות מוסברת של כל רכיב, ובמצטבר"
        marks={[{ y: target / 100, label: `${target}%` }, { x: K, label: `K = ${K}`, color: C.aqua }]}
        series={[
          { name: "כל רכיב לבד", color: C.orange, pts: share.map((v, i) => [i + 1, v]) },
          { name: "מצטבר", color: C.blue, pts: cum.map((v, i) => [i + 1, v]) },
          { name: "", color: C.orange, dots: true, r: 4.5, pts: share.map((v, i) => [i + 1, v]) },
          { name: "", color: C.blue, dots: true, r: 4.5, pts: cum.map((v, i) => [i + 1, v]) }
        ]} />
      <Stats items={[
        ["הרכיב הראשון מסביר", `${(share[0] * 100).toFixed(0)}%`],
        [`מה נשמר עם K = ${K}`, `${kept.toFixed(0)}%`, kept >= target ? "good" : "warn"],
        [`רכיבים שדרושים ל־${target}%`, String(need), need < p ? "good" : "warn"],
        ["הדחיסה", need < p ? `מ־${p} מספרים ל־${need}` : "אין דחיסה"]
      ]} />
      <Note tone={need < p ? "good" : "warn"}><Rich text={need >= p
        ? "כשהערכים העצמיים כמעט שווים, אף רכיב לא בולט: צריך את **כולם** כדי להגיע ליעד, ואין מה לדחוס. זה בדיוק המצב של ענן עגול."
        : `שומרים את ${need} הרכיבים הראשונים ומוותרים על השאר. כל דוגמה מיוצגת ב־**${need} מספרים** במקום ${p}, ואיבדנו פחות מ־${100 - target}% מהשונות.`} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- units decide who becomes PC1 */

const BODY = (() => { const r = rng(12); return Array.from({ length: 45 }, () => { const h = 1.72 + .07 * r.n(); return [h, 68 + 25 * (h - 1.72) + 3.5 * r.n()]; }); })();
const fine = v => (Math.abs(v) < .1 ? v.toFixed(4) : num(v));
export function Units() {
  const [cm, setCm] = useState(false);
  const [z, setZ] = useState(false);
  const X = BODY.map(([h, w]) => [cm ? h * 100 : h, w]);
  const { C: cov, mean } = covariance(X);
  const sd = [Math.sqrt(cov[0][0]), Math.sqrt(cov[1][1])];
  const Z = z ? X.map(r => r.map((v, i) => (v - mean[i]) / sd[i])) : X.map(r => r.map((v, i) => v - mean[i]));
  const { C: cz } = covariance(Z), E = eigen(cz), u1 = up(E.vectors[0]);
  const lean = Math.abs(u1[0]) > Math.abs(u1[1]);
  const lim = z ? 3.4 : 22;
  const sx = v => (z || cm ? v : v * 100);     /* in metres the height spread is tiny: draw it scaled */
  const share = E.values[0] / (E.values[0] + E.values[1]);
  return (
    <>
      <div className="glab-controls">
        <Seg label="באילו יחידות נמדד הגובה" value={cm ? 1 : 0} onChange={v => setCm(!!v)} options={[{ value: 0, label: "מטרים" }, { value: 1, label: "סנטימטרים" }]} />
        <Check label="לנרמל כל משתנה בסטיית התקן שלו" checked={z} onChange={setZ} />
      </div>
      <Plane x={[-lim, lim]} y={[-lim, lim]} ticksX={z ? [-3, -1.5, 0, 1.5, 3] : [-20, -10, 0, 10, 20]}
        xLabel={z ? "גובה (מנורמל)" : cm ? "גובה, ס״מ − ממוצע" : "גובה, מ׳ − ממוצע (מתוח ×100)"} yLabel={z ? "משקל (מנורמל)" : "משקל, ק״ג − ממוצע"}
        desc="ענן של גובה מול משקל, והרכיב העיקרי הראשון">
        {(X2, Y2) => <>
          {Z.map(([a, b], i) => <circle key={i} cx={X2(sx(a))} cy={Y2(b)} r="4" fill={C.blue} opacity=".55" />)}
          <Arrow from={[X2(0), Y2(0)]} to={[X2(sx(u1[0]) * lim * .8), Y2(u1[1] * lim * .8)]} color="orange" width={3.4} />
        </>}
      </Plane>
      <Stats items={[
        ["השונות של הגובה", fine(cz[0][0])],
        ["השונות של המשקל", fine(cz[1][1])],
        ["PC1", `(${num(u1[0])}, ${num(u1[1])})`],
        ["השונות שהוא מסביר", `${(share * 100).toFixed(0)}%`]
      ]} />
      <Note tone={z ? "good" : lean && !z ? "warn" : undefined}><Rich text={z
        ? "אחרי נרמול שני המשתנים שווי־זכויות, ו־PC1 נשען על **הקשר** ביניהם ולא על היחידות. התוצאה כבר לא משתנה כשעוברים ממטרים לסנטימטרים."
        : cm
          ? "בסנטימטרים השונות של הגובה גדולה, ולכן PC1 כמעט **מצביע על ציר הגובה**. לא למדנו שום דבר על הנתונים — רק על היחידות."
          : "במטרים השונות של הגובה זעירה מול זו של המשקל, ולכן PC1 כמעט **מצביע על ציר המשקל**. החליפי ליחידות אחרות ותראי שהתשובה מתהפכת."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- residuals, and PC2 inside them */

const RES = cloud(8, 34, 1.75, .62, 34);
const RE = eigen(covariance(RES).C);
export function Residual() {
  const [show, setShow] = useState(0);
  const u1 = up(RE.vectors[0]), u2 = up(RE.vectors[1]);
  const z = RES.map(x => dot(x, u1));
  const hat = z.map(q => [q * u1[0], q * u1[1]]);
  const eps = RES.map((x, i) => [x[0] - hat[i][0], x[1] - hat[i][1]]);
  const lim = 4.4, ticks = [-4, -2, 0, 2, 4];
  return (
    <>
      <Seg label="מה מוצג" value={show} onChange={setShow} options={[{ value: 0, label: "התצפיות" }, { value: 1, label: "והשחזור לפי PC1" }, { value: 2, label: "השאריות" }, { value: 3, label: "PC2 בתוך השאריות" }]} />
      <div className="clab-two">
        <Plane x={[-lim, lim]} y={[-lim, lim]} ticksX={ticks} xLabel="x₁" yLabel="x₂" desc="התצפיות והשחזור שלהן לפי הרכיב הראשון">
          {(X, Y) => <>
            <line x1={X(-9 * u1[0])} y1={Y(-9 * u1[1])} x2={X(9 * u1[0])} y2={Y(9 * u1[1])} stroke="#163c2b" strokeWidth="2" strokeDasharray="6 4" />
            {show >= 1 && RES.map((x, i) => <line key={i} x1={X(x[0])} y1={Y(x[1])} x2={X(hat[i][0])} y2={Y(hat[i][1])} stroke="#f3a57c" strokeWidth="1.6" />)}
            {RES.map(([a, b], i) => <circle key={i} cx={X(a)} cy={Y(b)} r="4" fill={C.blue} opacity={show >= 2 ? .25 : .6} />)}
            {show >= 1 && hat.map(([a, b], i) => <circle key={i} cx={X(a)} cy={Y(b)} r="3.6" fill={C.orange} stroke="#fff" strokeWidth="1.2" />)}
            <text x={X(3.1 * u1[0]) + 6} y={Y(3.1 * u1[1]) - 6} className="glab-tick">PC1</text>
          </>}
        </Plane>
        <Plane x={[-lim, lim]} y={[-lim, lim]} ticksX={ticks} xLabel="x₁ − x̂₁" yLabel="x₂ − x̂₂" desc="וקטורי השארית">
          {(X, Y) => <>
            <line x1={X(-9 * u1[0])} y1={Y(-9 * u1[1])} x2={X(9 * u1[0])} y2={Y(9 * u1[1])} stroke="#c8d6cf" strokeWidth="1.5" strokeDasharray="4 4" />
            {show >= 3 && <line x1={X(-9 * u2[0])} y1={Y(-9 * u2[1])} x2={X(9 * u2[0])} y2={Y(9 * u2[1])} stroke="#163c2b" strokeWidth="2" strokeDasharray="6 4" />}
            {show >= 2 && eps.map(([a, b], i) => <circle key={i} cx={X(a)} cy={Y(b)} r="4" fill={C.red} opacity=".65" />)}
            {show >= 3 && <Arrow from={[X(0), Y(0)]} to={[X(2.6 * u2[0]), Y(2.6 * u2[1])]} color="blue" width={3.2} />}
            {show >= 3 && <text x={X(2.8 * u2[0]) + 4} y={Y(2.8 * u2[1]) - 6} className="glab-tick">PC2</text>}
          </>}
        </Plane>
      </div>
      <Stats items={[
        ["השונות הכוללת", num(RE.values[0] + RE.values[1])],
        ["השונות על PC1", num(RE.values[0])],
        ["השונות שנשארה בשאריות", num(RE.values[1])],
        ["הזווית בין PC1 ל־PC2", "90°"]
      ]} />
      <Note tone={show === 3 ? "good" : undefined}><Rich text={[
        "אלה התצפיות אחרי מירכוז. הקו המקווקו הוא הכיוון שממזער את שגיאת השחזור הריבועית.",
        "הנקודות הכתומות הן השחזור לפי רכיב אחד, והקווים הכתומים הם מה שאבד.",
        "השארית היא בדיוק **הקו הכתום כווקטור**: $\\vec\\varepsilon_i=\\vec x_i-\\hat x_i$. שימי לב שכל השאריות יושבות על קו אחד, ניצב ל־PC1.",
        "מריצים את אותו חיפוש שוב — הפעם על השאריות. הכיוון שמקבלים הוא **PC2**, וכאן בשני ממדים הוא מסביר את כל מה שנשאר."
      ][show]} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- Hebb explodes, Oja converges */

const OJA = cloud(5, 30, 1.6, .55, 36);
const OE = eigen(covariance(OJA).C);
function runRule(rule, eta, steps, w0) {
  const w = [...w0], hist = [[0, norm(w), axisAngle(w, OE.vectors[0])]];
  for (let s = 1; s <= steps; s++) {
    const x = OJA[(s - 1) % OJA.length], y = dot(x, w);
    for (let i = 0; i < 2; i++) w[i] += eta * (rule === "hebb" ? x[i] * y : x[i] * y - y * y * w[i]);
    if (!isFinite(w[0]) || norm(w) > 1e6) { hist.push([s, 1e6, hist[hist.length - 1][2]]); break; }
    hist.push([s, norm(w), axisAngle(w, OE.vectors[0])]);
  }
  return { w, hist };
}
export function Oja() {
  const [rule, setRule] = useState("oja");
  const [eta, setEta] = useState(.02);
  const [steps, setSteps] = useState(0);
  const run = useMemo(() => runRule(rule, eta, Math.max(steps, 1), [.9, -.35]), [rule, eta, steps]);
  const w = steps === 0 ? [.9, -.35] : run.w, len = norm(w), ang = axisAngle(w, OE.vectors[0]);
  const blew = !isFinite(len) || len > 50;
  const lim = 4.2;
  const draw = unit(w).map(v => v * Math.min(3.6, Math.max(.6, len) * 2.2));
  return (
    <>
      <div className="glab-controls">
        <Seg label="כלל הלמידה" value={rule} onChange={v => { setRule(v); setSteps(0); }} options={[{ value: "hebb", label: "הביאני" }, { value: "oja", label: "Oja" }]} />
        <Slider label="קצב הלמידה η" value={eta} min={.005} max={.06} step={.005} onChange={v => { setEta(v); setSteps(0); }} show={eta.toFixed(3)} />
      </div>
      <div className="glab-actions">
        <button type="button" onClick={() => setSteps(s => s + 10)}>עשרה צעדים</button>
        <button type="button" onClick={() => setSteps(s => s + 200)}>מאתיים צעדים</button>
        <button type="button" disabled={!steps} onClick={() => setSteps(0)}>מהתחלה</button>
      </div>
      <div className="clab-two">
        <Plane x={[-lim, lim]} y={[-lim, lim]} ticksX={[-4, -2, 0, 2, 4]} xLabel="x₁" yLabel="x₂" desc="ענן הנקודות ווקטור המשקלים">
          {(X, Y) => <>
            <line x1={X(-9 * OE.vectors[0][0])} y1={Y(-9 * OE.vectors[0][1])} x2={X(9 * OE.vectors[0][0])} y2={Y(9 * OE.vectors[0][1])} stroke="#c8d6cf" strokeWidth="1.5" strokeDasharray="5 4" />
            {OJA.map(([a, b], i) => <circle key={i} cx={X(a)} cy={Y(b)} r="3.6" fill={C.blue} opacity=".45" />)}
            <Arrow from={[X(0), Y(0)]} to={[X(draw[0]), Y(draw[1])]} color="orange" width={3.6} />
            <text x={X(draw[0]) + 8} y={Y(draw[1]) - 6} className="glab-tick">w</text>
          </>}
        </Plane>
        <div className="ilab-col">
          <Plot height={190} x={[0, Math.max(60, steps)]} y={[0, 3]} xTicks={[0, Math.round(Math.max(60, steps) / 2), Math.max(60, steps)]} yTicks={[0, 1, 2, 3]}
            xLabel="צעד למידה" yLabel="אורך הווקטור" legend={false} desc="אורך וקטור המשקלים לאורך הלמידה"
            marks={[{ y: 1 }]}
            series={[{ name: "‖w‖", color: C.orange, pts: run.hist.map(([s, n]) => [s, Math.min(3.2, n)]) }]} />
          <Stats items={[
            ["אורך הווקטור ‖w‖", blew ? "התפוצץ" : num(len), blew ? "warn" : Math.abs(len - 1) < .05 ? "good" : undefined],
            ["הזווית מ־PC1", blew ? "—" : `${ang.toFixed(1)}°`, !blew && ang < 3 ? "good" : undefined],
            ["צעדים", String(steps)]
          ]} />
        </div>
      </div>
      <Note tone={blew ? "warn" : rule === "oja" && steps > 150 && ang < 3 ? "good" : undefined}><Rich text={blew
        ? "הכלל ההביאני **מתבדר**: הפלט גדל, ולכן העדכון גדל, ולכן הפלט גדל עוד. אין שום דבר שבולם את הצמיחה."
        : rule === "hebb"
          ? "הכיוון דווקא מתיישר יפה עם PC1 — אבל שימי לב לאורך בגרף. הוא רק גדל."
          : steps === 0
            ? "לחצי על הצעדים. בכל צעד מוצגת דוגמה אחת, ומחשבים $y=\\vec x\\,\\vec w$ ואז $\\Delta w_i=\\eta\\,(x_iy-y^2w_i)$."
            : ang < 3
              ? "התכנסנו: הווקטור מנורמל לאורך 1 ומצביע לכיוון **PC1** — בלי שחישבנו אף פעם את מטריצת השונות המשותפת."
              : "איבר התיקון $-y^2w_i$ מושך את הווקטור חזרה לאורך 1, והחלק ההביאני מסובב אותו אל כיוון השונות הגדולה."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- Sanger: one neuron per component */

function runSanger(mode, eta, steps) {
  let w1 = [.95, .2], w2 = [-.1, .9];
  for (let s = 1; s <= steps; s++) {
    const x = OJA[(s - 1) % OJA.length], y1 = dot(x, w1), y2 = dot(x, w2);
    const n1 = w1.map((v, i) => v + eta * (x[i] * y1 - y1 * y1 * v));
    const n2 = w2.map((v, i) => v + eta * (mode === "sanger"
      ? y2 * (x[i] - y1 * w1[i]) - y2 * y2 * v
      : x[i] * y2 - y2 * y2 * v));
    w1 = n1; w2 = n2;
  }
  return [w1, w2];
}
export function Sanger() {
  const [mode, setMode] = useState("sanger");
  const [steps, setSteps] = useState(0);
  const [w1, w2] = useMemo(() => (steps ? runSanger(mode, .03, steps) : [[.95, .2], [-.1, .9]]), [mode, steps]);
  const u1 = up(OE.vectors[0]), u2 = up(OE.vectors[1]);
  const a1 = axisAngle(w1, u1), a2 = axisAngle(w2, u2), between = axisAngle(w1, w2);
  const lim = 4.2, same = between < 8;
  return (
    <>
      <div className="glab-controls">
        <Seg label="איך מאמנים את הנוירון השני" value={mode} onChange={v => { setMode(v); setSteps(0); }}
          options={[{ value: "oja", label: "Oja, בנפרד" }, { value: "sanger", label: "Sanger" }]} />
      </div>
      <div className="glab-actions">
        <button type="button" onClick={() => setSteps(s => s + 200)}>מאתיים צעדים</button>
        <button type="button" disabled={!steps} onClick={() => setSteps(0)}>מהתחלה</button>
      </div>
      <Plane x={[-lim, lim]} y={[-lim, lim]} ticksX={[-4, -2, 0, 2, 4]} xLabel="x₁" yLabel="x₂" desc="שני וקטורי משקלים על ענן הנקודות">
        {(X, Y) => <>
          {[u1, u2].map((u, i) => <line key={i} x1={X(-9 * u[0])} y1={Y(-9 * u[1])} x2={X(9 * u[0])} y2={Y(9 * u[1])} stroke="#c8d6cf" strokeWidth="1.5" strokeDasharray="5 4" />)}
          {OJA.map(([a, b], i) => <circle key={i} cx={X(a)} cy={Y(b)} r="3.6" fill={C.blue} opacity=".4" />)}
          <Arrow from={[X(0), Y(0)]} to={[X(2.9 * unit(w1)[0]), Y(2.9 * unit(w1)[1])]} color="orange" width={3.6} />
          <Arrow from={[X(0), Y(0)]} to={[X(2.4 * unit(w2)[0]), Y(2.4 * unit(w2)[1])]} color="blue" width={3.2} />
          <text x={X(3.1 * unit(w1)[0]) + 4} y={Y(3.1 * unit(w1)[1]) - 4} className="glab-tick">w¹</text>
          <text x={X(2.6 * unit(w2)[0]) + 4} y={Y(2.6 * unit(w2)[1]) - 4} className="glab-tick">w²</text>
        </>}
      </Plane>
      <p className="clab-legend"><span><i style={{ background: "#d9541a", height: 3 }} />נוירון 1</span><span><i style={{ background: "#257de0", height: 3 }} />נוירון 2</span></p>
      <Stats items={[
        ["הזווית בין שני הווקטורים", `${between.toFixed(1)}°`, same && steps ? "warn" : steps && Math.abs(between - 90) < 5 ? "good" : undefined],
        ["נוירון 1 מול PC1", `${a1.toFixed(1)}°`, a1 < 3 && steps ? "good" : undefined],
        ["נוירון 2 מול PC2", `${a2.toFixed(1)}°`, a2 < 5 && steps ? "good" : undefined],
        ["צעדים", String(steps)]
      ]} />
      <Note tone={!steps ? undefined : same ? "warn" : "good"}><Rich text={!steps
        ? "שני הנוירונים מתחילים מכיוונים שונים. לחצי על הצעדים ותראי לאן כל אחד הולך."
        : mode === "oja"
          ? "שני הנוירונים אומנו **בנפרד** עם כלל Oja, ולכן שניהם התכנסו לאותו כיוון — PC1. בלי אינטראקציה ביניהם אין סיבה שיימצא משהו חדש."
          : "ב־Sanger מחסירים מהקלט של הנוירון השני את השחזור של הראשון. הוא לומד את כיוון השונות של **השאריות**, כלומר PC2, והווקטורים יוצאים ניצבים."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- a rotation keeps every distance */

const PAIR = cloud(3, 28, 1.7, .7, 26);
/* start with the two points that are farthest apart, so the dashed line is easy to see */
const FAR = (() => { let best = [0, 1], d = 0; for (let a = 0; a < PAIR.length; a++) for (let b = a + 1; b < PAIR.length; b++) { const q = Math.hypot(PAIR[a][0] - PAIR[b][0], PAIR[a][1] - PAIR[b][1]); if (q > d) { d = q; best = [a, b]; } } return best; })();
export function Rotate() {
  const [a, setA] = useState(0);
  const [i, setI] = useState(FAR[0]), [j, setJ] = useState(FAR[1]);
  const c = Math.cos(deg(a)), s = Math.sin(deg(a));
  const turn = ([x, y]) => [c * x + s * y, -s * x + c * y];
  const P = PAIR.map(turn), lim = 4.2;
  const d0 = Math.hypot(PAIR[i][0] - PAIR[j][0], PAIR[i][1] - PAIR[j][1]);
  const d1 = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]);
  const best = eigen(covariance(PAIR).C).vectors[0];
  const bestAngle = (Math.atan2(best[1], best[0]) * 180) / Math.PI;
  const onPc1 = Math.abs(((a - bestAngle) % 180 + 180) % 180) < 4 || Math.abs(((a - bestAngle) % 180 + 180) % 180 - 180) < 4;
  return (
    <>
      <div className="glab-controls">
        <Slider label="בכמה לסובב את הצירים" value={a} min={0} max={180} onChange={setA} show={`${a}°`} />
        <Slider label="איזו נקודה כחולה" value={i} min={0} max={PAIR.length - 1} onChange={setI} show={String(i + 1)} />
        <Slider label="איזו נקודה כתומה" value={j} min={0} max={PAIR.length - 1} onChange={setJ} show={String(j + 1)} />
      </div>
      <Plane x={[-lim, lim]} y={[-lim, lim]} ticksX={[-4, -2, 0, 2, 4]} xLabel="הציר הראשון" yLabel="הציר השני" desc="ענן נקודות שאפשר לסובב, ושתי נקודות מסומנות">
        {(X, Y) => <>
          {P.map(([x, y], k) => <circle key={k} cx={X(x)} cy={Y(y)} r="3.6" fill={C.gray} opacity=".45" />)}
          <line x1={X(P[i][0])} y1={Y(P[i][1])} x2={X(P[j][0])} y2={Y(P[j][1])} stroke="#163c2b" strokeWidth="2" strokeDasharray="5 4" />
          <circle cx={X(P[i][0])} cy={Y(P[i][1])} r="7" fill={C.blue} stroke="#fff" strokeWidth="2" />
          <circle cx={X(P[j][0])} cy={Y(P[j][1])} r="7" fill={C.orange} stroke="#fff" strokeWidth="2" />
        </>}
      </Plane>
      <Stats items={[
        ["המרחק לפני הסיבוב", num(d0)],
        ["המרחק אחרי הסיבוב", num(d1), Math.abs(d0 - d1) < 1e-6 ? "good" : "warn"],
        ["זווית הסיבוב", `${a}°`],
        ["הזווית שמביאה ל־PC1", `${Math.round(((bestAngle % 180) + 180) % 180)}°`, onPc1 ? "good" : undefined]
      ]} />
      <Note tone={onPc1 ? "good" : "good"}><Rich text={onPc1
        ? "זו בדיוק הזווית שבה הציר הראשון עובר לאורך הענן — כלומר בסיס הרכיבים העיקריים. גם כאן המרחק לא השתנה."
        : "סובבי כמה שתרצי: המרחק בין שתי הנקודות **לא זז**. זה בדיוק מה ש־$\\mathbf U\\mathbf U^{T}=\\mathbf I$ אומר."} /></Note>
    </>
  );
}

export const ONLINE_PCA_WIDGETS = { rotatepc: Rotate, variance: Variance, units: Units, residual: Residual, oja: Oja, sanger: Sanger };
export default ONLINE_PCA_WIDGETS;
