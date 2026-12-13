import React, { useState } from "react";
import { Rich, Seg, Note, Slider, Stats, Plot, C, range } from "./labKit";
import { Plane, boundary, num, ON, OFF } from "./CompPlane";

/* Models for lecture 1 and tutorial 1: the optimal path of Elvis, a single artificial neuron,
   logic gates, the XOR network and regions of the plane (registered in CompLab.jsx). */

/* ---------------------------------------------------------------- Elvis: the fastest way to the ball */

export function Elvis() {
  const X = 10, Z = 15;
  const [y, setY] = useState(8);
  const [r, setR] = useState(6.4);
  const [s, setS] = useState(.92);
  const T = v => (Z - v) / r + Math.hypot(X, v) / s;
  const raw = r > s ? X / Math.sqrt((r / s) ** 2 - 1) : Z;
  const best = Math.min(Z, raw);
  const near = Math.abs(y - best) < .3;
  const px = v => 40 + v * 30; // metres along the beach to pixels
  const entry = Z - y;
  const set = (label, v) => <button type="button" onClick={() => setY(v)}>{label}</button>;
  return (
    <>
      <div className="glab-controls">
        <Slider label="y: כמה לפני הנקודה שמול הכדור נכנסים למים" value={y} min={0} max={Z} step={.05} onChange={setY} show={`${y.toFixed(1)} m`} />
        <Slider label="מהירות ריצה r" value={r} min={1} max={8} step={.1} onChange={setR} show={`${r.toFixed(1)} m/s`} />
        <Slider label="מהירות שחייה s" value={s} min={.5} max={4} step={.02} onChange={setS} show={`${s.toFixed(2)} m/s`} />
      </div>
      <div className="glab-actions">
        {set("ישר למים (הדרך הקצרה)", Z)}
        {set("לרוץ עד מול הכדור", 0)}
        {set("הזמן הקצר ביותר", best)}
      </div>
      <figure className="clab-wide" dir="ltr">
        <svg viewBox="0 0 530 250" role="img" aria-label={`מסלול הריצה והשחייה: כניסה למים ${y.toFixed(1)} מטר לפני הנקודה שמול הכדור`}>
          <rect width="530" height="178" fill="#dcebfb" /><rect y="178" width="530" height="72" fill="#f6ead2" />
          <line x1={px(Z)} x2={px(Z)} y1="40" y2="178" stroke="#8a9a92" strokeDasharray="4 4" />
          <text x={px(Z) - 8} y="168" textAnchor="end" className="glab-axis">x = {X} m</text>
          <line x1={px(0)} y1="192" x2={px(entry)} y2="192" stroke={C.orange} strokeWidth="5" strokeLinecap="round" />
          <line x1={px(entry)} y1="190" x2={px(Z)} y2="40" stroke={C.blue} strokeWidth="5" strokeLinecap="round" />
          <circle cx={px(Z)} cy="36" r="10" fill="#f2c200" stroke="#163c2b" strokeWidth="1.5" />
          <circle cx={px(0)} cy="192" r="9" fill="#163c2b" />
          <text x={px(0)} y="217" textAnchor="middle" className="glab-mark">Elvis</text>
          {y > .7 && <><line x1={px(entry)} x2={px(Z)} y1="226" y2="226" stroke="#163c2b" /><text x={(px(entry) + px(Z)) / 2} y="243" textAnchor="middle" className="glab-mark">y = {y.toFixed(1)} m</text></>}
        </svg>
        <figcaption dir="rtl"><b style={{ color: "#b4410a" }}>כתום</b>: ריצה על החוף. <b style={{ color: "#1c5fae" }}>כחול</b>: שחייה.</figcaption>
      </figure>
      <Stats items={[["זמן ריצה", `${((Z - y) / r).toFixed(2)} s`], ["זמן שחייה", `${(Math.hypot(X, y) / s).toFixed(2)} s`], ["זמן כולל T(y)", `${T(y).toFixed(2)} s`, near ? "good" : undefined], ["y האופטימלי", `${best.toFixed(2)} m`]]} />
      <Plot height={200} x={[0, Z]} y={[Math.floor(T(best)) - 1, Math.ceil(Math.max(T(0), T(Z))) + 1]} xTicks={[0, 3, 6, 9, 12, 15]} yTicks={[...new Set([Math.ceil(T(best)), Math.ceil(Math.max(T(0), T(Z)))])]}
        xLabel="y (m)" yLabel="T(y) (s)" desc="זמן ההגעה כפונקציה של נקודת הכניסה" unit=" s" xUnit="m"
        series={[{ name: "T(y)", color: C.blue, pts: range(0, Z, 150).map(v => [v, T(v)]) }, { name: "הבחירה שלך", color: C.orange, dots: true, r: 6, pts: [[y, T(y)]] }]}
        marks={[{ x: best, label: `min: y* = ${best.toFixed(2)}` }]} />
      <Note tone={near ? "good" : undefined}><Rich text={r <= s ? "כשהשחייה מהירה לפחות כמו הריצה, אין סיבה לרוץ: עדיף להיכנס מייד למים." : near ? "זו נקודת המינימום של $T(y)$: הנגזרת כאן אפס, וכל שינוי של $y$ מאריך את הזמן." : y > best ? "הכניסה מוקדמת מדי: יותר מדי זמן בשחייה האיטית. הגרף יורד כשמקטינים את $y$." : "הכניסה מאוחרת מדי: המסלול במים כמעט אנכי, ועוד קצת ריצה כבר לא חוסכת שחייה."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- one neuron, one input */

export const ACT = {
  identity: { label: "זהות", f: z => z, range: [-4, 4], ticks: [-4, 0, 4] },
  heaviside: { label: "Heaviside", f: z => (z >= 0 ? 1 : 0), range: [-.25, 1.25], ticks: [0, 1] },
  sign: { label: "Sign", f: z => (z >= 0 ? 1 : -1), range: [-1.4, 1.4], ticks: [-1, 0, 1] },
  sigmoid: { label: "סיגמואיד", f: z => 1 / (1 + Math.exp(-z)), range: [-.25, 1.25], ticks: [0, .5, 1] },
  relu: { label: "ReLU", f: z => Math.max(0, z), range: [-.5, 4], ticks: [0, 2, 4] }
};
export function Activation({ start = "sigmoid", only }) {
  const [k, setK] = useState(start);
  const [w, setW] = useState(1);
  const [b, setB] = useState(0);
  const [x, setX] = useState(1.5);
  const a = ACT[k], z = w * x + b, y = a.f(z);
  const step = k === "heaviside" || k === "sign";
  const pts = range(-5, 5, 800).map(v => [v, a.f(w * v + b)]);
  const cross = Math.abs(w) > .01 ? -b / w : null;
  return (
    <>
      <Seg label="פונקציית האקטיבציה" value={k} onChange={setK} options={Object.entries(ACT).filter(([id]) => !only || only.includes(id)).map(([value, v]) => ({ value, label: v.label }))} />
      <div className="glab-controls">
        <Slider label="הקלט x" value={x} min={-5} max={5} step={.1} onChange={setX} show={num(x, 1)} />
        <Slider label="המשקל w" value={w} min={-3} max={3} step={.1} onChange={setW} show={num(w, 1)} />
        <Slider label="ההטיה b" value={b} min={-4} max={4} step={.1} onChange={setB} show={num(b, 1)} />
      </div>
      <div className="clab-chain" dir="ltr">
        <span><small>x</small><b>{num(x, 1)}</b></span><i>× w + b</i>
        <span><small>z</small><b>{num(z)}</b></span><i>g(z)</i>
        <span className="is-out"><small>y</small><b>{num(y)}</b></span>
      </div>
      <Plot height={220} x={[-5, 5]} y={a.range} xTicks={[-4, -2, 0, 2, 4]} yTicks={a.ticks} xLabel="x" yLabel="y" desc={`פלט הנוירון לפי הקלט, עם ${a.label}`}
        series={[{ name: "y = g(wx + b)", color: C.blue, pts }, { name: "הקלט הנוכחי", color: C.orange, dots: true, r: 6, pts: [[x, y]] }]}
        marks={cross != null && cross > -5 && cross < 5 ? [{ x: cross, label: "z = 0" }] : []} />
      <Note><Rich text={step ? "הפלט קופץ בדיוק במקום שבו $z=0$, כלומר ב־$x=-b/w$. **ההטיה מזיזה את הקפיצה, והסימן של המשקל קובע לאיזה צד היא פונה.**"
        : k === "sigmoid" ? "במקום שבו $z=0$ הפלט הוא בדיוק 0.5. **משקל גדול הופך את המעבר לתלול**, וההטיה מזיזה אותו הצידה."
          : k === "relu" ? "כל עוד $z$ שלילי הפלט אפס. מעל הסף הפלט גדל בקו ישר, בלי תקרה." : "בלי עיבוד נוסף: הפלט הוא הסכום המשוקלל עצמו. **נוירון כזה הוא נוירון לינארי.**"} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- one threshold neuron, two inputs */

const GATES = {
  OR: { f: (a, b) => a || b, w: [1, 1, -.5] },
  AND: { f: (a, b) => a && b, w: [1, 1, -1.5] },
  INHIBIT: { f: (a, b) => a && !b, w: [1, -1, -.5] },
  NOR: { f: (a, b) => !(a || b), w: [-1, -1, .5] },
  XOR: { f: (a, b) => a !== b, w: null }
};
const PAIRS = [[0, 0], [0, 1], [1, 0], [1, 1]];
const H = z => (z >= -1e-9 ? 1 : 0);
export function Gate({ start = "OR", options = ["OR", "AND", "INHIBIT", "XOR"] }) {
  const [g, setG] = useState(start);
  const [w, setW] = useState([.4, 1, -1]);
  const gate = GATES[g];
  const rows = PAIRS.map(([a, b]) => { const z = w[0] * a + w[1] * b + w[2], y = H(z), want = +Boolean(gate.f(a, b)); return { a, b, z, y, want, ok: y === want }; });
  const right = rows.filter(r => r.ok).length;
  const line = boundary(...w);
  const set = i => v => setW(o => o.map((x, j) => (j === i ? v : x)));
  return (
    <>
      <div className="glab-controls">
        <Seg label="השער שרוצים לבנות" value={g} onChange={setG} options={options.map(value => ({ value, label: value }))} />
        <div className="glab-actions"><button type="button" disabled={!gate.w} onClick={() => setW(gate.w)}>הפתרון מהשיעור</button></div>
      </div>
      <div className="glab-controls">
        <Slider label="המשקל w₁" value={w[0]} min={-2} max={2} step={.1} onChange={set(0)} show={num(w[0], 1)} />
        <Slider label="המשקל w₂" value={w[1]} min={-2} max={2} step={.1} onChange={set(1)} show={num(w[1], 1)} />
        <Slider label="ההטיה b" value={w[2]} min={-2.5} max={2.5} step={.1} onChange={set(2)} show={num(w[2], 1)} />
      </div>
      <div className="clab-two">
        <Plane x={[-.6, 1.6]} y={[-.6, 1.6]} paint={(a, b) => (H(w[0] * a + w[1] * b + w[2]) ? ON : OFF)} deps={w} ticksX={[0, 1]} xLabel="x₁" yLabel="x₂" desc="האזור הכחול הוא האזור שבו הנוירון יורה">
          {(X, Y) => <>
            {line && <line x1={X(line[0][0])} y1={Y(line[0][1])} x2={X(line[1][0])} y2={Y(line[1][1])} stroke="#163c2b" strokeWidth="2.4" />}
            {rows.map(r => <g key={`${r.a}${r.b}`}>
              <circle cx={X(r.a)} cy={Y(r.b)} r="11" fill={r.want ? "#163c2b" : "#fff"} stroke={r.ok ? "#163c2b" : C.red} strokeWidth={r.ok ? 2 : 4.5} />
              {!r.ok && <text x={X(r.a) + 16} y={Y(r.b) - 10} className="glab-mark" fill={C.red}>✗</text>}
            </g>)}
          </>}
        </Plane>
        <div className="ilab-col">
          <table className="alab-table clab-table" dir="ltr">
            <thead><tr><th>x₁</th><th>x₂</th><th>z</th><th>y</th><th>{g}</th></tr></thead>
            <tbody>{rows.map(r => <tr key={`${r.a}${r.b}`} className={r.ok ? "" : "is-bad"}><td>{r.a}</td><td>{r.b}</td><td>{num(r.z)}</td><td><b>{r.y}</b></td><td>{r.want}</td></tr>)}</tbody>
          </table>
          <p className="clab-key">עיגול מלא: רוצים 1. עיגול ריק: רוצים 0. רקע כחול: הנוירון מחזיר 1.</p>
        </div>
      </div>
      <Note tone={right === 4 ? "good" : g === "XOR" ? "warn" : undefined}><Rich text={right === 4 ? `**בנית את השער ${g}.** הקו מפריד בין העיגולים המלאים לריקים, ויש הרבה קווים שעושים את זה.`
        : g === "XOR" ? `${right} מתוך 4 נכונות. אפשר להגיע ל־3, אבל **לא ל־4**: הנקודות המלאות יושבות באלכסון, ואין קו ישר אחד שמפריד אותן מהריקות.` : `${right} מתוך 4 נכונות. הזיזי את הקו עם $b$, וסובבי אותו עם המשקלים.`} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- XOR network */

export function XorNet() {
  const [x, setX] = useState([1, 0]);
  const run = ([a, b]) => { const z1 = a + b - .5, z2 = a + b - 1.5, h1 = H(z1), h2 = H(z2), z = h1 - h2 - .5; return { z1, z2, h1, h2, z, y: H(z) }; };
  const v = run(x);
  const flip = i => setX(o => o.map((q, j) => (j === i ? 1 - q : q)));
  const node = (cx, cy, on, name, value) => (
    <g><circle cx={cx} cy={cy} r="27" fill={on ? "#0b5f35" : "#fff"} stroke="#0b5f35" strokeWidth="2.5" />
      <text x={cx} y={cy - 2} textAnchor="middle" fontSize="13" fontWeight="700" fill={on ? "#fff" : "#163c2b"}>{name}</text>
      <text x={cx} y={cy + 15} textAnchor="middle" fontSize="15" fontWeight="800" fill={on ? "#fff" : "#163c2b"}>{value}</text></g>
  );
  const edge = (x1, y1, x2, y2, live, w, lx, ly) => (
    <g><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={live ? (w < 0 ? C.red : C.blue) : "#c5d0ca"} strokeWidth={live ? 4 : 2} />
      <text x={lx} y={ly} textAnchor="middle" className="glab-mark" fill={w < 0 ? "#b4280a" : undefined}>{w > 0 ? "+1" : "−1"}</text></g>
  );
  const seen = [[0, 0], [1, 0], [0, 1], [1, 1]].map(p => ({ p, ...run(p) }));
  return (
    <>
      <div className="glab-actions">
        <button type="button" aria-pressed={!!x[0]} onClick={() => flip(0)}>x₁ = {x[0]} (לחצי להחלפה)</button>
        <button type="button" aria-pressed={!!x[1]} onClick={() => flip(1)}>x₂ = {x[1]} (לחצי להחלפה)</button>
      </div>
      <div className="clab-two">
        <figure className="clab-net" dir="ltr">
          <svg viewBox="0 0 330 330" role="img" aria-label={`רשת XOR עבור הקלט ${x.join(", ")}: הפלט ${v.y}`}>
            {edge(80, 285, 80, 175, x[0], 1, 66, 232)}{edge(80, 285, 250, 175, x[0], 1, 138, 264)}
            {edge(250, 285, 80, 175, x[1], 1, 192, 264)}{edge(250, 285, 250, 175, x[1], 1, 266, 232)}
            {edge(80, 160, 165, 50, v.h1, 1, 106, 104)}{edge(250, 160, 165, 50, v.h2, -1, 226, 104)}
            {node(80, 290, x[0], "x₁", x[0])}{node(250, 290, x[1], "x₂", x[1])}
            {node(80, 165, v.h1, "OR", v.h1)}{node(250, 165, v.h2, "AND", v.h2)}{node(165, 42, v.y, "y", v.y)}
            <text x="14" y="140" className="glab-tick">b = −0.5</text><text x="268" y="132" className="glab-tick">b = −1.5</text><text x="200" y="36" className="glab-tick">b = −0.5</text>
          </svg>
        </figure>
        <div className="ilab-col">
          <Plane x={[-.6, 1.6]} y={[-.6, 1.6]} paint={(a, b) => (H(a - b - .5) ? ON : OFF)} ticksX={[0, 1]} xLabel="h₁ (OR)" yLabel="h₂ (AND)" desc="ארבעת הקלטים אחרי השכבה החבויה">
            {(X, Y) => <>
              <line x1={X(-.6)} y1={Y(-1.1)} x2={X(2.1)} y2={Y(1.6)} stroke="#163c2b" strokeWidth="2.4" />
              {seen.map(s => { const now = s.p[0] === x[0] && s.p[1] === x[1]; return <g key={s.p.join()}><circle cx={X(s.h1)} cy={Y(s.h2)} r={now ? 13 : 10} fill={s.y ? "#163c2b" : "#fff"} stroke={now ? C.orange : "#163c2b"} strokeWidth={now ? 4.5 : 2} /></g>; })}
              <text x={X(0)} y={Y(0) + 28} textAnchor="middle" className="glab-mark">(0,0)</text>
              <text x={X(1)} y={Y(0) + 28} textAnchor="middle" className="glab-mark">(0,1), (1,0)</text>
              <text x={X(1)} y={Y(1) - 18} textAnchor="middle" className="glab-mark">(1,1)</text>
            </>}
          </Plane>
        </div>
      </div>
      <Stats items={[["z של OR", num(v.z1)], ["z של AND", num(v.z2)], ["z של הפלט: h₁ − h₂ − 0.5", num(v.z)], ["y", String(v.y), v.y ? "good" : undefined]]} />
      <Note><Rich text="בתרשים של $h_1,h_2$ שני הקלטים (0,1) ו־(1,0) נפלו על **אותה נקודה**. עכשיו קו ישר אחד מספיק: השכבה החבויה סידרה את המישור מחדש, ונוירון הפלט מפריד." /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- a range on the line, a box in the plane */

export function Between() {
  const [x, setX] = useState(38);
  const [open, setOpen] = useState(true);
  const a = H(x - 42), b = H(-x + 42), y = H(a + b - 1.5);
  return (
    <>
      <div className="glab-controls">
        <Slider label="הקלט x" value={x} min={36} max={48} step={.5} onChange={setX} show={num(x, 1)} />
        <Seg label="מה מציגים?" value={open} onChange={setOpen} options={[{ value: true, label: "שני הנוירונים" }, { value: false, label: "רק הפלט" }]} />
      </div>
      <Plot height={190} x={[36, 48]} y={[-.2, 1.3]} xTicks={[36, 38, 40, 42, 44, 46, 48]} yTicks={[0, 1]} xLabel="x" desc="פלט הנוירונים לפי הקלט"
        series={open ? [
          { name: "h₁ = H(x − 42)", color: C.blue, pts: [[36, 0], [42, 0], [42, 1], [48, 1]] },
          { name: "h₂ = H(−x + 42)", color: C.orange, dash: true, pts: [[36, 1.02], [42, 1.02], [42, 0], [48, 0]] },
          { name: "הקלט הנוכחי", color: C.ink, dots: true, r: 5, pts: [[x, a], [x, b]] }
        ] : [{ name: "y", color: C.ink, pts: [[36, 0], [42, 0], [42, 1], [42, 0], [48, 0]] }, { name: "הקלט הנוכחי", color: C.orange, dots: true, r: 6, pts: [[x, y]] }]} />
      <Stats items={[["h₁: האם x ≥ 42?", String(a)], ["h₂: האם x ≤ 42?", String(b)], ["y = H(h₁ + h₂ − 1.5)", String(y), y ? "good" : undefined]]} />
      <Note tone={y ? "good" : undefined}><Rich text={y ? "**רק כאן** שני התנאים מתקיימים יחד, ולכן הפלט 1." : "תנאי אחד מתקיים והשני לא. נוירון הפלט הוא AND, ולכן הפלט 0."} /></Note>
    </>
  );
}

const EDGES = [
  { name: "x₁ ≥ 1", w: [1, 0, -1] }, { name: "x₁ ≤ 4", w: [-1, 0, 4] },
  { name: "x₂ ≥ 1", w: [0, 1, -1] }, { name: "x₂ ≤ 3", w: [0, -1, 3] }
];
export function Box() {
  const [on, setOn] = useState([true, false, false, false]);
  const [p, setP] = useState([2.5, 2]);
  const used = EDGES.filter((_, i) => on[i]);
  const fire = (a, b) => used.every(e => H(e.w[0] * a + e.w[1] * b + e.w[2]));
  const out = EDGES.map(e => H(e.w[0] * p[0] + e.w[1] * p[1] + e.w[2]));
  const sum = out.reduce((s, v, i) => s + (on[i] ? v : 0), 0), theta = used.length - .5;
  const y = used.length ? H(sum - theta) : 0;
  return (
    <>
      <div className="glab-actions" role="group" aria-label="הנוירונים בשכבה החבויה">
        {EDGES.map((e, i) => <button key={e.name} type="button" aria-pressed={on[i]} className={on[i] ? "is-on" : ""} onClick={() => setOn(o => o.map((v, j) => (j === i ? !v : v)))}><bdi>{e.name}</bdi></button>)}
      </div>
      <div className="clab-two">
        <Plane x={[0, 5]} y={[0, 5]} n={200} paint={(a, b) => (used.length && fire(a, b) ? ON : OFF)} deps={[on.join()]} ticksX={[0, 1, 2, 3, 4, 5]} xLabel="x₁" yLabel="x₂" desc="האזור שבו הרשת מחזירה 1" onPick={(a, b) => setP([a, b])}>
          {(X, Y) => <>
            <rect x={X(1)} y={Y(3)} width={X(4) - X(1)} height={Y(1) - Y(3)} fill="none" stroke="#163c2b" strokeWidth="2" strokeDasharray="5 4" />
            <circle cx={X(p[0])} cy={Y(p[1])} r="8" fill={C.orange} stroke="#fff" strokeWidth="2" />
          </>}
        </Plane>
        <div className="ilab-col">
          <table className="alab-table clab-table" dir="ltr">
            <thead><tr><th>neuron</th><th>w₁, w₂, b</th><th>h</th></tr></thead>
            <tbody>{EDGES.map((e, i) => <tr key={e.name} style={on[i] ? undefined : { opacity: .4 }}><td>{e.name}</td><td>{e.w.map(v => num(v)).join(", ")}</td><td><b>{out[i]}</b></td></tr>)}</tbody>
          </table>
          <Stats items={[["b של נוירון הפלט", used.length ? num(-theta, 1) : "–"], ["הפלט בנקודה הכתומה", String(y), y ? "good" : undefined]]} />
        </div>
      </div>
      <Note tone={used.length === 4 ? "good" : undefined}><Rich text={used.length === 4 ? "**ארבעה נוירונים, ארבעה גבולות.** נוירון הפלט הוא AND על ארבעה קלטים, ולכן $b=-3.5$. לחצי על המישור כדי לבדוק נקודות." : "כל נוירון חבוי חותך את המישור בקו אחד. הדליקי את כל הארבעה כדי לסגור את המלבן."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- one weight, one example: the error curve */

export function FitWeight() {
  const [w, setW] = useState(.08);
  const y = 700 * w + 20, E = v => .5 * (700 * v + 20 - 90) ** 2, g = (y - 90) * 700;
  const at = Math.abs(w - .1) < .0004;
  return (
    <>
      <Slider label="המשקל w₁" value={w} min={.07} max={.13} step={.001} onChange={setW} show={w.toFixed(3)} />
      <Stats items={[["הניבוי y", num(y, 1)], ["התוצאה שנמדדה y₀", "90"], ["השגיאה E", num(E(w), 1), at ? "good" : undefined]]} />
      <Plot height={220} x={[.07, .13]} y={[0, 240]} xTicks={[.07, .08, .09, .1, .11, .12, .13]} yTicks={[0, 100, 200]} xLabel="w₁" yLabel="E" desc="השגיאה כפונקציה של המשקל הראשון"
        series={[{ name: "E(w₁)", color: C.blue, pts: range(.07, .13, 120).map(v => [v, E(v)]) },
          { name: "השיפוע כאן", color: C.orange, dash: true, pts: at ? [] : [-.008, .008].map(d => [w + d, E(w) + g * d]) },
          { name: "המשקל הנוכחי", color: C.orange, dots: true, r: 6, pts: [[w, E(w)]] }]} />
      <Note tone={at ? "good" : undefined}><Rich text={at ? "השגיאה אפס: הניבוי שווה לתוצאה. כאן השיפוע אופקי." : w < .1 ? "השיפוע יורד ימינה, ולכן כדאי **להגדיל** את המשקל." : "השיפוע עולה ימינה, ולכן כדאי **להקטין** את המשקל."} /></Note>
    </>
  );
}
