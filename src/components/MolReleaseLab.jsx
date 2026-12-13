import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Slider, Stats, Plot, C, range, rng } from "./labKit";

/* Models of transmitter release (molecular neurobiology, lectures 1 and 3): quantal release, the calcium
   dependence of release, short-term plasticity, vesicle pools, sypHy, the SNARE cycle and calcium domains. */

const pct = v => `${Math.round(v * 100)}%`;

/* ---------------------------------------------------------------- quantal release: throwing the dice */

export function Quantal() {
  const [n, setN] = useState(10);
  const [p, setP] = useState(.4);
  const [q, setQ] = useState(1);
  const [count, setCount] = useState(1);
  const reset = f => v => { f(v); setCount(1); };
  const { last, hist, mean } = useMemo(() => {
    const r = rng(2026 + n * 13 + Math.round(p * 100)), h = Array(n + 1).fill(0);
    let row = [], sum = 0;
    for (let i = 0; i < count; i++) {
      row = Array.from({ length: n }, () => Math.floor(r.u() * 100));
      const k = row.filter(v => v < p * 100).length;
      h[k]++; sum += k;
    }
    return { last: row, hist: h, mean: sum / count };
  }, [n, p, count]);
  const choose = (a, b) => { let v = 1; for (let i = 1; i <= b; i++) v = (v * (a - b + i)) / i; return v; };
  const theory = hist.map((_, k) => choose(n, k) * p ** k * (1 - p) ** (n - k));
  const top = Math.max(...theory, ...hist.map(h => h / count)) * 1.12;
  const released = last.filter(v => v < p * 100).length;
  const W = 520, bw = (W - 60) / (n + 1), Y = v => 170 - (v / top) * 140;
  return (
    <>
      <div className="glab-controls">
        <Slider label="n: שלפוחיות מוכנות" value={n} min={1} max={16} onChange={reset(setN)} />
        <Slider label="p: ההסתברות לשחרור" value={p} min={.05} max={.95} step={.05} onChange={reset(setP)} show={p.toFixed(2)} />
        <Slider label="q: התגובה לשלפוחית אחת" value={q} min={.2} max={2} step={.1} onChange={setQ} show={`${q.toFixed(1)} mV`} />
      </div>
      <div className="glab-actions">
        <button type="button" onClick={() => setCount(count + 1)}>פוטנציאל פעולה אחד</button>
        <button type="button" onClick={() => setCount(count + 100)}>עוד 100</button>
        <button type="button" onClick={() => setCount(1)}>איפוס</button>
      </div>
      <div className="mlab-dice" dir="ltr" role="img" aria-label={`בניסוי האחרון השתחררו ${released} מתוך ${n} שלפוחיות`}>
        {last.map((v, i) => <span key={i}><small>{v}</small><i className={v < p * 100 ? "is-out" : ""} /></span>)}
      </div>
      <p className="clab-key">כל שלפוחית ״זורקת קוביה״. <b style={{ color: "#b4410a" }}>כתום</b>: המספר קטן מ־{Math.round(p * 100)}, והשלפוחית השתחררה.</p>
      <figure className="clab-wide" dir="ltr">
        <svg viewBox={`0 0 ${W} 215`} role="img" aria-label="כמה פעמים התקבל כל מספר של שלפוחיות, לעומת הצפוי">
          <line x1="40" x2={W - 14} y1="170" y2="170" stroke="#aebbb4" />
          {hist.map((h, k) => <g key={k}>
            <rect x={40 + k * bw + 3} y={Y(h / count)} width={Math.max(2, bw - 6)} height={170 - Y(h / count)} rx="3" fill={C.orange} />
            <circle cx={40 + (k + .5) * bw} cy={Y(theory[k])} r="4.5" fill={C.blue} stroke="#fff" strokeWidth="1.5" />
            <text x={40 + (k + .5) * bw} y="187" textAnchor="middle" className="glab-tick">{k}</text>
          </g>)}
          <text x={W / 2} y="208" textAnchor="middle" className="glab-axis">released vesicles</text>
        </svg>
        <figcaption dir="rtl"><b style={{ color: "#b4410a" }}>עמודות</b>: מה שקרה ב־{count} ניסויים. <b style={{ color: "#1c5fae" }}>נקודות</b>: מה שההסתברות חוזה.</figcaption>
      </figure>
      <Stats items={[["השתחררו עכשיו", released], ["ממוצע עד כה", mean.toFixed(2)], ["צפוי: $m=n\\cdot p$", (n * p).toFixed(1), "good"], ["תגובה ממוצעת: $npq$", `${(n * p * q).toFixed(1)} mV`]]} />
      <Note><Rich text={count < 20 ? "בניסוי בודד אפשר לקבל גם הרבה יותר וגם הרבה פחות מהצפוי. **לחצי כמה פעמים** וראי איך הממוצע מתקרב ל־$n\\cdot p$." : "אחרי הרבה חזרות הממוצע כבר קרוב מאוד ל־$n\\cdot p$. **בניסוי הבודד עדיין אי אפשר לנבא.**"} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- five calcium ions, steep dependence */

const KD = 9500 / 90, B = .25;
const five = ca => {
  const x = ca / KD, ch = [1, 5, 10, 10, 5, 1];
  const a = ch.map((c, i) => c * x ** i * B ** (-(i * (i - 1)) / 2));
  return a[5] / a.reduce((s, v) => s + v, 0);
};
export function CaPower() {
  const [ca, setCa] = useState(4);
  const r = five(ca), r2 = five(ca * 2);
  return (
    <>
      <Slider label="ריכוז הסידן ליד החיישן" value={ca} min={1} max={12} step={.5} onChange={setCa} show={`${ca} µM`} />
      <Plot height={230} x={[0, 25]} y={[0, 1]} xTicks={[0, 5, 10, 15, 20, 25]} yTicks={[0, .25, .5, .75, 1]} xLabel="[Ca²⁺] (µM)" yLabel="5 Ca²⁺ bound" xUnit="µM"
        desc="השיעור של חיישנים שקשרו חמישה יוני סידן, לפי ריכוז הסידן"
        series={[{ name: "חיישנים עם 5 יוני סידן", color: C.blue, pts: range(0, 25, 200).map(v => [v, five(v)]) }, { name: "הריכוז שבחרת", color: C.orange, dots: true, r: 6, pts: [[ca, r]] }, { name: "פי 2 סידן", color: C.aqua, dots: true, r: 6, pts: [[ca * 2, r2]] }]} />
      <Stats items={[["מוכנים לאיחוי עכשיו", r < .01 ? `${(r * 100).toFixed(2)}%` : pct(r)], ["אחרי הכפלת הסידן", pct(r2)], ["הסידן גדל פי", "2"], ["השחרור גדל פי", (r2 / r).toFixed(1), "good"]]} />
      <Note><Rich text={ca <= 5 ? "בריכוז נמוך הקשר תלול מאוד: **תוספת קטנה של סידן נותנת הרבה יותר שחרור**. לכן גם מעט סידן שנשאר מהגירוי הקודם משנה את $p$." : "בריכוז גבוה רוב החיישנים כבר מלאים, והעקומה מתיישרת. כאן עוד סידן כמעט לא מוסיף."} /></Note>
      <p className="clab-key">חישוב בשיווי משקל לפי הסכמה והקבועים שבשקופית 10.</p>
    </>
  );
}

/* ---------------------------------------------------------------- facilitation, depression or both */

function train(p0, f) {
  const dt = 1 / f, out = [];
  let u = p0, R = 1;
  for (let i = 1; i <= 10; i++) {
    out.push({ i, u, R, a: u * R });
    const left = R * (1 - u);
    R = 1 - (1 - left) * Math.exp(-dt / 2.5);
    u = p0 + (u + .28 * (1 - u) - p0) * Math.exp(-dt / .1);
  }
  return out;
}
const STP = { dep: ["דיכוי", .6, 20], fac: ["הגברה", .06, 50], bi: ["דו־שלבי", .2, 50] };
export function ShortTerm() {
  const [p0, setP] = useState(.6);
  const [f, setF] = useState(20);
  const t = train(p0, f), a1 = t[0].a, ppr = t[1].a / a1, peak = t.reduce((b, v) => (v.a > b.a ? v : b));
  const kind = peak.i === 1 ? "dep" : t[9].a < peak.a * .75 ? "bi" : "fac";
  const max = Math.max(2, Math.ceil(peak.a / a1));
  const on = k => STP[k][1] === p0 && STP[k][2] === f;
  return (
    <>
      <div className="glab-actions">{Object.entries(STP).map(([k, [l, p, hz]]) => <button key={k} type="button" className={on(k) ? "is-on" : ""} aria-pressed={on(k)} onClick={() => { setP(p); setF(hz); }}>{l}</button>)}</div>
      <div className="glab-controls">
        <Slider label="p התחלתי" value={p0} min={.04} max={.8} step={.02} onChange={setP} show={p0.toFixed(2)} />
        <Slider label="תדירות הגירוי" value={f} min={1} max={100} onChange={setF} show={`${f} Hz`} />
      </div>
      <figure className="clab-wide" dir="ltr">
        <svg viewBox="0 0 520 120" role="img" aria-label="עשר תגובות עוקבות">
          <line x1="14" x2="506" y1="16" y2="16" stroke="#cfdcd5" />
          <path fill="none" stroke={C.ink} strokeWidth="2" d={`M14,16 ${t.map((s, i) => { const x = 26 + i * 48, d = (s.a / a1 / max) * 92; return `L${x},16 L${x + 5},${16 + d} C${x + 12},${16 + d * .3} ${x + 20},18 ${x + 42},16`; }).join(" ")}`} />
        </svg>
        <figcaption dir="rtl">עשר תגובות (EPSC) לעשרה גירויים. סטייה גדולה יותר כלפי מטה = תגובה חזקה יותר.</figcaption>
      </figure>
      <Plot height={220} x={[1, 10]} y={[0, max]} xTicks={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]} yTicks={range(0, max, max <= 4 ? max * 2 : max)} xLabel="stimulus number" yLabel="relative" desc="גודל התגובה, p ותפוסת ה־RRP לאורך הגירויים"
        marks={[{ y: 1 }]}
        series={[{ name: "תגובה יחסית לראשונה", color: C.blue, pts: t.map(s => [s.i, s.a / a1]) }, { name: "n: כמה מה־RRP עדיין מלא", color: C.orange, dash: true, pts: t.map(s => [s.i, s.R]) }, { name: "p עצמו", color: C.aqua, dash: true, pts: t.map(s => [s.i, s.u]) }]} />
      <Stats items={[["תגובה 2 חלקי תגובה 1", ppr.toFixed(2), ppr > 1 ? "good" : "warn"], ["RRP שנשאר בגירוי 10", pct(t[9].R)], ["סוג התגובה", { dep: "דיכוי", fac: "הגברה", bi: "דו־שלבית" }[kind]]]} />
      <Note><Rich text={{ dep: "כש־$p$ גבוה, הגירוי הראשון מרוקן חלק גדול מה־RRP. **$n$ יורד מהר, והתגובה נחלשת.**", fac: "כש־$p$ נמוך, ה־RRP כמעט לא מתרוקן. הסידן שנשאר בין הגירויים מעלה את $p$, **והתגובה מתחזקת.**", bi: "בהתחלה העלייה ב־$p$ מנצחת. אחר כך ה־RRP מתרוקן, **ו־$n$ הנמוך מוריד את התגובה.**" }[kind]} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- recovery of the RRP in two phases */

const W2 = { wt80: .87, dko80: .52, wt600: .36, dko600: .21 };
const refill = (w, t) => 1 - w * Math.exp(-t / 6) - (1 - w) * Math.exp(-t / 55);
export function Recovery() {
  const [cell, setCell] = useState("wt");
  const [aps, setAps] = useState(80);
  const [t, setT] = useState(15);
  const k = cell + aps, now = refill(W2[k], t);
  const name = { wt80: "WT, 80 APs", dko80: "DKO, 80 APs", wt600: "WT, 600 APs", dko600: "DKO, 600 APs" };
  return (
    <>
      <div className="glab-controls">
        <Seg label="התא" value={cell} onChange={setCell} options={[{ value: "wt", label: "WT" }, { value: "dko", label: "ללא סינפסין (DKO)" }]} />
        <Seg label="הגירוי שרוקן" value={aps} onChange={setAps} options={[{ value: 80, label: "80 APs" }, { value: 600, label: "600 APs" }]} />
        <Slider label="זמן ההמתנה ΔT" value={t} min={0} max={150} onChange={setT} show={`${t} s`} />
      </div>
      <Plot height={230} x={[0, 150]} y={[0, 1]} xTicks={[0, 30, 60, 90, 120, 150]} yTicks={[0, .25, .5, .75, 1]} xLabel="ΔT (s)" yLabel="recovered" xUnit="s" desc="השיקום של ה־RRP לאורך זמן בארבעת התנאים" marks={[{ x: t }]}
        series={[...Object.keys(W2).filter(x => x !== k).map(x => ({ name: name[x], color: C.gray, thin: true, dash: x.startsWith("dko"), pts: range(0, 150, 150).map(v => [v, refill(W2[x], v)]) })), { name: name[k], color: C.blue, pts: range(0, 150, 150).map(v => [v, refill(W2[k], v)]) }]} />
      <Stats items={[["המשקל של השלב המהיר (w)", W2[k].toFixed(2), W2[k] > .6 ? "good" : "warn"], ["המשקל של השלב האיטי", (1 - W2[k]).toFixed(2)], [`שוקם אחרי ${t} שניות`, pct(now)]]} />
      <Note><Rich text={{ wt80: "רק ה־RRP התרוקן. מאגר הרזרבה מלא, והוא ממלא את ה־RRP **מהר**.", dko80: "גם כאן רק ה־RRP התרוקן. אבל בלי סינפסין מאגר הרזרבה פגום, **ואין ממה למלא מהר**.", wt600: "600 פוטנציאלי פעולה מרוקנים גם מהרזרבה. עכשיו צריך **מיחזור מלא** של שלפוחיות, והוא איטי.", dko600: "גם הרזרבה פגומה וגם הגירוי ארוך: כמעט כל השיקום איטי." }[k]} /></Note>
      <p className="clab-key">ערכי w מהשקופית. קצבי הזמן בגרף הם להמחשה.</p>
    </>
  );
}

/* ---------------------------------------------------------------- sypHy: what the light tells us */

const SY = {
  ctrl: { label: "בלי תוספת", top: .16, hold: false, rec: null },
  baf: { label: "בפילומיצין", top: .5, hold: true, rec: .5 },
  rosco: { label: "בפילומיצין + רוסקוביטין", top: .8, hold: true, rec: .8 }
};
const light = (s, t) => {
  let v = 0;
  if (t > 20) v = s.top * (1 - Math.exp(-(Math.min(t, 110) - 20) / 22));
  if (t > 110 && !s.hold) v *= Math.exp(-(t - 110) / 14);
  if (t > 150) v += (1 - v) * (1 - Math.exp(-(t - 150) / 2.5));
  return v;
};
export function SypHy() {
  const [k, setK] = useState("ctrl");
  const s = SY[k];
  return (
    <>
      <Seg label="מה הוספנו?" value={k} onChange={setK} options={Object.entries(SY).map(([value, v]) => ({ value, label: v.label }))} />
      <Plot height={240} x={[0, 180]} y={[0, 1.08]} xTicks={[0, 20, 60, 110, 150, 180]} yTicks={[0, .25, .5, .75, 1]} xLabel="time (s)" yLabel="fluorescence" xUnit="s" desc="עוצמת האור של sypHy לאורך הניסוי" legend={false}
        bands={[{ x0: 20, x1: 110, label: "10 Hz", color: "#eef5fd" }, { x0: 150, x1: 180, label: "NH₄Cl", color: "#fdeee4" }]} marks={s.rec ? [{ y: s.rec }] : []}
        series={[{ name: "האור של sypHy", color: C.aqua, pts: range(0, 180, 360).map(t => [t, light(s, t)]) }]} />
      <Stats items={s.rec ? [["מאגר המיחזור", pct(s.rec), "good"], ["המאגר הנח", pct(1 - s.rec)]] : [["שיא האור בזמן הגירוי", pct(light(s, 110))], ["בסוף: NH₄Cl מגלה את כל השלפוחיות", "100%"]]} />
      <Note><Rich text={{ ctrl: "אקסוציטוזה מדליקה, ואנדוציטוזה והחמצה מחדש מכבות. **הקו מראה רק את ההפרש ביניהן**, ולכן אי אפשר לקרוא ממנו כמה שלפוחיות השתחררו.", baf: "בפילומיצין חוסם את ה־vATPase. שלפוחית שהשתחררה פעם אחת **נשארת דולקת**, והאור מצטבר עד שכל מאגר המיחזור נספר.", rosco: "רוסקוביטין מעכב את cdk5. יותר שלפוחיות מצטרפות למאגר המיחזור: **מ־0.5 ל־0.8** מכלל השלפוחיות." }[k]} /></Note>
      <p className="clab-key">עקומות סכמטיות לפי שקופיות 24–25.</p>
    </>
  );
}

/* ---------------------------------------------------------------- the SNARE cycle, and what stops it */

const SN = [
  ["רחוקות", "השלפוחית רחוקה מהאזור הפעיל. v-SNARE על השלפוחית, ו־t-SNAREs על ממברנת המטרה. Syntaxin סגורה, ו־Munc18 מחזיק אותה."],
  ["עגינה ו־priming", "Munc13 מגשר בין השלפוחית לממברנה ומסייע לפתוח את Syntaxin. SNAP-25 ו־Synaptobrevin יכולים להצטרף."],
  ["trans-SNARE", "ארבעת ההליקסים נשזרים חלקית, ושתי הממברנות צמודות. Complexin מייצב את הקומפלקס ועוצר אותו לפני הסוף."],
  ["סידן ואיחוי", "סידן נקשר ל־Synaptotagmin, המחסום מוסר והרוכסן נסגר עד הסוף. נפתח נקב איחוי, והנוירוטרנסמיטר יוצא."],
  ["cis ופירוק", "כל ה־SNAREs על אותה ממברנה, בקומפלקס יציב מאוד. α-SNAP ו־NSF מפרקים אותו בעזרת ATP."],
  ["חזרה להתחלה", "Synaptobrevin חוזר עם השלפוחית באנדוציטוזה. Syntaxin נסגרת על עצמה, וכך הקומפלקס לא מורכב שוב במקום הלא נכון."]
];
const FAULT = {
  none: { label: "הכול תקין" },
  munc13: { label: "בלי Munc13", stop: 0, text: "**המחזור נעצר כאן.** השלפוחית לא עוגנת, ואין RRP. גם סוכרוז היפרטוני לא ישחרר." },
  ca: { label: "בלי סידן", stop: 2, text: "**המחזור נעצר כאן.** השלפוחית מוכנה ודרוכה, אבל Synaptotagmin לא קיבל את האות." },
  cpx: { label: "בלי Complexin", leak: 2, text: "**אין מחסום.** יותר שלפוחיות משתחררות באופן ספונטני, והשחרור בתגובה לפוטנציאל פעולה קטן ופחות מסונכרן." },
  atp: { label: "ATPγS במקום ATP", stop: 4, text: "**המחזור נעצר כאן.** NSF נקשר, אבל אין הידרוליזה. מתקבל קומפלקס 20S תקוע." }
};
const COL = { syx: "#d63b2f", s25: "#2f9e44", s25b: "#7048c8", syb: "#257de0", cpx: "#f2a600" };
function SnarePic({ s }) {
  const line = (d, c, w = 5) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" />;
  const flat = s !== 3, vy = [52, 96, 112][s];
  const bundle = (x, y, r) => <g transform={`translate(${x} ${y}) rotate(${r})`}>{line("M0,-8 H86", COL.s25, 4)}{line("M0,-3 H86", COL.s25b, 4)}{line("M0,3 H92", COL.syx)}{line("M0,9 H88", COL.syb)}</g>;
  return (
    <svg viewBox="0 0 520 240" role="img" aria-label={`${SN[s][0]}: ${SN[s][1]}`}>
      <rect width="520" height="178" fill="#f4f8fc" /><rect y="178" width="520" height="62" fill="#fdf6e9" />
      <text x="508" y="20" textAnchor="end" className="glab-tick">presynaptic cytosol</text><text x="508" y="230" textAnchor="end" className="glab-tick">synaptic cleft</text>
      {flat ? <rect x="0" y="174" width="520" height="9" fill="#b9a36a" /> : <path d="M0,178 H182 C196,178 200,168 188,154 A54,54 0 1 1 262,154 C250,168 254,178 268,178 H520" fill="none" stroke="#b9a36a" strokeWidth="9" />}
      {s <= 2 && <><circle cx="225" cy={vy} r="48" fill="#fff" stroke="#b9a36a" strokeWidth="8" />{[[-16, -10], [12, -18], [0, 8], [20, 10], [-18, 16], [4, -6]].map(([a, b], i) => <circle key={i} cx={225 + a} cy={vy + b} r="4.5" fill={C.orange} />)}</>}
      {s === 0 && <>{line("M268,74 C300,84 318,78 342,90", COL.syb)}{line("M400,174 C400,150 384,150 384,130", COL.syx)}{line("M384,130 C384,104 408,104 408,128", COL.syx, 10)}<circle cx="396" cy="116" r="24" fill="#8a4bd055" /><text x="396" y="84" textAnchor="middle" className="glab-mark">Munc18</text>{line("M452,174 C440,150 470,140 456,116", COL.s25, 4)}{line("M458,174 C478,150 452,140 474,116", COL.s25b, 4)}</>}
      {s === 1 && <><path d="M176,104 C120,112 112,140 128,174" fill="none" stroke="#d98ac4" strokeWidth="14" strokeLinecap="round" /><text x="84" y="132" textAnchor="middle" className="glab-mark">Munc13</text>{line("M268,116 C300,122 318,120 344,132", COL.syb)}{line("M300,174 C312,150 340,150 384,146", COL.syx)}{line("M318,174 C330,160 350,156 392,154", COL.s25, 4)}{line("M330,174 C344,166 360,164 398,162", COL.s25b, 4)}</>}
      {s === 2 && <>{line("M270,132 C282,140 288,142 296,144", COL.syb)}{line("M300,174 C290,164 290,156 300,150", COL.syx)}{bundle(298, 144, -8)}<rect x="326" y="114" width="46" height="11" rx="5" fill={COL.cpx} transform="rotate(-8 350 120)" /><text x="350" y="102" textAnchor="middle" className="glab-mark">Complexin</text></>}
      {s === 3 && <>{line("M268,146 C276,152 282,158 290,160", COL.syb)}{bundle(288, 158, -2)}{[[308, 112], [330, 98], [352, 116], [374, 100], [396, 118]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="8" fill="#c2255c" /><text x={x} y={y + 3.5} textAnchor="middle" fontSize="9" fontWeight="700" fill="#fff">Ca</text></g>)}<text x="352" y="82" textAnchor="middle" className="glab-mark">Synaptotagmin + Ca²⁺</text>{[[212, 130], [236, 138], [222, 160], [200, 196], [226, 204], [250, 198], [180, 212], [274, 214], [214, 222], [244, 220]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4.5" fill={C.orange} />)}</>}
      {s === 4 && <>{bundle(300, 174, -90)}<g><rect x="272" y="28" width="60" height="62" rx="10" fill="#7a4468" /><ellipse cx="302" cy="30" rx="30" ry="9" fill="#a97497" /><text x="302" y="66" textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff">NSF</text></g><ellipse cx="338" cy="112" rx="10" ry="18" fill="#e66fe0" /><text x="354" y="117" className="glab-mark">α-SNAP</text><text x="214" y="52" textAnchor="end" className="glab-mark">ATP</text><text x="214" y="84" textAnchor="end" className="glab-mark">ADP</text><path d="M222,47 C254,50 254,76 226,79" fill="none" stroke={C.blue} strokeWidth="4" /><path d="M234,72 L224,79 L235,86" fill="none" stroke={C.blue} strokeWidth="4" strokeLinejoin="round" /></>}
      {s === 5 && <><path d="M60,178 C76,178 80,168 74,160 A30,30 0 1 1 116,160 C110,168 114,178 130,178" fill="#fff" stroke="#b9a36a" strokeWidth="8" /><line x1="62" x2="128" y1="178.500" y2="178.500" stroke="#f4f8fc" strokeWidth="1" />{line("M112,120 C130,104 146,110 166,100", COL.syb)}<text x="96" y="90" textAnchor="middle" className="glab-mark">endocytosis</text>{line("M330,174 C330,150 314,150 314,130", COL.syx)}{line("M314,130 C314,104 338,104 338,128", COL.syx, 10)}<text x="326" y="88" textAnchor="middle" className="glab-mark">closed syntaxin</text>{line("M430,174 C418,150 448,140 434,116", COL.s25, 4)}{line("M436,174 C456,150 430,140 452,116", COL.s25b, 4)}</>}
    </svg>
  );
}
export function SnareCycle() {
  const [s, setS] = useState(0);
  const [f, setF] = useState("none");
  const F = FAULT[f], blocked = F.stop != null && s >= F.stop;
  const go = v => setS(F.stop != null ? Math.min(v, F.stop) : v);
  const pick = v => { setF(v); const x = FAULT[v]; if (x.stop != null) setS(Math.min(s, x.stop)); };
  return (
    <>
      <Seg label="מה השתבש?" value={f} onChange={pick} options={Object.entries(FAULT).map(([value, v]) => ({ value, label: v.label }))} />
      <ol className="mlab-steps">{SN.map(([l], i) => <li key={l}><button type="button" aria-current={i === s ? "step" : undefined} className={i === s ? "is-on" : ""} disabled={F.stop != null && i > F.stop} onClick={() => setS(i)}>{i + 1}. {l}</button></li>)}</ol>
      <figure className="clab-wide" dir="ltr">
        <SnarePic s={s} />
        <figcaption dir="rtl"><b style={{ color: "#1c5fae" }}>Synaptobrevin</b> · <b style={{ color: "#b42318" }}>Syntaxin</b> · <b style={{ color: "#23733a" }}>SNAP-25</b> <b style={{ color: "#5a35ad" }}>(שני הליקסים)</b></figcaption>
      </figure>
      <div className="glab-actions">
        <button type="button" disabled={s === 0} onClick={() => setS(s - 1)}>אחורה</button>
        <button type="button" disabled={blocked || s === 5} onClick={() => go(s + 1)}>השלב הבא</button>
      </div>
      <Note tone={blocked || F.leak === s ? "warn" : undefined}><Rich text={blocked || F.leak === s ? F.text : SN[s][1]} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- distance to the channel, BAPTA and EGTA */

const CA0 = 565;
const pr = ca => { const h = (ca / 50) ** 3.2; return h / (1 + h); };
const BUF = {
  none: { label: "ללא", k: 0 }, bapta: { label: "BAPTA 1 mM", k: 4e5 }, egta1: { label: "EGTA 1 mM", k: 1e4 }, egta: { label: "EGTA 10 mM", k: 1e5 }
};
const caAt = (r, k) => (CA0 / r) * (k ? Math.exp(-r / (Math.sqrt(220 / k) * 1000)) : 1);
export function Coupling() {
  const [d, setD] = useState(12);
  const [b, setB] = useState("bapta");
  const k = BUF[b].k, p0 = pr(caAt(d, 0)), p1 = pr(caAt(d, k)), block = 1 - p1 / p0;
  const x = 90 + d * 6.4;
  return (
    <>
      <div className="glab-controls">
        <Slider label="המרחק בין התעלה לחיישן" value={d} min={4} max={60} onChange={setD} show={`${d} nm`} />
        <Seg label="חוצץ שהוספנו" value={b} onChange={setB} options={Object.entries(BUF).map(([value, v]) => ({ value, label: v.label }))} />
      </div>
      <figure className="clab-wide" dir="ltr">
        <svg viewBox="0 0 520 150" role="img" aria-label={`שלפוחית במרחק ${d} ננומטר מתעלת סידן`}>
          <defs><radialGradient id="mlab-ca"><stop offset="0" stopColor="#e5383b" stopOpacity=".85" /><stop offset=".35" stopColor="#f08080" stopOpacity=".5" /><stop offset="1" stopColor="#f8d7d7" stopOpacity="0" /></radialGradient></defs>
          <rect width="520" height="150" fill="#f7fafc" />
          <circle cx="90" cy="122" r={k === 4e5 ? 85 : k === 1e5 ? 130 : 190} fill="url(#mlab-ca)" />
          <rect y="122" width="520" height="28" fill="#fdf6e9" /><rect y="118" width="520" height="8" fill="#b9a36a" />
          <rect x="80" y="106" width="8" height="32" rx="4" fill={C.ink} /><rect x="92" y="106" width="8" height="32" rx="4" fill={C.ink} />
          <circle cx={x + 26} cy="80" r="33" fill="#fff" stroke="#b9a36a" strokeWidth="6" /><circle cx={x} cy="108" r="8" fill={C.blue} /><text x={x + 26} y="85" textAnchor="middle" className="glab-mark">SV</text>
          <text x="90" y="146" textAnchor="middle" className="glab-tick">Caᵥ2.1</text><text x={x + 2} y="146" textAnchor="middle" className="glab-tick">sensor</text>
        </svg>
      </figure>
      <Stats items={[["סידן ליד החיישן", `${caAt(d, k).toFixed(caAt(d, k) < 10 ? 1 : 0)} µM`], ["הסתברות לשחרור, ללא חוצץ", pct(p0)], ["הסתברות עכשיו", pct(p1), p1 > .3 ? "good" : "warn"], ["כמה החוצץ חסם", k ? pct(block) : "—"]]} />
      <Plot height={230} x={[4, 60]} y={[0, 1]} xTicks={[10, 20, 30, 40, 50, 60]} yTicks={[0, .25, .5, .75, 1]} xLabel="coupling distance (nm)" yLabel="fraction blocked" xUnit="nm" desc="החסימה של השחרור לפי המרחק, בשלושה חוצצים" marks={[{ x: d }]}
        series={[{ name: "BAPTA 1 mM", color: C.red, pts: range(4, 60, 112).map(r => [r, 1 - pr(caAt(r, 4e5)) / pr(caAt(r, 0))]) }, { name: "EGTA 10 mM", color: C.blue, pts: range(4, 60, 112).map(r => [r, 1 - pr(caAt(r, 1e5)) / pr(caAt(r, 0))]) }, { name: "EGTA 1 mM", color: C.blue, dash: true, pts: range(4, 60, 112).map(r => [r, 1 - pr(caAt(r, 1e4)) / pr(caAt(r, 0))]) }]} />
      <Note><Rich text={b === "none" ? "בלי חוצץ: הסידן יורד מהר עם המרחק, ואיתו ההסתברות לשחרור. **כמה ננומטרים משנים הכול.**" : b === "bapta" ? "BAPTA מהיר. הוא תופס סידן **עוד בדרך הקצרה** מהתעלה לחיישן, ולכן חוסם גם בצימוד הדוק יחסית." : d <= 20 ? "EGTA איטי. במרחק קצר הסידן **מגיע לחיישן לפני** ש־EGTA מספיק לתפוס אותו." : "במרחק גדול לסידן יש דרך ארוכה, וגם EGTA האיטי מספיק לתפוס חלק גדול ממנו."} /></Note>
      <p className="clab-key">מודל מקורב, שכויל לערכים שבשקופית 26.</p>
    </>
  );
}

/* ---------------------------------------------------------------- nanodomain or microdomain */

export function Domains() {
  const [n, setN] = useState(3);
  const nano = v => (v / 8) * pr(CA0 / 10), micro = v => pr((v * CA0) / 60);
  const x = range(0, 8, 8);
  return (
    <>
      <Slider label="כמה תעלות נפתחו (מתוך 8)" value={n} min={0} max={8} onChange={setN} />
      <div className="clab-two">
        {[["ננו־דומיין", "לכל שלפוחית תעלה צמודה", 1], ["מיקרו־דומיין", "התעלות רחוקות, והתחומים חופפים", 0]].map(([title, text, tight]) => (
          <figure key={title} className="clab-wide" dir="ltr">
            <svg viewBox="0 0 320 130" role="img" aria-label={`${title}: ${text}`}>
              <rect width="320" height="130" fill="#f7fafc" />
              {x.slice(0, 8).map(i => i < n && <circle key={i} cx={tight ? 28 + i * 38 : i < 4 ? 20 + i * 22 : 234 + (i - 4) * 22} cy="104" r={tight ? 17 : 62} fill="#e5383b" opacity={tight ? .45 : .16} />)}
              <rect y="104" width="320" height="26" fill="#fdf6e9" /><rect y="101" width="320" height="6" fill="#b9a36a" />
              {x.slice(0, 8).map(i => <rect key={i} x={(tight ? 28 + i * 38 : i < 4 ? 20 + i * 22 : 234 + (i - 4) * 22) - 4} y="95" width="8" height="20" rx="3" fill={i < n ? "#c2255c" : "#8a9a92"} />)}
              {tight ? x.slice(0, 8).map(i => <circle key={i} cx={28 + i * 38} cy="76" r="14" fill={i < n ? "#ffe1cc" : "#fff"} stroke="#b9a36a" strokeWidth="4" />) : <circle cx="160" cy="68" r="28" fill={micro(n) > .5 ? "#ffe1cc" : "#fff"} stroke="#b9a36a" strokeWidth="5" />}
            </svg>
            <figcaption dir="rtl"><b>{title}</b>: {text}.</figcaption>
          </figure>
        ))}
      </div>
      <Plot height={220} x={[0, 8]} y={[0, 1]} xTicks={[0, 2, 4, 6, 8]} yTicks={[0, .25, .5, .75, 1]} xLabel="open channels (Ca²⁺ influx)" yLabel="relative release" desc="השחרור לפי מספר התעלות הפתוחות, בשני סוגי הצימוד"
        series={[{ name: "ננו־דומיין", color: C.blue, pts: range(0, 8, 80).map(v => [v, nano(v) / nano(8)]) }, { name: "מיקרו־דומיין", color: C.orange, pts: range(0, 8, 80).map(v => [v, micro(v) / micro(8)]) }, { name: "עכשיו: ננו", color: C.blue, dots: true, r: 6, pts: [[n, nano(n) / nano(8)]] }, { name: "עכשיו: מיקרו", color: C.orange, dots: true, r: 6, pts: [[n, micro(n) / micro(8)]] }]} />
      <Note><Rich text={n <= 3 ? "מעט תעלות: בננו־דומיין כל תעלה כבר משחררת את השלפוחית שלה. במיקרו־דומיין **אין עדיין מספיק חפיפה**, וכמעט אין שחרור." : "בננו־דומיין כל תעלה מוסיפה אותו שחרור, **והקו ישר**. במיקרו־דומיין התחומים מצטברים על אותו חיישן, **והקו מתעקל כלפי מעלה**."} /></Note>
    </>
  );
}
