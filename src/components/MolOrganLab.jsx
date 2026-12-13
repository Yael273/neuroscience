import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Slider, Stats, Plot, C, range, rng } from "./labKit";

/* Models of synaptic organisation (molecular neurobiology, lecture 2 and its papers): condensates, FRAP,
   the trans-synaptic nanocolumn, optical resolution, Pechstein 2020 and Penn 2017. */

const pct = v => `${Math.round(v * 100)}%`;

/* ---------------------------------------------------------------- synapsin condensate */

const DROPS = [[110, 92], [246, 62], [330, 150], [196, 168], [430, 74]];
export function Condensate() {
  const [c, setC] = useState(6);
  const [kin, setKin] = useState("none");
  const sat = kin === "camk" ? 40 : 3, f = Math.max(0, 1 - sat / c), inside = f * c;
  const free = useMemo(() => { const r = rng(11); return Array.from({ length: 200 }, () => [10 + r.u() * 500, 10 + r.u() * 210]); }, []);
  const ves = useMemo(() => { const r = rng(7); return DROPS.flatMap((d, i) => Array.from({ length: 9 }, () => { const a = r.u() * 6.28, q = Math.sqrt(r.u()) * .78; return { i, a, q, x: 14 + r.u() * 492, y: 14 + r.u() * 202 }; })); }, []);
  const R = DROPS.map((_, i) => Math.cbrt(inside) * [26, 22, 24, 19, 20][i]);
  const nFree = Math.round(Math.min(c, sat) * 14);
  return (
    <>
      <div className="glab-controls">
        <Slider label="ריכוז הסינפסין" value={c} min={1} max={10} step={.5} onChange={setC} show={`${c} µM`} />
        <Seg label="קינאז פעיל" value={kin} onChange={setKin} options={[{ value: "none", label: "ללא" }, { value: "pkc", label: "PKC" }, { value: "camk", label: "CaMKII + סידן" }]} />
      </div>
      <figure className="clab-wide" dir="ltr">
        <svg viewBox="0 0 520 230" role="img" aria-label={f > 0 ? "טיפות סינפסין עם שלפוחיות בתוכן" : "סינפסין מפוזר בתמיסה, ללא טיפות"}>
          <rect width="520" height="230" fill="#f7fafc" />
          {free.slice(0, nFree).map(([x, y], i) => <path key={i} d={`M${x.toFixed(1)},${y.toFixed(1)} l7,3`} stroke="#4dabf7" strokeWidth="2" strokeLinecap="round" />)}
          {DROPS.map(([x, y], i) => R[i] > 4 && <circle key={i} cx={x} cy={y} r={R[i]} fill="#a5d8ff" stroke="#74b9ee" />)}
          {ves.map((v, i) => { const inD = f > 0 && R[v.i] > 14; const r = Math.max(0, R[v.i] - 7); return <circle key={i} cx={inD ? DROPS[v.i][0] + Math.cos(v.a) * v.q * r : v.x} cy={inD ? DROPS[v.i][1] + Math.sin(v.a) * v.q * r : v.y} r="6" fill="#fff" stroke="#e07a2f" strokeWidth="2.5" />; })}
        </svg>
        <figcaption dir="rtl"><b style={{ color: "#1c5fae" }}>קווים</b>: סינפסין חופשי. <b style={{ color: "#1c5fae" }}>עיגול תכול</b>: הקונדנסט. <b style={{ color: "#b4410a" }}>עיגול כתום</b>: שלפוחית.</figcaption>
      </figure>
      <Stats items={[["ריכוז הסף לטיפות", kin === "camk" ? "גבוה מאוד" : `${sat} µM`], ["סינפסין בתוך הטיפות", pct(f), f > 0 ? "good" : "warn"], ["השלפוחיות", f > 0 ? "לכודות יחד" : "מפוזרות", f > 0 ? "good" : "warn"]]} />
      <Note><Rich text={kin === "camk" ? "CaMKII מזרחן את ה־IDR. הקשרים החלשים בין מולקולות הסינפסין נחלשים, **הטיפות מתפרקות והשלפוחיות משתחררות**." : f === 0 ? "מתחת לריכוז הסף הסינפסין נשאר מפוזר. **הפרדת פאזות היא תופעת סף**, לא תהליך הדרגתי." : kin === "pkc" ? "PKC לא מפרק את הטיפות. **הבקרה ספציפית ל־CaMKII**, שיש לו אתרי זרחון בתוך ה־IDR." : "מעל הסף כל תוספת סינפסין נכנסת לטיפות. הריכוז מחוץ להן נשאר קבוע."} /></Note>
      <p className="clab-key">המחשה. ערך הסף נבחר לצורך ההדגמה.</p>
    </>
  );
}

/* ---------------------------------------------------------------- FRAP: how much comes back, how fast */

export function Frap({ sets, xMax = 300, unit = "s", note }) {
  const [k, setK] = useState(0);
  const [t, setT] = useState(0);
  const s = sets[k], at = (v, x) => v.mobile * (1 - Math.exp(-x / v.tau)), now = at(s, t);
  const shade = v => `rgb(${Math.round(235 - v * 200)},${Math.round(245 - v * 75)},${Math.round(240 - v * 115)})`;
  return (
    <>
      <div className="glab-controls">
        <Seg label="מה נמדד?" value={k} onChange={setK} options={sets.map((v, i) => ({ value: i, label: v.label }))} />
        <Slider label="זמן אחרי ההלבנה" value={t} min={0} max={xMax} step={xMax / 100} onChange={setT} show={`${xMax < 20 ? t.toFixed(1) : Math.round(t)} ${unit}`} />
      </div>
      <div className="mlab-frap">
        <figure className="clab-wide" dir="ltr">
          <svg viewBox="0 0 200 200" role="img" aria-label={`האזור המולבן חזר ל־${pct(now)} מהאור`}>
            <rect width="200" height="200" fill={shade(1)} /><circle cx="100" cy="100" r="52" fill={shade(now)} stroke="#e5383b" strokeWidth="3" strokeDasharray="6 5" />
            <text x="100" y="106" textAnchor="middle" className="glab-mark">{pct(now)}</text>
          </svg>
          <figcaption dir="rtl">בעיגול: האזור שהולבן.</figcaption>
        </figure>
        <Plot height={220} x={[0, xMax]} y={[0, 1]} xTicks={range(0, xMax, 4)} yTicks={[0, .25, .5, .75, 1]} xLabel={`time (${unit})`} yLabel="recovery" xUnit={unit} desc="חזרת האור לאורך זמן" marks={[{ x: t }, { y: s.mobile, label: "mobile" }]}
          series={[...sets.map((v, i) => ({ name: v.name || v.label, color: i === k ? C.blue : C.gray, thin: i !== k, dash: i !== k, pts: range(0, xMax, 120).map(x => [x, at(v, x)]) }))]} />
      </div>
      <Stats items={[["השיעור הנייד", pct(s.mobile), "good"], ["השיעור הלא נייד", pct(1 - s.mobile)]]} />
      <Note><Rich text={s.text} /></Note>
      {note && <p className="clab-key">{note}</p>}
    </>
  );
}

/* ---------------------------------------------------------------- nanocolumn: alignment sets the strength */

export function Nanocolumn() {
  const [d, setD] = useState(0);
  const [m, setM] = useState(1);
  const hit = Math.exp(-((d / 85) ** 2)), X = i => 260 + (i - (m - 1) / 2) * 118, sh = d * .38;
  return (
    <>
      <div className="glab-controls">
        <Slider label="סטייה בין אתר השחרור לקולטנים" value={d} min={0} max={150} step={5} onChange={setD} show={`${d} nm`} />
        <Slider label="מספר הננו־מודולים בקוץ" value={m} min={1} max={4} onChange={setM} />
      </div>
      <figure className="clab-wide" dir="ltr">
        <svg viewBox="0 0 520 220" role="img" aria-label={`${m} ננו־מודולים, סטייה של ${d} ננומטר`}>
          <rect width="520" height="84" fill="#e8f1fb" /><rect y="84" width="520" height="52" fill="#fdf6e9" /><rect y="136" width="520" height="84" fill="#eee9fb" />
          <rect y="80" width="520" height="6" fill="#b9a36a" /><rect y="134" width="520" height="6" fill="#b9a36a" />
          {Array.from({ length: m }, (_, i) => <g key={i}>
            <path d={`M${X(i)},86 L${X(i) - 44},134 H${X(i) + 44} Z`} fill={C.orange} opacity=".25" /><path d={`M${X(i)},86 L${X(i) - 22},134 H${X(i) + 22} Z`} fill={C.orange} opacity=".35" />
            <circle cx={X(i)} cy="58" r="19" fill="#fff" stroke="#b9a36a" strokeWidth="5" /><rect x={X(i) - 27} y="74" width="10" height="14" rx="3" fill="#7048c8" /><rect x={X(i) + 17} y="74" width="10" height="14" rx="3" fill="#7048c8" />
            {[-16, 0, 16].map(o => <rect key={o} x={X(i) + sh + o - 5} y="128" width="10" height="20" rx="4" fill={hit > .5 ? "#0b7a44" : "#8a9a92"} />)}
            {[-12, 4, 18].map(o => <ellipse key={o} cx={X(i) + sh + o - 3} cy="160" rx="6" ry="9" fill={C.blue} />)}
          </g>)}
          <text x="10" y="20" className="glab-tick">RIM, Ca²⁺ channels, SV</text><text x="10" y="212" className="glab-tick">AMPAR, PSD-95</text>
        </svg>
        <figcaption dir="rtl"><b style={{ color: "#b4410a" }}>כתום</b>: ענן הגלוטמט. הריכוז גבוה רק ממש מול אתר השחרור.</figcaption>
      </figure>
      <Stats items={[["הגלוטמט שמגיע לקולטנים", pct(hit), hit > .5 ? "good" : "warn"], ["עוצמת הסינפסה (מודול מיושר = 1)", (hit * m).toFixed(2), hit * m > 1 ? "good" : undefined]]} />
      <Note><Rich text={d > 60 ? "אותה שלפוחית ואותו מספר קולטנים, אבל הקולטנים רחוקים ממרכז הענן. **התגובה נחלשת בלי לשנות את $n$, $p$ או את מספר הקולטנים.**" : m > 1 ? "**הוספת מודולים מיושרים** מחזקת את הסינפסה. זה מה שקורה אחרי LTP כימי." : "אתר השחרור נמצא בדיוק מול הקולטנים, והתגובה מרבית. הזיזי את המחוון הראשון כדי לפגוע ביישור."} /></Note>
      <p className="clab-key">המחשה. רוחב הענן נבחר לצורך ההדגמה.</p>
    </>
  );
}

/* ---------------------------------------------------------------- can two spots be told apart? */

const METH = {
  conf: { label: "קונפוקלי", w: 250, x: 1 }, sted: { label: "STED", w: 50, x: 1 }, storm: { label: "dSTORM", w: 20, x: 1 }, exm: { label: "הרחבה פי 3.4", w: 250, x: 3.4 }
};
export function Resolution({ start = 100, only }) {
  const [d, setD] = useState(start);
  const keys = only || Object.keys(METH);
  const [k, setK] = useState(keys[0]);
  const m = METH[k], real = d * m.x, sg = m.w / 2.355, ok = real > m.w * .85, span = Math.max(real, m.w) * 1.5;
  const g = (x, c) => Math.exp(-((x - c) ** 2) / (2 * sg * sg));
  const sum = range(-span, span, 240).map(x => [x, g(x, -real / 2) + g(x, real / 2)]), top = Math.max(...sum.map(v => v[1]));
  const spot = 92 / span;
  return (
    <>
      <div className="glab-controls">
        <Slider label="המרחק בין שתי נקודות" value={d} min={10} max={400} step={10} onChange={setD} show={`${d} nm`} />
        <Seg label="השיטה" value={k} onChange={setK} options={keys.map(value => ({ value, label: METH[value].label }))} />
      </div>
      <div className="mlab-frap">
        <figure className="clab-wide" dir="ltr">
          <svg viewBox="0 0 200 200" role="img" aria-label={ok ? "רואים שתי נקודות נפרדות" : "שתי הנקודות נראות כמו כתם אחד"}>
            <defs><radialGradient id={`mlab-spot-${k}`}><stop offset="0" stopColor="#69f0ae" /><stop offset=".45" stopColor="#1fa463" stopOpacity=".8" /><stop offset="1" stopColor="#0b3d24" stopOpacity="0" /></radialGradient></defs>
            <rect width="200" height="200" fill="#07150e" />
            {[-1, 1].map(s => <circle key={s} cx={100 + s * (real / 2) * spot} cy="100" r={m.w * .95 * spot} fill={`url(#mlab-spot-${k})`} style={{ mixBlendMode: "screen" }} />)}
          </svg>
          <figcaption dir="rtl">כך זה נראה במיקרוסקופ.</figcaption>
        </figure>
        <Plot height={210} x={[-span, span]} y={[0, 1.08]} xTicks={[]} yTicks={[0, 1]} hideY xLabel="position in the sample" desc="פרופיל העוצמה של שתי הנקודות" legend={false}
          series={[{ name: "נקודה 1", color: C.gray, thin: true, pts: range(-span, span, 160).map(x => [x, g(x, -real / 2) / top]) }, { name: "נקודה 2", color: C.gray, thin: true, pts: range(-span, span, 160).map(x => [x, g(x, real / 2) / top]) }, { name: "האות שרואים", color: C.aqua, pts: sum.map(([a, b]) => [a, b / top]) }]} />
      </div>
      <Stats items={[["רוחב הכתם של נקודה אחת", `${m.w} nm`], [m.x > 1 ? "המרחק אחרי ההרחבה" : "המרחק במדגם", `${Math.round(real)} nm`], ["מה רואים?", ok ? "שתי נקודות" : "כתם אחד", ok ? "good" : "warn"]]} />
      <Note><Rich text={{ conf: "גבול הדיפרקציה: כל נקודה נראית ככתם של כ־200–250 ננומטר. **החלק הקדם־סינפטי והבתר־סינפטי נמרחים זה על זה.**", sted: "קרן טבעתית מכבה את שולי הכתם. נשאר אור רק במרכז, **והכתם קטן**.", storm: "בכל רגע דולקות רק מעט מולקולות. מוצאים את המרכז של כל אחת, **ובונים תמונה מנקודות**.", exm: "המיקרוסקופ לא השתפר. **הרקמה עצמה גדלה**, ולכן המרחק שבין הנקודות עבר את הגבול." }[k]} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- Pechstein 2020: what was injected? */

const REAG = {
  igg: { label: "IgG ביקורת", v: 92, binds: "שום חלק בסינפסין", drop: "לא משפיע", text: "ביקורת: **עצם ההזרקה של נוגדן לא מפזרת את הצביר.**" },
  idr: { label: "נוגדן ל־IDR", v: 26, binds: "ה־IDR של סינפסין (אזור D)", drop: "מגביר טיפות", text: "הצביר הרחוק נעלם, ונשארות רק כמה שכבות ליד האזור הפעיל. **ה־IDR הכרחי לצביר.**" },
  e: { label: "נוגדן לאזור E", v: 78, binds: "אזור E של סינפסין", drop: "—", text: "ירידה קטנה ולא מובהקת. **לא כל נוגדן לסינפסין מפזר את הצביר**, אלא רק פגיעה ב־IDR." },
  sh3a: { label: "GST-SH3A", v: 26, binds: "ה־IDR (רצף עשיר בפרולין)", drop: "מונע טיפות", text: "כלי אחר לגמרי שפוגע באותו אזור, **ואותה תוצאה**. זה מחזק את המסקנה." },
  sh3b: { label: "GST-SH3B", v: 94, binds: "אנדופילין, ולא סינפסין", drop: "—", text: "ביקורת: SH3 שלא קושר סינפסין **לא משפיע**. ההשפעה של SH3A ספציפית." },
  anti: { label: "נוגדן ל־SH3A", v: 101, binds: "SH3A של intersectin", drop: "—", text: "חסמנו את הקשר בין intersectin לסינפסין, והצביר נשאר. **הקשר הזה אינו הכרחי במנוחה.**" },
  amph: { label: "נוגדן ל־SH3 של amphiphysin", v: 87, binds: "SH3 של amphiphysin", drop: "—", text: "גם כאן הצביר נשאר. **חלבוני SH3 אינם מה שמחזיק את הצביר במנוחה.**" }
};
export function Reagent() {
  const [k, setK] = useState("igg");
  const [seen, setSeen] = useState(false);
  const s = REAG[k];
  const { near, far, loose } = useMemo(() => {
    const r = rng(5), n = [], f = [];
    for (let i = 0; i < 17; i++) n.push([148 + i * 14, 166 - (i % 2) * 2]);
    for (let row = 0; row < 9; row++) for (let i = 0; i < 17 - row * 1.5; i++) f.push([148 + row * 10 + i * 14 + r.u() * 4, 152 - row * 14 + r.u() * 4]);
    return { near: n, far: f, loose: f.map(() => [20 + r.u() * 480, 16 + r.u() * 130]) };
  }, []);
  const keep = seen ? Math.max(0, Math.min(1, (s.v - 24) / 76)) : 1;
  const stay = Math.round(far.length * keep);
  return (
    <>
      <Seg label="מה מזריקים לאקסון?" value={k} onChange={v => { setK(v); setSeen(false); }} options={Object.entries(REAG).map(([value, v]) => ({ value, label: v.label }))} />
      <div className="glab-actions"><button type="button" disabled={seen} onClick={() => setSeen(true)}>הזריקי וראי מה קורה</button></div>
      <figure className="clab-wide" dir="ltr">
        <svg viewBox="0 0 520 200" role="img" aria-label={seen ? `נשארו ${s.v}% מהשלפוחיות בצביר` : "צביר שלפוחיות שלם"}>
          <rect width="520" height="200" fill="#f7f7f5" /><rect y="176" width="520" height="5" fill="#8a8a80" /><rect x="136" y="174" width="250" height="9" fill="#3d3d38" /><text x="261" y="197" textAnchor="middle" className="glab-tick">active zone</text>
          {near.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="6" fill="#fff" stroke="#4a4a44" strokeWidth="2" />)}
          {far.map(([x, y], i) => { const on = i < stay, [a, b] = loose[i]; if (!on && i % 4) return null; return <circle key={i} cx={on ? x : a} cy={on ? y : b} r="6" fill={on ? "#fff" : "#ffe1cc"} stroke={on ? "#4a4a44" : "#d9662b"} strokeWidth="2" />; })}
        </svg>
        <figcaption dir="rtl">צביר שלפוחיות בסינפסה של הלמפריי, במנוחה. <b style={{ color: "#b4410a" }}>כתום</b>: שלפוחיות שהתפזרו.</figcaption>
      </figure>
      <Stats items={[["למה הוא נקשר?", s.binds], ["טיפות IDR במבחנה", seen ? s.drop : "?"], ["שלפוחיות בצביר (ללא הזרקה = 100%)", seen ? `כ־${s.v}%` : "?", seen ? (s.v < 50 ? "warn" : "good") : undefined]]} />
      <Note tone={seen && s.v < 50 ? "warn" : undefined}><Rich text={seen ? s.text : "**לפני שלוחצים:** האם הצביר יתפזר? חשבי למה החומר נקשר."} /></Note>
      <p className="clab-key">האחוזים נקראו מהגרפים באיורים 2, 4 ו־6 של Pechstein et al. (2020).</p>
    </>
  );
}

/* ---------------------------------------------------------------- Penn 2017: which route feeds which phase? */

const ROUTE = {
  a: { label: "ללא חסימה", pts: [[0, 195], [1.5, 165], [4, 195], [8, 215], [13, 212], [19, 238], [25, 215], [35, 205]], surf: 1, exo: 1, late: 1, text: "שני המסלולים פתוחים: יש גם הגברה מיידית (STP) וגם הגברה שנשמרת (eLTP)." },
  b: { label: "NA לפני", pts: [[0, 105], [3, 98], [6, 118], [12, 126], [20, 133], [27, 150], [35, 141]], surf: 0, exo: 1, late: 1, text: "הקולטנים שכבר היו על פני השטח תקועים. **STP נעלם**, אבל קולטנים חדשים שיוצאים אחר כך חופשיים לנוע, ו־eLTP קטן מתפתח לאט." },
  c: { label: "TeTx", pts: [[0, 245], [1, 190], [2, 150], [4, 122], [8, 102], [15, 86], [25, 73], [35, 65]], surf: 1, exo: 0, late: 0, text: "אין אקסוציטוזה, אבל הקולטנים על פני השטח נעים. **STP תקין, ו־eLTP נעלם.**" },
  d: { label: "NA לפני + TeTx", pts: [[0, 105], [6, 112], [14, 108], [22, 106], [35, 98]], surf: 0, exo: 0, late: 0, text: "שני המקורות חסומים, **ואין שום הגברה**." },
  e: { label: "NA לפני + NA בתמיסה", pts: [[0, 108], [8, 108], [16, 114], [26, 122], [35, 118]], surf: 0, exo: 1, late: 0, text: "אקסוציטוזה מתרחשת, אבל גם הקולטנים החדשים נקשרים מיד. **אין הגברה: גם קולטן חדש חייב לנוע לאורך הממברנה כדי להגיע לסינפסה.**" }
};
const Rec = ({ x, y, c, bound }) => <g><rect x={x - 8} y={y - 18} width="7" height="26" rx="3" fill={c} /><rect x={x + 1} y={y - 18} width="7" height="26" rx="3" fill={c} />{bound && <rect x={x - 9} y={y - 31} width="18" height="13" fill="#f3c6e8" stroke="#9c4f8c" strokeWidth="1.5" />}</g>;
export function AmparRoutes() {
  const [k, setK] = useState("a");
  const s = ROUTE[k];
  const arrow = (d, on) => <path d={d} fill="none" stroke={on ? "#0b7a44" : "#c4cdc8"} strokeWidth="4" strokeDasharray={on ? undefined : "5 5"} markerEnd={on ? "url(#mlab-go)" : undefined} />;
  const x = (a, b) => <path d={`M${a - 9},${b - 9} l18,18 m0,-18 l-18,18`} stroke="#d6336c" strokeWidth="5" strokeLinecap="round" />;
  const stp = s.surf === 1, ltp = k === "a" ? "כן" : k === "b" ? "קטן ואיטי" : "לא";
  return (
    <>
      <Seg label="מה חסמנו?" value={k} onChange={setK} options={Object.entries(ROUTE).map(([value, v]) => ({ value, label: v.label }))} />
      <figure className="clab-wide" dir="ltr">
        <svg viewBox="0 0 520 250" role="img" aria-label={s.text.replace(/\*\*/g, "")}>
          <defs><marker id="mlab-go" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 Z" fill="#0b7a44" /></marker></defs>
          <path d="M0,134 H214 C238,134 240,120 226,106 C196,74 214,38 260,38 C306,38 324,74 294,106 C280,120 282,134 306,134 H520 V250 H0 Z" fill="#e8f1fb" stroke="#8ba3b8" strokeWidth="5" />
          <rect x="222" y="43" width="76" height="13" rx="6" fill="#7048c8" opacity=".5" /><text x="260" y="76" textAnchor="middle" className="glab-tick">PSD</text>
          <rect x="196" y="186" width="130" height="42" rx="21" fill="#fff6df" stroke="#b9a36a" strokeWidth="4" /><text x="261" y="244" textAnchor="middle" className="glab-tick">intracellular pool</text>
          <Rec x={242} y={42} c="#0b7a44" bound={!s.surf} /><Rec x={278} y={42} c="#0b7a44" bound={!s.surf} />
          <Rec x={70} y={132} c="#257de0" bound={!s.surf} /><Rec x={118} y={132} c="#257de0" bound={!s.surf} />
          {s.exo ? <><Rec x={420} y={132} c={C.orange} bound={k === "e"} /><Rec x={464} y={132} c={C.orange} bound={k === "e"} /></> : null}
          <Rec x={236} y={214} c={C.orange} /><Rec x={284} y={214} c={C.orange} />
          {arrow("M140,108 C164,82 182,66 200,60", !!s.surf)}{!s.surf && x(168, 82)}
          {arrow("M332,204 C372,196 396,176 408,156", !!s.exo)}{!s.exo && x(376, 190)}
          {arrow("M398,108 C372,82 350,66 322,60", !!(s.exo && s.late))}{!(s.exo && s.late) && x(362, 80)}
          <text x="92" y="162" textAnchor="middle" className="glab-mark">surface pool</text><text x="446" y="162" textAnchor="middle" className="glab-mark">{s.exo ? "new receptors" : "TeTx"}</text>
        </svg>
        <figcaption dir="rtl"><b style={{ color: "#1c5fae" }}>כחול</b>: קולטנים שכבר על פני השטח. <b style={{ color: "#b4410a" }}>כתום</b>: קולטנים חדשים. ריבוע ורוד: NeutrAvidin שמחבר ומקבע.</figcaption>
      </figure>
      <Plot height={220} x={[-4, 35]} y={[0, 300]} xTicks={[0, 10, 20, 30]} yTicks={[0, 100, 200, 300]} xLabel="time after HFS (min)" yLabel="EPSP (%)" xUnit="min" desc="עוצמת התגובה הסינפטית אחרי גירוי חזק" marks={[{ x: 0, label: "HFS" }, { y: 100 }]} legend={false}
        series={[{ name: "ללא חסימה", color: C.gray, thin: true, dash: true, pts: [[-4, 100], [-.1, 100], ...ROUTE.a.pts] }, { name: s.label, color: C.blue, pts: [[-4, 100], [-.1, 100], ...s.pts] }]} />
      <Stats items={[["STP: הדקות הראשונות", stp ? "כן" : "לא", stp ? "good" : "warn"], ["eLTP: אחרי חצי שעה", ltp, ltp === "לא" ? "warn" : "good"]]} />
      <Note><Rich text={s.text} /></Note>
      <p className="clab-key">עקומות מפושטות לפי איור 2 של Penn et al. (2017).</p>
    </>
  );
}

/* ---------------------------------------------------------------- a single receptor: track and MSD */

const MOVE = {
  free: { label: "חופשי (Brownian)", text: "ה־MSD עולה **בקו ישר** עם הזמן. השיפוע נותן את מקדם הדיפוזיה." },
  conf: { label: "כלוא", text: "הקולטן נע, אבל בתוך אזור קטן, למשל ב־PSD. **ה־MSD מתיישר** בגובה שתלוי בגודל הכלוב." },
  fixed: { label: "מקובע (NA או IgG)", text: "אחרי cross-linking הקולטן כמעט לא זז, **וה־MSD נשאר נמוך**." },
  dir: { label: "מכוון", text: "תנועה עם כיוון, כמו מטען על מנוע. **ה־MSD מתעקל כלפי מעלה.**" }
};
const msd = { free: t => .2 * t, conf: t => .55 * (1 - Math.exp(-t / 2.4)), fixed: t => .06 * (1 - Math.exp(-t / .5)), dir: t => .1 * t + .03 * t * t };
export function Motion() {
  const [k, setK] = useState("free");
  const track = useMemo(() => {
    const r = rng(21), p = [[0, 0]];
    for (let i = 0; i < 260; i++) {
      let [x, y] = p[p.length - 1];
      const st = k === "fixed" ? .9 : 4;
      x += r.n() * st + (k === "dir" ? .62 : 0); y += r.n() * st;
      if (k === "conf") { const q = Math.hypot(x, y); if (q > 26) { x *= 26 / q; y *= 26 / q; } }
      if (k === "fixed") { x *= .9; y *= .9; }
      p.push([x, y]);
    }
    const xs = p.map(v => v[0]), ys = p.map(v => v[1]), mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2;
    return p.map(([a, b]) => [130 + a - mx, 100 + b - my]);
  }, [k]);
  return (
    <>
      <Seg label="איך הקולטן נע?" value={k} onChange={setK} options={Object.entries(MOVE).map(([value, v]) => ({ value, label: v.label }))} />
      <div className="clab-two">
        <figure className="clab-wide" dir="ltr">
          <svg viewBox="0 0 260 200" role="img" aria-label={`מסלול של קולטן אחד: ${MOVE[k].label}`}>
            {k === "conf" && <circle cx="130" cy="100" r="36" fill="#eee9fb" stroke="#7048c8" strokeDasharray="5 5" />}
            <path d={track.map(([a, b], i) => `${i ? "L" : "M"}${a.toFixed(1)},${b.toFixed(1)}`).join("")} fill="none" stroke={C.blue} strokeWidth="1.6" strokeLinejoin="round" />
            <circle cx={track[0][0]} cy={track[0][1]} r="5" fill={C.aqua} /><circle cx={track[260][0]} cy={track[260][1]} r="5" fill={C.orange} />
          </svg>
          <figcaption dir="rtl">מסלול של קולטן אחד. ירוק: התחלה. כתום: סוף.</figcaption>
        </figure>
        <Plot height={220} x={[0, 10]} y={[0, 3]} xTicks={[0, 2, 4, 6, 8, 10]} yTicks={[0, 1, 2, 3]} xLabel="time lag" yLabel="MSD" legend={false} desc="המרחק הריבועי הממוצע לפי הזמן שעבר"
          series={[...Object.keys(MOVE).filter(x => x !== k).map(x => ({ name: MOVE[x].label, color: C.gray, thin: true, dash: true, pts: range(0, 10, 60).map(t => [t, msd[x](t)]) })), { name: MOVE[k].label, color: C.blue, pts: range(0, 10, 60).map(t => [t, msd[k](t)]) }]} />
      </div>
      <Note><Rich text={MOVE[k].text} /></Note>
    </>
  );
}
