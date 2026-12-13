import React, { useState } from "react";
import { Rich, Seg, Note, Slider, Stats, Plot, C, range } from "./labKit";

/* Models of the neuronal cytoskeleton (molecular neurobiology, lecture 4) and of Hafner et al. 2019:
   midline crossing, axonal transport, kymographs, actin rings, experimental controls, local translation. */

/* ---------------------------------------------------------------- crossing the midline once */

export function Midline() {
  const [comm, setComm] = useState("on");
  const [side, setSide] = useState("before");
  const on = comm === "on", before = side === "before";
  const ok = before ? on : !on;
  const tip = before ? (on ? 372 : 176) : (on ? 176 : 388);
  const robo = on ? 2 : 10;
  return (
    <>
      <div className="glab-controls">
        <Seg label="הגן comm" value={comm} onChange={setComm} options={[{ value: "on", label: "ON" }, { value: "off", label: "OFF" }]} />
        <Seg label="איפה חרוט הגדילה?" value={side} onChange={setSide} options={[{ value: "before", label: "לפני קו האמצע" }, { value: "after", label: "אחרי שחצה" }]} />
      </div>
      <figure className="clab-wide" dir="ltr">
        <svg viewBox="0 0 520 200" role="img" aria-label={`comm ${comm}, ${before ? "לפני" : "אחרי"} קו האמצע`}>
          <rect width="520" height="200" fill="#f7fafc" /><rect x="220" width="90" height="200" fill="#ffe98a" /><text x="265" y="24" textAnchor="middle" className="glab-mark">Slit</text><text x="265" y="190" textAnchor="middle" className="glab-tick">midline</text>
          {before
            ? <path d={on ? "M70,110 H372" : "M70,110 H150 C176,110 176,96 176,70"} fill="none" stroke="#257de0" strokeWidth="12" strokeLinecap="round" />
            : <path d={on ? "M70,110 H360 C400,110 400,62 360,62 H176" : "M70,110 H360 C388,110 388,96 388,60"} fill="none" stroke="#257de0" strokeWidth="12" strokeLinecap="round" />}
          <circle cx="70" cy="110" r="34" fill="#fff" stroke="#257de0" strokeWidth="5" /><circle cx="70" cy="110" r="15" fill={on ? "#0b7a44" : "#d6336c"} /><text x="70" y="163" textAnchor="middle" className="glab-mark">comm {on ? "ON" : "OFF"}</text>
          {(() => { const y = before ? (on ? 110 : 62) : (on ? 62 : 52); return <g><circle cx={tip} cy={y} r="22" fill="#a5d8ff" stroke="#257de0" strokeWidth="3" />{Array.from({ length: robo }, (_, i) => { const a = (i / robo) * 6.283 + .4; return <rect key={i} x={tip + Math.cos(a) * 24 - 4} y={y + Math.sin(a) * 24 - 4} width="8" height="8" rx="2" fill="#7048c8" />; })}<text x={tip} y={y - 34 < 14 ? y + 44 : y - 34} textAnchor="middle" className="glab-tick">{on ? "low Robo" : "high Robo"}</text></g>; })()}
        </svg>
        <figcaption dir="rtl"><b style={{ color: "#5a35ad" }}>ריבועים סגולים</b>: Robo על הממברנה של חרוט הגדילה.</figcaption>
      </figure>
      <Stats items={[["לאן Robo נשלח?", on ? "לפירוק בליזוזום" : "לממברנה"], ["רגישות ל־Slit", on ? "נמוכה" : "גבוהה"], ["מה קורה?", before ? (on ? "חוצה" : "נדחה, נשאר בצד שלו") : (on ? "חוצה שוב" : "לא חוזר"), ok ? "good" : "warn"]]} />
      <Note tone={ok ? "good" : undefined}><Rich text={before ? (on ? "comm שולח את Robo לפירוק. חרוט הגדילה כמעט לא ״שומע״ את Slit, **ולכן יכול לחצות**." : "Robo על הממברנה קושר את Slit, והחרוט נדחה. כך מתנהג נוירון שהאקסון שלו **אמור להישאר באותו צד**.") : (on ? "אם comm נשאר דלוק, האקסון עלול לחצות שוב ושוב. לכן **חייבים לכבות אותו אחרי החצייה**." : "אחרי החצייה comm נכבה ו־Robo חוזר לממברנה. Slit דוחה את האקסון, **והוא לא חוזר**.")} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- how long does the trip take? */

const human = d => { // days → text
  const h = d * 24;
  if (h * 60 < 1) return "פחות מדקה";
  if (h < 1) return `${Math.round(h * 60)} דקות`;
  if (h < 48) return `${h < 10 ? h.toFixed(1) : Math.round(h)} שעות`;
  if (d < 60) return `${Math.round(d)} ימים`;
  if (d < 730) return `${Math.round(d / 30.4)} חודשים`;
  const y = d / 365;
  return y < 1000 ? `${Math.round(y)} שנים` : `${Math.round(y).toLocaleString("en-US")} שנים`;
};
const DIST = [.01, .05, .1, .5, 1, 5, 10, 50, 100, 200, 500, 1000]; // mm
export function TransportTime() {
  const [i, setI] = useState(7);
  const mm = DIST[i];
  const rows = [["Fast", 200, "שלפוחיות, אברונים", C.blue], ["Slow b (SCb)", 5, "חלבונים וקומפלקסים", C.orange], ["Slow a (SCa)", .6, "פולימרים של שלד התא", C.aqua]].map(([n, v, w, c]) => [n, mm / v, w, c, `${v} mm/d`]);
  const dif = (mm * 1000) ** 2 / (2 * 10) / 86400; // D = 10 µm²/s
  const all = [...rows, ["Diffusion", dif, "תנועה אקראית", C.gray, "D = 10 µm²/s"]];
  const lg = d => Math.max(2, Math.min(100, ((Math.log10(d) + 4) / 10) * 100));
  return (
    <>
      <Slider label="המרחק מגוף התא" value={i} min={0} max={DIST.length - 1} onChange={setI} show={mm < 1 ? `${mm * 1000} µm` : mm >= 1000 ? "1 m" : `${mm} mm`} />
      <div className="mlab-race">
        {all.map(([n, d, w, c, v]) => <div key={n}><b dir="ltr">{n}</b><small>{w} · <bdi>{v}</bdi></small><i><span style={{ width: `${lg(d)}%`, background: c }} /></i><em>{human(d)}</em></div>)}
      </div>
      <Note><Rich text={mm <= .05 ? "במרחק של גוף תא או קוץ, דיפוזיה מספיקה לגמרי." : dif / 365 > 1 ? `דיפוזיה כבר לא אפשרית: ${human(dif)}. **בדיפוזיה הזמן גדל עם ריבוע המרחק**, ובהובלה הוא גדל ביחס ישר.` : "פי 10 במרחק: פי 10 זמן בהובלה, אבל **פי 100 בדיפוזיה**."} /></Note>
      <p className="clab-key">אורך הפס הוא בסולם לוגריתמי. המהירויות נבחרו מתוך הטווחים שבשקופית 13.</p>
    </>
  );
}

/* ---------------------------------------------------------------- reading a kymograph */

export function Kymograph() {
  const [v, setV] = useState(1.5);
  const [r, setR] = useState(1);
  const [pause, setPause] = useState(20);
  const X = x => 20 + x * 4, Y = t => 34 + t * 1.7; // 0..120 µm, 0..120 s
  const path = (x0, t0, sp, stop) => {
    const pts = [[x0, t0]]; let x = x0, t = t0;
    const go = dt => { const nt = Math.min(120, t + dt); let nx = x + sp * (nt - t); if (nx > 120 || nx < 0) { const lim = nx > 120 ? 120 : 0; t += (lim - x) / sp; x = lim; pts.push([x, t]); return false; } x = nx; t = nt; pts.push([x, t]); return t < 120; };
    if (go(24) && stop) { t = Math.min(120, t + stop); pts.push([x, t]); }
    if (t < 120 && x > 0 && x < 120) go(200);
    return pts.map(([a, b], i) => `${i ? "L" : "M"}${X(a).toFixed(1)},${Y(b).toFixed(1)}`).join("");
  };
  const tr = Math.min(40, 60 / v), dx = v * tr;
  return (
    <>
      <div className="glab-controls">
        <Slider label="מהירות קדימה" value={v} min={.3} max={4} step={.1} onChange={setV} show={`${v.toFixed(1)} µm/s`} />
        <Slider label="מהירות אחורה" value={r} min={.3} max={4} step={.1} onChange={setR} show={`${r.toFixed(1)} µm/s`} />
        <Slider label="עצירה באמצע" value={pause} min={0} max={60} step={5} onChange={setPause} show={`${pause} s`} />
      </div>
      <figure className="clab-wide" dir="ltr">
        <svg viewBox="0 0 520 262" role="img" aria-label="קימוגרף: מרחק לרוחב, זמן כלפי מטה">
          <rect x="20" y="34" width="480" height="204" fill="#0d1512" />
          {[0, 26, 60].map(t => <path key={t} d={path(0, t, v, t === 26 ? pause : 0)} fill="none" stroke="#69b7ff" strokeWidth="3" />)}
          {[8, 50].map(t => <path key={t} d={path(120, t, -r, 0)} fill="none" stroke="#ffa066" strokeWidth="3" />)}
          <path d={`M${X(88)},34 V238`} stroke="#b7c4bd" strokeWidth="3" />
          <path d={`M${X(0)},${Y(0)} V${Y(tr)} H${X(dx)}`} fill="none" stroke="#fff" strokeWidth="1.500" strokeDasharray="4 4" />
          <text x={X(0) + 6} y={Math.min(Y(tr) + 16, 232)} fill="#fff" fontSize="13">Δx = {dx.toFixed(0)} µm, Δt = {tr.toFixed(0)} s</text>
          <text x="20" y="22" className="glab-axis">cell body</text><text x="500" y="22" textAnchor="end" className="glab-axis">axon tip →</text><text x="500" y="256" textAnchor="end" className="glab-axis">time ↓ (120 s)</text>
        </svg>
        <figcaption dir="rtl"><b style={{ color: "#1c5fae" }}>כחול</b>: אנטרוגרדי. <b style={{ color: "#b4410a" }}>כתום</b>: רטרוגרדי. <b>אפור אנכי</b>: שלפוחית שלא זזה.</figcaption>
      </figure>
      <Stats items={[["מהירות = מרחק חלקי זמן", `${(dx / tr).toFixed(1)} µm/s`], ["בלי עצירות, ליממה", `${Math.round(v * 86.4)} mm/d`, v * 86.4 >= 50 ? "good" : undefined]]} />
      <Note><Rich text={pause >= 35 ? "במסלול השני יש קטע אנכי ארוך: הזמן עובר והמטען לא זז. **עצירות ארוכות הופכות מנוע מהיר להובלה איטית בממוצע.**" : "הזמן יורד למטה. לכן **קו שוכב יותר = מהיר יותר**, וקו אנכי = עצירה. הכיוון (ימינה או שמאלה) מבדיל בין אנטרוגרדי לרטרוגרדי."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- periodic rings */

const PAIR = {
  add: { label: "אקטין ו־adducin", s: 1, a: "actin", b: "adducin", text: "שיא בהזזה אפס: **הם יושבים באותו מקום**. Adducin מכסה את קצות האקטין בטבעות." },
  spec: { label: "אקטין ו־spectrin", s: -1, a: "actin", b: "βII-spectrin (C-term)", text: "שפל בהזזה אפס, ושיא אחרי חצי מחזור: **הספקטרין נמצא באמצע, בין שתי טבעות**." },
  sa: { label: "spectrin ו־adducin", s: -1, a: "βII-spectrin (C-term)", b: "adducin", text: "Adducin נמצא עם האקטין, ולכן הוא **במופע הפוך לספקטרין**." }
};
export function Rings() {
  const [k, setK] = useState("add");
  const [s, setS] = useState(0);
  const p = PAIR[k], corr = v => p.s * .55 * Math.cos((2 * Math.PI * v) / 190);
  const step = 64, off = (p.s === 1 ? 0 : step / 2) + (s / 190) * step;
  return (
    <>
      <div className="glab-controls">
        <Seg label="איזה זוג?" value={k} onChange={v => { setK(v); setS(0); }} options={Object.entries(PAIR).map(([value, v]) => ({ value, label: v.label }))} />
        <Slider label="הזזה בין התמונות" value={s} min={-285} max={285} step={5} onChange={setS} show={`${s} nm`} />
      </div>
      <figure className="clab-wide" dir="ltr">
        <svg viewBox="0 0 520 110" role="img" aria-label={`${p.label}, הזזה של ${s} ננומטר`}>
          <rect width="520" height="110" fill="#0b120f" />
          {range(-3, 12, 15).map(i => <rect key={`a${i}`} x={i * step + 8} y="22" width="10" height="66" rx="4" fill="#3ddc84" />)}
          {range(-5, 14, 19).map(i => <rect key={`b${i}`} x={i * step + off + 9} y="30" width="8" height="50" rx="4" fill="#ff5fd2" opacity=".85" />)}
        </svg>
        <figcaption dir="rtl"><b style={{ color: "#23733a" }}>ירוק</b>: <bdi>{p.a}</bdi>. <b style={{ color: "#a3217f" }}>ורוד</b>: <bdi>{p.b}</bdi>. המרחק בין שתי טבעות: כ־190 ננומטר.</figcaption>
      </figure>
      <Plot height={200} x={[-285, 285]} y={[-.75, .75]} xTicks={[-285, -190, -95, 0, 95, 190, 285]} yTicks={[-.5, 0, .5]} xLabel="shift (nm)" yLabel="correlation" xUnit="nm" desc="המתאם בין שני החלבונים לפי ההזזה" legend={false} marks={[{ x: 0 }]}
        series={[{ name: "מתאם", color: C.blue, pts: range(-285, 285, 200).map(v => [v, corr(v)]) }, { name: "עכשיו", color: C.orange, dots: true, r: 6, pts: [[s, corr(s)]] }]} />
      <Note><Rich text={p.text} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- Hafner 2019: what does each control rule out? */

const CTRL = {
  rnase: { label: "RNase", q: "אולי הגלאי נדבק סתם לחלבונים?", bars: null, sig: "האות של ה־rRNA כמעט נעלם", text: "מפרקים את ה־RNA, והאות נעלם. **האות באמת בא מ־RNA.**" },
  da: { label: "גלאי oligo(dA)", q: "אולי כל DNA קצר היה נקשר?", bars: [["oligo(dT)", 87.6], ["oligo(dA)", 17.5]], text: "אותו סוג גלאי עם רצף שלא מתאים לזנב poly(A) נותן אות נמוך. **הקישור תלוי ברצף.**" },
  aniso: { label: "Anisomycin", q: "אולי האות אינו סינתזת חלבון?", bars: [["baseline", 37.3], ["anisomycin", 7.6]], text: "עוצרים את התרגום, והאות צונח. **הפורומיצין סימן חלבונים שנוצרו עכשיו.**" },
  chlor: { label: "Chloramphenicol", q: "אולי אלה הריבוזומים של המיטוכונדריה?", bars: [["baseline", 37.3], ["chloramph.", 33.7]], text: "חוסמים רק סינתזה מיטוכונדריאלית, והאות כמעט לא משתנה. **התרגום הוא בציטופלזמה של הקצה, ולא במיטוכונדריה.**" },
  mark: { label: "סימנים של דנדריט ו־ER", q: "אולי הסינפטוזומים מזוהמים?", bars: null, sig: "mRNA של קולטנים ושל ER דווקא **נעלם** אחרי המיון", text: "תעתיקים בתר־סינפטיים דלים בדגימה הממוינת. **המיון ניקה חומר שאינו קדם־סינפטי.**" }
};
export function Controls() {
  const [k, setK] = useState("aniso");
  const [seen, setSeen] = useState(false);
  const s = CTRL[k];
  return (
    <>
      <Seg label="הביקורת" value={k} onChange={v => { setK(v); setSeen(false); }} options={Object.entries(CTRL).map(([value, v]) => ({ value, label: v.label }))} />
      <p className="mlab-doubt"><span>ההסבר החלופי</span>{s.q}</p>
      <div className="glab-actions"><button type="button" disabled={seen} onClick={() => setSeen(true)}>מה התקבל?</button></div>
      {seen && (s.bars ? <div className="mlab-race">{s.bars.map(([n, v], i) => <div key={n}><b dir="ltr">{n}</b><i><span style={{ width: `${v}%`, background: i ? C.orange : C.blue }} /></i><em>{v}%</em></div>)}</div> : <p className="mlab-sig"><Rich text={s.sig} /></p>)}
      <Note tone={seen ? "good" : undefined}><Rich text={seen ? s.text : "חשבי קודם: אם ההסבר החלופי נכון, האם האות צריך להישאר או להיעלם?"} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- Hafner 2019: which compartment responds? */

const MAP = {
  hip: { none: [60.8, 44.2, 36.6], bdnf: [80.4, 52.9, 48.3], dhpg: [74.4, 44.3, 37.1], acea: [49.8, 53.5, 33.3], aniso: [14.3, 13.9, 13.3] },
  ctx: { none: [57.6, 42.7, 34.2], bdnf: [70.3, 55.2, 47.4], dhpg: [65.1, 38.3, 33.8], acea: [52, 54.4, 33.8], aniso: [15.2, 14.6, 16.4] }
};
const DRUG = {
  none: ["ביקורת", "גם **בלי שום גירוי** יש תרגום בשלושת המדורים."],
  bdnf: ["BDNF", "BDNF (קשור להגברה סינפטית) מעלה תרגום **בשלושת המדורים**."],
  dhpg: ["DHPG", "DHPG מפעיל mGluR1/5 (קשור ל־LTD), ומעלה תרגום **בקוצים בלבד**."],
  acea: ["ACEA", "ACEA מפעיל CB1, ומעלה תרגום **בקצות המעכבים בלבד**. שם הקולטן פועל בדיכוי ארוך טווח של העכבה."],
  aniso: ["Anisomycin", "חוסם תרגום: האות יורד בכל המדורים. זו הביקורת לכך שמדדנו סינתזת חלבון."]
};
export function PlasticityMap() {
  const [area, setArea] = useState("hip");
  const [k, setK] = useState("none");
  const base = MAP[area].none, now = MAP[area][k];
  const col = i => { const d = now[i] - base[i]; return k === "none" ? "#dfe9e3" : d > 5 ? "#8ccf6b" : d < -15 ? "#b794d6" : d < -5 ? "#dccbec" : "#eef2f0"; };
  const lab = i => { const d = now[i] - base[i]; return k === "none" ? "" : `${d > 0 ? "+" : "−"}${Math.abs(d).toFixed(1)}`; };
  return (
    <>
      <div className="glab-controls">
        <Seg label="מה הוספנו?" value={k} onChange={setK} options={Object.entries(DRUG).map(([value, v]) => ({ value, label: v[0] }))} />
        <Seg label="הנוירונים" value={area} onChange={setArea} options={[{ value: "hip", label: "היפוקמפוס" }, { value: "ctx", label: "קורטקס" }]} />
      </div>
      <figure className="clab-wide" dir="ltr">
        <svg viewBox="0 0 520 250" role="img" aria-label={`אחוז המדורים שבהם נמדד תרגום: קוצים ${now[0]}, vGAT ${now[1]}, vGLUT1 ${now[2]}`}>
          <path d="M0,42 H86 C110,42 112,24 170,24 C236,24 238,96 170,100 C112,100 110,66 86,66 H0 Z" fill={col(2)} stroke="#163c2b" strokeWidth="2.5" />
          <path d="M104,116 C104,104 236,104 236,116 C240,150 196,158 196,178 V206 H144 V178 C144,158 100,150 104,116 Z" fill={col(0)} stroke="#163c2b" strokeWidth="2.5" />
          <path d="M520,92 H420 C396,92 392,108 356,112 C298,118 298,186 356,190 C398,190 400,128 424,122 H520 Z" fill={col(1)} stroke="#163c2b" strokeWidth="2.5" />
          <path d="M0,206 H520 V242 H0 Z" fill="#f4f1fb" stroke="#163c2b" strokeWidth="2" /><text x="14" y="229" className="glab-tick">dendrite</text>
          {[[170, 60, 2, "vGLUT1"], [170, 136, 0, "spine"], [352, 144, 1, "vGAT"]].map(([x, y, i, n]) => <g key={n}><text x={x} y={y} textAnchor="middle" className="glab-mark">{now[i]}%</text><text x={x} y={y + 17} textAnchor="middle" className="glab-tick">{n}{lab(i) && ` (${lab(i)})`}</text></g>)}
        </svg>
        <figcaption dir="rtl">אחוז המדורים עם חלבון חדש אחרי 5 דקות סימון. <b style={{ color: "#3c7a1c" }}>ירוק</b>: עלייה ברורה. <b style={{ color: "#6b3fa0" }}>סגול</b>: ירידה.</figcaption>
      </figure>
      <Note><Rich text={DRUG[k][1]} /></Note>
      <p className="clab-key">הערכים מאיור 6D של Hafner et al. (2019).</p>
    </>
  );
}
