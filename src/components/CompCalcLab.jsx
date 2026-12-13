import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Slider, Stats, Plot, C, range } from "./labKit";
import { Plane, Arrow, shade, num } from "./CompPlane";

/* Models for the calculus lessons: partial and directional derivatives, the gradient,
   linear approximation, the chain rule along a path and critical points. */

const F = {
  bowl: { label: "x² + y²", f: (x, y) => x * x + y * y, g: (x, y) => [2 * x, 2 * y] },
  saddle: { label: "x² − y²", f: (x, y) => x * x - y * y, g: (x, y) => [2 * x, -2 * y] },
  xy: { label: "x·y", f: (x, y) => x * y, g: (x, y) => [y, x] },
  hill: { label: "−x² − y²", f: (x, y) => -x * x - y * y, g: (x, y) => [-2 * x, -2 * y] },
  long: { label: "x² + 2y²", f: (x, y) => x * x + 2 * y * y, g: (x, y) => [2 * x, 4 * y] },
  waves: {
    label: "שתי גבעות ושני עמקים", f: (x, y) => 4 * Math.sin(1.3 * x) * Math.cos(1.1 * y) * Math.exp(-(x * x + y * y) / 9),
    g: (x, y) => { const h = 1e-4, f = F.waves.f; return [(f(x + h, y) - f(x - h, y)) / (2 * h), (f(x, y + h) - f(x, y - h)) / (2 * h)]; }
  }
};
const R = [-2, 2];
const limits = (f) => { let a = Infinity, b = -Infinity; for (const x of range(...R, 40)) for (const y of range(...R, 40)) { const v = f(x, y); if (v < a) a = v; if (v > b) b = v; } return [a, b]; };

// Heat map with contour-like steps, a point that can be moved and extra drawing on top.
function Surface({ k, p, onPick, children, desc }) {
  const { f } = F[k];
  const [lo, hi] = useMemo(() => limits(f), [k]);
  return (
    <Plane x={R} y={R} deps={[k]} paint={(x, y) => shade((f(x, y) - lo) / (hi - lo), 14)} ticksX={[-2, -1, 0, 1, 2]} xLabel="x" yLabel="y" desc={desc} onPick={(x, y) => onPick([+x.toFixed(2), +y.toFixed(2)])}>
      {(X, Y) => <>
        {children?.(X, Y)}
        <circle cx={X(p[0])} cy={Y(p[1])} r="7" fill={C.orange} stroke="#fff" strokeWidth="2" />
      </>}
    </Plane>
  );
}
const PointSliders = ({ p, setP }) => <>
  <Slider label="x₀" value={p[0]} min={-2} max={2} step={.05} onChange={v => setP([v, p[1]])} show={num(p[0])} />
  <Slider label="y₀" value={p[1]} min={-2} max={2} step={.05} onChange={v => setP([p[0], v])} show={num(p[1])} />
</>;

function Slice({ f, slope, axis, at }) {
  const pts = range(-2, 2, 100).map(v => [v, f(v)]);
  const all = pts.map(q => q[1]), lo = Math.min(...all), hi = Math.max(...all), pad = Math.max(.5, (hi - lo) * .12);
  return (
    <Plot height={235} x={[-2, 2]} y={[lo - pad, hi + pad]} xTicks={[-2, -1, 0, 1, 2]} yTicks={[...new Set([+lo.toFixed(1), +hi.toFixed(1)])]} xLabel={axis} yLabel="f" desc="חתך במשטח ובו המשיק"
      series={[{ name: "החתך", color: C.blue, pts }, { name: "המשיק", color: C.orange, dash: true, pts: [-.9, .9].map(d => [at + d, f(at) + slope * d]) }, { name: "הנקודה", color: C.orange, dots: true, r: 6, pts: [[at, f(at)]] }]} />
  );
}

/* ---------------------------------------------------------------- partial derivative = slope of a slice */

export function Partial() {
  const [k, setK] = useState("bowl");
  const [v, setV] = useState("x");
  const [p, setP] = useState([1, -1]);
  const { f, g } = F[k], d = g(...p), slope = v === "x" ? d[0] : d[1];
  return (
    <>
      <div className="glab-controls">
        <Seg label="הפונקציה" value={k} onChange={setK} options={["bowl", "saddle", "xy"].map(value => ({ value, label: F[value].label }))} />
        <Seg label="גוזרים לפי" value={v} onChange={setV} options={[{ value: "x", label: "x (y קבוע)" }, { value: "y", label: "y (x קבוע)" }]} />
      </div>
      <div className="glab-controls"><PointSliders p={p} setP={setP} /></div>
      <div className="clab-two">
        <Surface k={k} p={p} onPick={setP} desc="מפת הגובה במבט מלמעלה, ובה קו החיתוך">
          {(X, Y) => v === "x" ? <line x1={X(-2)} x2={X(2)} y1={Y(p[1])} y2={Y(p[1])} stroke={C.orange} strokeWidth="2.5" /> : <line x1={X(p[0])} x2={X(p[0])} y1={Y(-2)} y2={Y(2)} stroke={C.orange} strokeWidth="2.5" />}
        </Surface>
        <Slice f={v === "x" ? t => f(t, p[1]) : t => f(p[0], t)} slope={slope} axis={v} at={v === "x" ? p[0] : p[1]} />
      </div>
      <Stats items={[["הגובה f", num(f(...p))], [`הנגזרת החלקית לפי ${v}`, num(slope), "good"]]} />
      <Note><Rich text={`במפה, ירוק כהה הוא גבוה. הקו הכתום הוא החיתוך שבו ${v === "x" ? "y" : "x"} קבוע. בגרף רואים את הגובה לאורך הקו הזה, ו**שיפוע המשיק הוא הנגזרת החלקית**.`} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- gradient and directional derivative */

export function Direction({ start = 120 }) {
  const [k, setK] = useState("bowl");
  const [p, setP] = useState([1, .5]);
  const [a, setA] = useState(start);
  const { f, g } = F[k], d = g(...p), size = Math.hypot(...d);
  const u = [Math.cos(a * Math.PI / 180), Math.sin(a * Math.PI / 180)];
  const D = d[0] * u[0] + d[1] * u[1];
  const ga = (Math.atan2(d[1], d[0]) * 180 / Math.PI + 360) % 360;
  const pts = range(0, 360, 120).map(t => [t, size * Math.cos((t - ga) * Math.PI / 180)]);
  const top = Math.max(1, Math.ceil(size));
  const go = t => setA(Math.round((t + 360) % 360));
  const theta = Math.abs(((a - ga + 540) % 360) - 180);
  return (
    <>
      <div className="glab-controls">
        <Seg label="הפונקציה" value={k} onChange={setK} options={["bowl", "saddle", "long"].map(value => ({ value, label: F[value].label }))} />
        <Slider label="הכיוון u (זווית)" value={a} min={0} max={360} step={1} onChange={setA} show={`${a}°`} />
      </div>
      <div className="glab-actions">
        <button type="button" disabled={size < 1e-6} onClick={() => go(ga)}>עם הגרדיאנט</button>
        <button type="button" disabled={size < 1e-6} onClick={() => go(ga + 180)}>נגד הגרדיאנט</button>
        <button type="button" disabled={size < 1e-6} onClick={() => go(ga + 90)}>מאונך לו</button>
      </div>
      <div className="clab-two">
        <Surface k={k} p={p} onPick={setP} desc="מפת הגובה עם הגרדיאנט ועם הכיוון שנבחר">
          {(X, Y) => <>
            {size > .05 && <Arrow color="ink" width={4} from={[X(p[0]), Y(p[1])]} to={[X(p[0] + d[0] * .3), Y(p[1] + d[1] * .3)]} />}
            <Arrow color="orange" width={3.4} from={[X(p[0]), Y(p[1])]} to={[X(p[0] + u[0] * .75), Y(p[1] + u[1] * .75)]} />
          </>}
        </Surface>
        <Plot height={235} x={[0, 360]} y={[-top, top]} xTicks={[0, 90, 180, 270, 360]} yTicks={[-top, 0, top]} xLabel="direction (degrees)" yLabel="slope" desc="הנגזרת הכיוונית בכל כיוון"
          series={[{ name: "הנגזרת הכיוונית", color: C.blue, pts }, { name: "הכיוון שבחרת", color: C.orange, dots: true, r: 6, pts: [[a, D]] }]} marks={size > .05 ? [{ x: ga, label: "gradient" }] : []} />
      </div>
      <Stats items={[["הגרדיאנט", `(${num(d[0])}, ${num(d[1])})`], ["האורך שלו", num(size)], ["הזווית ביניהם", size > .05 ? `${Math.round(theta)}°` : "–"], ["הנגזרת בכיוון u", num(D), "good"]]} />
      <Note><Rich text={size < .05 ? "כאן הגרדיאנט הוא אפס, ולכן **השיפוע אפס בכל כיוון**. זו נקודה קריטית." : theta < 2 ? "זה הכיוון של **העלייה התלולה ביותר**. הנגזרת שווה לאורך הגרדיאנט." : theta > 178 ? "זו **הירידה התלולה ביותר**, ובה נשתמש כדי להקטין שגיאה." : Math.abs(theta - 90) < 2 ? "מאונך לגרדיאנט: הולכים **לאורך קו גובה**, והשיפוע אפס." : "החץ השחור הוא הגרדיאנט, והכתום הוא הכיוון שלך. לחיצה על המפה מזיזה את הנקודה."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- critical points */

const KIND = {
  bowl: "**מינימום.** לכל כיוון שזזים אליו, הפונקציה עולה. כאן זה גם המינימום הגלובלי.",
  hill: "**מקסימום.** לכל כיוון שזזים אליו, הפונקציה יורדת. כאן זה גם המקסימום הגלובלי.",
  saddle: "**נקודת אוכף.** לאורך $x$ זו תחתית, ולאורך $y$ זו פסגה. הגרדיאנט אפס, אבל זו לא נקודת קיצון."
};
export function Critical() {
  const [k, setK] = useState("saddle");
  const [p, setP] = useState([0, 0]);
  const { f, g } = F[k], d = g(...p), flat = Math.hypot(...d) < .08;
  return (
    <>
      <div className="glab-controls">
        <Seg label="הפונקציה" value={k} onChange={v => { setK(v); setP(v === "waves" ? [.6, .6] : [0, 0]); }} options={["bowl", "hill", "saddle", "waves"].map(value => ({ value, label: F[value].label }))} />
      </div>
      <Surface k={k} p={p} onPick={setP} desc="מפת הגובה של הפונקציה" />
      <div className="clab-two">
        <Slice f={t => f(t, p[1])} slope={d[0]} axis="x" at={p[0]} />
        <Slice f={t => f(p[0], t)} slope={d[1]} axis="y" at={p[1]} />
      </div>
      <Stats items={[["השיפוע לפי x", num(d[0])], ["השיפוע לפי y", num(d[1])], ["האם הגרדיאנט אפס?", flat ? "כן" : "לא", flat ? "good" : undefined]]} />
      <Note tone={flat && k !== "waves" ? "good" : undefined}><Rich text={k === "waves" ? (flat ? "מצאת נקודה קריטית. הביטי בשני החתכים: אם שניהם יורדים לשני הצדדים זו פסגה, אם שניהם עולים זה עמק, ואם אחד עולה ואחד יורד זה אוכף." : "לחצי על המפה וחפשי נקודות שבהן שני המשיקים אופקיים. יש כאן יותר ממינימום אחד: **מינימום מקומי הוא לא בהכרח הנמוך ביותר.**")
        : flat ? KIND[k] : "הגרדיאנט כאן לא אפס, ולכן זו לא יכולה להיות נקודת קיצון פנימית. חזרי למרכז."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- linear approximation in one variable */

export function Tangent() {
  const [x0, setX0] = useState(.6);
  const [dx, setDx] = useState(.8);
  const L = x => Math.sin(x0) + Math.cos(x0) * (x - x0), x = x0 + dx, err = Math.abs(Math.sin(x) - L(x));
  return (
    <>
      <div className="glab-controls">
        <Slider label="נקודת הפיתוח x₀" value={x0} min={0} max={3} step={.05} onChange={setX0} show={num(x0)} />
        <Slider label="המרחק ממנה" value={dx} min={-1.5} max={1.5} step={.05} onChange={setDx} show={num(dx)} />
      </div>
      <Plot height={230} x={[-1.5, 4.5]} y={[-1.4, 2]} xTicks={[-1, 0, 1, 2, 3, 4]} yTicks={[-1, 0, 1, 2]} xLabel="x" yLabel="f" desc="סינוס והקירוב הלינארי שלו"
        series={[{ name: "f(x) = sin x", color: C.blue, pts: range(-1.5, 4.5, 150).map(v => [v, Math.sin(v)]) }, { name: "הקירוב הלינארי", color: C.orange, dash: true, pts: [-1.5, 4.5].map(v => [v, L(v)]) },
          { name: "נקודת הפיתוח", color: C.ink, dots: true, r: 5, pts: [[x0, Math.sin(x0)]] }, { name: "הניבוי", color: C.orange, dots: true, r: 6, pts: [[x, L(x)]] }, { name: "הערך האמיתי", color: C.blue, dots: true, r: 6, pts: [[x, Math.sin(x)]] }]} />
      <Stats items={[["הערך האמיתי", Math.sin(x).toFixed(3)], ["הקירוב", L(x).toFixed(3)], ["הטעות", err.toFixed(3), err < .03 ? "good" : undefined]]} />
      <Note><Rich text="קרבי את הנקודה לנקודת הפיתוח: הטעות קטנה מהר. **הקירוב הלינארי הוא מקומי**, והוא אומר לנו לאן הפונקציה הולכת רק בסביבה הקרובה." /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- membrane voltage around two points */

const V = (x, y) => { const a = x * x / (1 + x * x), b = y * y / (1 + y * y); return (-60 - 240 * b) / (1 + a + 3 * b); };
export function Membrane() {
  const [base, setBase] = useState(1);
  const [x, setX] = useState(1.1);
  const [y, setY] = useState(.9);
  const L = base ? -60 + 10 * (x - y) : -60, real = V(x, y), err = Math.abs(real - L);
  return (
    <>
      <Seg label="נקודת הפיתוח" value={base} onChange={setBase} options={[{ value: 1, label: "(1,1): תנאי ניסוי רגילים" }, { value: 0, label: "(0,0): כמעט בלי נוירוטרנסמיטר" }]} />
      <div className="glab-controls">
        <Slider label="עירור x" value={x} min={0} max={2} step={.05} onChange={setX} show={x.toFixed(2)} />
        <Slider label="עיכוב y" value={y} min={0} max={2} step={.05} onChange={setY} show={y.toFixed(2)} />
      </div>
      <Plot height={230} x={[0, 2]} y={[-75, -45]} xTicks={[0, .5, 1, 1.5, 2]} yTicks={[-70, -60, -50]} xLabel={`excitation x (y = ${y.toFixed(2)})`} yLabel="V (mV)" unit=" mV" desc="מתח הממברנה לפי העירור, לעומת הקירוב הלינארי"
        series={[{ name: "המודל המלא", color: C.blue, pts: range(0, 2, 100).map(v => [v, V(v, y)]) }, { name: "הקירוב הלינארי", color: C.orange, dash: true, pts: [0, 2].map(v => [v, base ? -60 + 10 * (v - y) : -60]) },
          { name: "המצב הנוכחי", color: C.ink, dots: true, r: 6, pts: [[x, real]] }]} />
      <Stats items={[["המודל המלא", `${num(real, 3)} mV`], ["הקירוב", `${num(L, 3)} mV`], ["הטעות", `${err.toFixed(3)} mV`, err < .2 ? "good" : undefined]]} />
      <Note tone={err < .2 ? "good" : undefined}><Rich text={base ? "ליד (1,1) הקירוב אומר משפט פשוט: **עירור פחות עיכוב**. כל 0.1 של עירור מוסיף 1 mV, וכל 0.1 של עיכוב מוריד 1 mV." : "ליד (0,0) שתי הנגזרות אפס, ולכן הקירוב אומר ששינוי קטן לא משפיע. זה נכון רק קרוב לאפס."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- derivative along a path */

export function Path() {
  const [t, setT] = useState(.4);
  const x = Math.cos(t), y = Math.sin(t), a = y * -y, b = x * x, d = a + b;
  return (
    <>
      <Slider label="הזמן t" value={t} min={0} max={6.28} step={.02} onChange={setT} show={t.toFixed(2)} />
      <div className="clab-two">
        <Surface k="xy" p={[x, y]} onPick={(q) => setT((Math.atan2(q[1], q[0]) + 2 * Math.PI) % (2 * Math.PI))} desc="המסילה המעגלית על מפת הגובה של x כפול y">
          {(X, Y) => <>
            <circle cx={X(0)} cy={Y(0)} r={X(1) - X(0)} fill="none" stroke="#163c2b" strokeWidth="2.4" />
            <Arrow color="orange" width={3.4} from={[X(x), Y(y)]} to={[X(x - y * .7), Y(y + x * .7)]} />
          </>}
        </Surface>
        <Plot height={235} x={[0, 6.28]} y={[-.8, .8]} xTicks={[0, 1.57, 3.14, 4.71, 6.28]} yTicks={[-.5, 0, .5]} xLabel="t" yLabel="f" desc="הגובה לאורך המסילה"
          series={[{ name: "f לאורך המסילה", color: C.blue, pts: range(0, 6.28, 160).map(v => [v, .5 * Math.sin(2 * v)]) }, { name: "המשיק", color: C.orange, dash: true, pts: [-.45, .45].map(v => [t + v, x * y + d * v]) }, { name: "עכשיו", color: C.orange, dots: true, r: 6, pts: [[t, x * y]] }]} />
      </div>
      <Stats items={[["התרומה דרך x", num(a)], ["התרומה דרך y", num(b)], ["הסכום: df/dt", num(d), "good"], ["בדיקה: cos(2t)", num(Math.cos(2 * t))]]} />
      <Note><Rich text="כשזזים על המעגל, גם $x$ וגם $y$ משתנים. כל אחד מהם תורם חלק משלו לשינוי בגובה, ו**כלל השרשרת מחבר את שתי התרומות**." /></Note>
    </>
  );
}
