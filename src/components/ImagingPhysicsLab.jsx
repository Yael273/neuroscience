import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Slider, Check, Stats, Plot, PixelMap, C, range, phantom } from "./labKit";
import { fft2 } from "../utils/fft";

/* Interactive MR-physics models for the brain-imaging lessons (registered in ImagingLab.jsx). */

/* ---------------------------------------------------------------- Larmor frequency and spin excess */

const NUCLEI = {
  H: { label: "מימן ¹H", g: 42.58 }, P: { label: "זרחן ³¹P", g: 17.24 },
  Na: { label: "נתרן ²³Na", g: 11.26 }, C: { label: "פחמן ¹³C", g: 10.71 }
};

export function Larmor() {
  const [b0, setB0] = useState(1.5);
  const [nuc, setNuc] = useState("H");
  const f = NUCLEI[nuc].g * b0;
  const excess = Math.round(6 * b0);
  const gap = 12 + b0 * 8;
  const dur = Math.max(.35, 60 / f);
  const N = 12;
  return (
    <>
      <div className="glab-controls">
        <Slider label="עוצמת השדה B0" min={0.5} max={7} step={0.5} value={b0} onChange={setB0} show={`${b0} T`} />
        <Seg label="גרעין" value={nuc} onChange={setNuc} options={Object.entries(NUCLEI).map(([value, x]) => ({ value, label: x.label }))} />
      </div>
      <div className="ilab-two">
        <figure className="ilab-fig">
          <svg viewBox="0 0 240 190" role="img" aria-label="פרוטון מסתובב סביב ציר השדה המגנטי">
            <line x1="120" y1="178" x2="120" y2="14" stroke={C.aqua} strokeWidth="4" /><path d="M112 22 L120 6 L128 22 Z" fill={C.aqua} />
            <text x="132" y="18" className="glab-mark">B0</text>
            <ellipse cx="120" cy="52" rx="54" ry="15" fill="none" stroke="#9fb3a9" strokeDasharray="4 4" />
            <circle cx="120" cy="120" r="24" fill="#ffe3a3" stroke="#c98a00" />
            <g key={dur}>
              <line x1="120" y1="120" x2="174" y2="52" stroke={C.red} strokeWidth="4">
                <animate attributeName="x2" values="174;158;120;82;66;82;120;158;174" dur={`${dur}s`} repeatCount="indefinite" />
                <animate attributeName="y2" values="52;63;67;63;52;41;37;41;52" dur={`${dur}s`} repeatCount="indefinite" />
              </line>
              <circle r="6" cx="174" cy="52" fill={C.red}>
                <animate attributeName="cx" values="174;158;120;82;66;82;120;158;174" dur={`${dur}s`} repeatCount="indefinite" />
                <animate attributeName="cy" values="52;63;67;63;52;41;37;41;52" dur={`${dur}s`} repeatCount="indefinite" />
              </circle>
            </g>
          </svg>
          <figcaption>פרצסיה סביב B0. ככל שהשדה חזק יותר, הסיבוב מהיר יותר (הקצב כאן מואט מאוד).</figcaption>
        </figure>
        <figure className="ilab-fig">
          <svg viewBox="0 0 240 190" role="img" aria-label="הפרש האנרגיה בין שני המצבים">
            {[[95 - gap, "אנרגיה גבוהה (אנטי־מקביל)", C.blue, N - 2], [95 + gap, "אנרגיה נמוכה (מקביל)", C.orange, N - 2 + Math.min(8, Math.round(excess / 6) + 1)]].map(([y, name, col, n], k) => (
              <g key={name}>
                <line x1="20" x2="204" y1={y} y2={y} stroke="#aebbb4" />
                {Array.from({ length: n }, (_, i) => <path key={i} transform={`translate(${27 + i * 9.6} ${y - 4}) ${k ? "" : "rotate(180 0 -6)"}`} d="M0 0 V-10 M-3 -7 L0 -12 L3 -7" stroke={col} strokeWidth="2" fill="none" />)}
                <text x="112" y={k ? y + 17 : y - 24} textAnchor="middle" className="glab-tick">{name}</text>
              </g>
            ))}
            <line x1="214" x2="214" y1={95 - gap} y2={95 + gap} stroke={C.ink} /><text x="219" y="99" className="glab-mark">ΔE</text>
          </svg>
          <figcaption>ב־B0 חזק יותר ΔE גדל, ויש יותר ספינים עודפים במצב המקביל (סכמטי).</figcaption>
        </figure>
      </div>
      <Stats items={[["תדר לרמור: γ × B0", `${f.toFixed(1)} MHz`], ...(nuc === "H" ? [["עודף פרוטונים מקבילים, מתוך כ־2 מיליון", String(excess)]] : [])]} />
      <Note><Rich text={nuc !== "H"
        ? "לכל גרעין γ משלו, ולכן תדר לרמור אחר באותו שדה. כך אפשר \"לפנות\" רק למימן: פולס RF בתדר של המימן לא יעורר גרעינים אחרים."
        : b0 <= 1.5 ? "גם ב־1.5 T ההפרש הוא רק כ־9 פרוטונים על כל 2 מיליון. אנחנו מקבלים אות בכל זאת, כי בכל ווקסל יש מספר עצום של פרוטונים."
          : "הכפלת השדה מכפילה את תדר לרמור, וגם את העודף. לכן סורק חזק נותן יותר אות גולמי (M0 גדול יותר)."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- flip angle */

export function Flip() {
  const [a, setA] = useState(90);
  const r = (a * Math.PI) / 180, mz = Math.cos(r), mxy = Math.sin(r);
  const O = [110, 130], S = 92;
  const tip = [O[0] + S * mxy, O[1] - S * mz];
  const text = a === 0 ? "לפני הפולס: כל המגנטיזציה לאורך ציר Z. אין רכיב רוחבי, ולכן **אין אות** שהסליל יכול לקלוט."
    : a === 90 ? "**פולס 90°**: מספר הספינים במצב המקביל והאנטי־מקביל שווה, ולכן הרכיב האורכי Mz הוא אפס. כל המגנטיזציה במישור XY, והאות מקסימלי."
      : a === 180 ? "**פולס 180°**: Mz התהפך (inversion). אין רכיב רוחבי, ולכן גם כאן אין אות."
        : a < 90 ? "זווית קטנה מ־90°: חלק מ־Mz נשאר, ולכן חוזרים מהר יותר לשיווי משקל. כבר יש אות, אבל לא מקסימלי."
          : "מעבר ל־90°: הרכיב הרוחבי שוב קטן, ו־Mz נעשה שלילי.";
  return (
    <>
      <div className="glab-controls">
        <Slider label="זווית ההטיה (flip angle)" min={0} max={180} step={5} value={a} onChange={setA} show={`${a}°`} />
        <div className="glab-actions">{[0, 30, 90, 180].map(v => <button key={v} type="button" onClick={() => setA(v)}>{v}°</button>)}</div>
      </div>
      <div className="ilab-two">
        <figure className="ilab-fig">
          <svg viewBox="0 0 240 240" role="img" aria-label={`וקטור המגנטיזציה בזווית ${a} מעלות`}>
            <line x1={O[0]} x2={O[0]} y1="232" y2="18" stroke="#9fb3a9" /><text x={O[0] + 7} y="22" className="glab-mark">Z (B0)</text>
            <line x1="14" x2="226" y1={O[1]} y2={O[1]} stroke="#9fb3a9" /><text x="208" y={O[1] - 8} className="glab-mark">XY</text>
            <path d={`M${O[0]},${O[1] - 30} A30,30 0 0 1 ${O[0] + 30 * mxy},${O[1] - 30 * mz}`} fill="none" stroke={C.ink} strokeDasharray="3 3" />
            <line x1={O[0]} x2={O[0]} y1={O[1]} y2={tip[1]} stroke={C.blue} strokeWidth="7" opacity=".75" />
            <line x1={O[0]} x2={tip[0]} y1={O[1]} y2={O[1]} stroke={C.orange} strokeWidth="7" opacity=".85" />
            <line x1={tip[0]} y1={tip[1]} x2={O[0]} y2={tip[1]} stroke="#c6d2cc" strokeDasharray="3 3" /><line x1={tip[0]} y1={tip[1]} x2={tip[0]} y2={O[1]} stroke="#c6d2cc" strokeDasharray="3 3" />
            <line x1={O[0]} y1={O[1]} x2={tip[0]} y2={tip[1]} stroke={C.ink} strokeWidth="3.5" /><circle cx={tip[0]} cy={tip[1]} r="6" fill={C.ink} />
          </svg>
        </figure>
        <div className="ilab-col">
          <Stats items={[["Mz, הרכיב האורכי (כחול)", `${Math.round(mz * 100)}%`], ["Mxy, הרכיב הרוחבי (כתום) = האות", `${Math.round(mxy * 100)}%`]]} />
          <Note><Rich text={text} /></Note>
        </div>
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- T1 and T2 relaxation */

// T1 in seconds, T2 in ms. Values follow the lecture tables (CSF T2 taken inside the 110-2000 range).
const TISSUES = [
  { key: "wm", name: "חומר לבן", t1: .6, t2: 80, pd: .7, color: C.blue },
  { key: "gm", name: "חומר אפור", t1: 1, t2: 100, pd: .8, color: C.orange },
  { key: "csf", name: "CSF", t1: 4, t2: 1000, pd: 1, color: C.aqua }
];
const SPREAD = [-1, -.72, -.45, -.2, .2, .45, .72, 1];

export function Relax({ start = "t1" }) {
  const [mode, setMode] = useState(start);
  const [t1t, setT1t] = useState(1);
  const [t2t, setT2t] = useState(100);
  const [tis, setTis] = useState("gm");
  const isT1 = mode === "t1";
  const t = isT1 ? t1t : t2t;
  const f = (x, v) => isT1 ? 100 * (1 - Math.exp(-v / x.t1)) : 100 * Math.exp(-v / x.t2);
  const cur = TISSUES.find(x => x.key === tis);
  const val = f(cur, t);
  const fan = Math.min(1, (t2t / cur.t2) * .75) * Math.PI * .95;
  return (
    <>
      <div className="glab-controls">
        <Seg label="תהליך" value={mode} onChange={setMode} options={[{ value: "t1", label: "T1: התאוששות אורכית" }, { value: "t2", label: "T2: דעיכה רוחבית" }]} />
        <Seg label="רקמה" value={tis} onChange={setTis} options={TISSUES.map(x => ({ value: x.key, label: x.name }))} />
        {isT1 ? <Slider label="זמן אחרי פולס 90°" min={0} max={6} step={0.1} value={t1t} onChange={setT1t} show={`${t1t.toFixed(1)} s`} />
          : <Slider label="זמן אחרי פולס 90°" min={0} max={400} step={5} value={t2t} onChange={setT2t} show={`${t2t} ms`} />}
      </div>
      <div className="ilab-side">
        <Plot key={mode} x={[0, isT1 ? 6 : 400]} y={[0, 105]} xTicks={isT1 ? [0, 1, 2, 3, 4, 5, 6] : [0, 100, 200, 300, 400]} yTicks={[0, 50, 100]}
          xLabel={isT1 ? "time (s)" : "time (ms)"} yLabel={isT1 ? "Mz (% of M0)" : "Mxy (% of M0)"} unit="%" xUnit={isT1 ? "s" : "ms"}
          desc={isT1 ? "עקומות התאוששות T1 של שלוש רקמות" : "עקומות דעיכת T2 של שלוש רקמות"}
          marks={[{ x: t }, { y: isT1 ? 63 : 37, label: isT1 ? "63%" : "37%" }]}
          series={TISSUES.map(x => ({ name: x.name, color: x.color, pts: range(0, isT1 ? 6 : 400, 120).map(v => [v, f(x, v)]) }))} />
        <figure className="ilab-fig">
          <svg viewBox="0 0 170 170" role="img" aria-label={isT1 ? "הווקטור האורכי גדל" : "הספינים יוצאים מפאזה"}>
            {isT1 ? <>
              <line x1="85" x2="85" y1="150" y2="20" stroke="#c6d2cc" strokeWidth="2" /><text x="93" y="22" className="glab-mark">Z</text>
              <line x1="85" x2="85" y1="150" y2={150 - 1.2 * val} stroke={cur.color} strokeWidth="8" /><circle cx="85" cy={150 - 1.2 * val} r="8" fill={cur.color} />
              <line x1="60" x2="110" y1="30" y2="30" stroke={C.ink} strokeDasharray="3 3" /><text x="114" y="34" className="glab-tick">M0</text>
            </> : <>
              <circle cx="85" cy="85" r="66" fill="#fff" stroke="#c6d2cc" />
              {SPREAD.map((s, i) => { const a = -Math.PI / 2 + s * fan; return <line key={i} x1="85" y1="85" x2={85 + 62 * Math.cos(a)} y2={85 + 62 * Math.sin(a)} stroke="#8a9a92" strokeWidth="2" />; })}
              <line x1="85" y1="85" x2="85" y2={85 - .62 * val} stroke={cur.color} strokeWidth="7" /><circle cx="85" cy={85 - .62 * val} r="6" fill={cur.color} />
            </>}
          </svg>
          <figcaption>{isT1 ? "הווקטור האורכי חוזר ל־M0" : "אפור: ספינים בודדים. צבעוני: הסכום שלהם, כלומר האות"}</figcaption>
        </figure>
      </div>
      <Stats items={[[`${cur.name}: ${isT1 ? "T1" : "T2"}`, isT1 ? `${cur.t1} s` : `${cur.t2} ms`], [isT1 ? "חזר מהמגנטיזציה האורכית" : "נשאר מהמגנטיזציה הרוחבית", `${val.toFixed(0)}%`]]} />
      <Note><Rich text={isT1
        ? "**T1** = הזמן שבו חזרו 63% מהמגנטיזציה האורכית. הספינים מוסרים אנרגיה לסביבה (spin–lattice). T1 קצר = חזרה מהירה, ולכן בתמונת T1 החומר הלבן בהיר וה־CSF כהה."
        : "**T2** = הזמן שבו נשארו 37% מהמגנטיזציה הרוחבית. הספינים משפיעים זה על זה ויוצאים מפאזה (spin–spin), והסכום שלהם מתאפס. T2 ארוך = האות נשמר, ולכן בתמונת T2 ה־CSF בהיר."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- TR / TE contrast on a head slice */

const PH = 128;
const PRESETS = [
  { label: "T1-weighted", tr: 500, te: 10 }, { label: "T2-weighted", tr: 5000, te: 100 }, { label: "Proton density", tr: 8000, te: 10 }
];

export function Contrast() {
  const [tr, setTr] = useState(500);
  const [te, setTe] = useState(10);
  const map = useMemo(() => phantom(PH), []);
  const sig = (x) => x.pd * (1 - Math.exp(-tr / (x.t1 * 1000))) * Math.exp(-te / x.t2);
  const [wm, gm, csf] = TISSUES.map(sig);
  const max = Math.max(wm, gm, csf);
  const data = useMemo(() => {
    const lut = [0, .45 * max, csf, gm, wm];
    return Float32Array.from(map, v => lut[v] / max * .96);
  }, [map, wm, gm, csf, max]);
  const shortTR = tr < 1500, longTE = te > 50, longTR = tr >= 3500;
  const kind = shortTR && !longTE ? ["**שקלול T1** (TR קצר, TE קצר): ה־CSF עוד לא התאושש, ולכן הוא כהה. החומר הלבן התאושש הכי מהר והוא הבהיר ביותר. טוב ל**אנטומיה**.", "good"]
    : longTR && longTE ? ["**שקלול T2** (TR ארוך, TE ארוך): כולם התאוששו, אבל האות של החומר הלבן והאפור כבר דעך. ה־CSF בהיר. טוב לאיתור **נוזל ופתולוגיה**.", "good"]
      : longTR && !longTE ? ["**צפיפות פרוטונים** (TR ארוך, TE קצר): גם הבדלי T1 וגם הבדלי T2 משפיעים מעט, ונשאר בעיקר ההבדל במספר הפרוטונים.", "good"]
        : shortTR && longTE ? ["**TR קצר עם TE ארוך**: מעט מגנטיזציה חזרה, ומה שחזר כבר דעך. האות חלש ושתי ההשפעות פועלות בכיוונים הפוכים, ולכן לא משתמשים בשילוב הזה.", "warn"]
          : ["מצב ביניים: גם T1 וגם T2 משפיעים על התמונה. הזיזי את הסרגלים לקצוות כדי לבודד השפעה אחת.", undefined];
  return (
    <>
      <div className="glab-controls">
        <Slider label="TR (הזמן בין פולסים)" min={200} max={8000} step={100} value={tr} onChange={setTr} show={`${tr} ms`} />
        <Slider label="TE (הזמן עד המדידה)" min={5} max={150} step={5} value={te} onChange={setTe} show={`${te} ms`} />
      </div>
      <div className="glab-actions">{PRESETS.map(p => <button key={p.label} type="button" onClick={() => { setTr(p.tr); setTe(p.te); }}>{p.label}</button>)}</div>
      <div className="ilab-side">
        <div className="ilab-col">
          {[["חומר לבן", wm, C.blue], ["חומר אפור", gm, C.orange], ["CSF", csf, C.aqua]].map(([n, v, c]) => (
            <div key={n} className="ilab-bar"><span><Rich text={n} /></span><i><b style={{ width: `${v * 100}%`, background: c }} /></i><em>{v.toFixed(2)}</em></div>
          ))}
          <p className="glab-cross">עוצמת האות: <bdi dir="ltr">S = PD · (1 − e<sup>−TR/T1</sup>) · e<sup>−TE/T2</sup></bdi></p>
        </div>
        <PixelMap n={PH} data={data} size={230} label="חתך מוח סכמטי (סימולציה)" />
      </div>
      <Note tone={kind[1]}><Rich text={kind[0]} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- slice selection */

const AXES = {
  z: { label: "Z: חתך אקסיאלי", ex: "אקסיאלי" }, y: { label: "Y: חתך קורונלי", ex: "קורונלי" }, x: { label: "X: חתך סגיטלי", ex: "סגיטלי" }
};
const SIDE_HEAD = "M100 25 C150 25 168 70 166 110 C164 138 178 150 170 160 C164 168 160 190 150 205 L70 225 C70 200 40 180 36 130 C32 70 50 25 100 25Z";
const FRONT_HEAD = "M100 25 C150 25 160 75 156 125 C152 175 130 215 100 218 C70 215 48 175 44 125 C40 75 50 25 100 25Z";

export function Slice() {
  const [g, setG] = useState(20);
  const [bw, setBw] = useState(3);
  const [off, setOff] = useState(0);
  const [ax, setAx] = useState("z");
  const k = 0.04258 * g; // kHz per mm
  const pos = off / k, th = bw / k;
  const out = Math.abs(pos) > 92;
  const lim = 100;
  return (
    <>
      <div className="glab-controls">
        <Seg label="הגרדיאנט שמופעל" value={ax} onChange={setAx} options={Object.entries(AXES).map(([value, x]) => ({ value, label: x.label }))} />
        <Slider label="חוזק הגרדיאנט" min={10} max={40} step={2} value={g} onChange={setG} show={`${g} mT/m`} />
        <Slider label="רוחב הפס של פולס ה־RF" min={1} max={8} step={.5} value={bw} onChange={setBw} show={`${bw} kHz`} />
        <Slider label="תדר מרכזי ביחס ללרמור" min={-40} max={40} step={2} value={off} onChange={setOff} show={`${off > 0 ? "+" : ""}${off} kHz`} />
      </div>
      <div className="ilab-side">
        <Plot x={[-lim, lim]} y={[-90, 90]} xTicks={[-100, -50, 0, 50, 100]} yTicks={[-80, -40, 0, 40, 80]} xLabel={`position along ${ax.toUpperCase()} (mm)`} yLabel="frequency offset (kHz)" unit=" kHz" xUnit="mm"
          desc="התדר עולה לאורך הגרדיאנט. רוחב הפס של הפולס קובע אילו מיקומים מעוררים"
          bands={out ? [] : [{ x0: pos - th / 2, x1: pos + th / 2, color: "#ffc9a6" }]}
          marks={[{ y: off, label: "RF", color: C.orange }]}
          series={[{ name: "תדר לרמור לפי מיקום", color: C.blue, pts: range(-lim, lim, 50).map(v => [v, v * k]) }]} />
        <figure className="ilab-fig">
          <svg viewBox="0 0 200 250" role="img" aria-label={`חתך ${AXES[ax].ex}`}>
            <path d={ax === "x" ? FRONT_HEAD : SIDE_HEAD} fill="#eef2f6" stroke="#9fb3a9" strokeWidth="2" />
            {!out && (ax === "z"
              ? <rect x="25" width="155" y={118 - pos * .95 - Math.max(1.2, th * .48)} height={Math.max(2.4, th * .95)} fill={C.orange} opacity=".75" />
              : <rect y="18" height="208" x={100 + pos * .66 - Math.max(1.2, th * .33)} width={Math.max(2.4, th * .66)} fill={C.orange} opacity=".75" />)}
          </svg>
          <figcaption>{ax === "x" ? "מבט מלפנים" : "מבט מהצד"}: החתך שעורר בכתום</figcaption>
        </figure>
      </div>
      <Stats items={[["עובי החתך", `${th.toFixed(1)} mm`], ["מיקום החתך מהמרכז", out ? "מחוץ לראש" : `${pos.toFixed(0)} mm`]]} />
      <Note tone={out ? "warn" : undefined}><Rich text={out ? "בתדר הזה אין רקמה שמתאימה לתדר לרמור, ולכן אף חתך לא מעורר. הקטיני את ההיסט או חזקי את הגרדיאנט."
        : "**מיקום** החתך נקבע לפי התדר המרכזי של הפולס. **עובי** החתך הוא רוחב הפס חלקי חוזק הגרדיאנט: גרדיאנט חזק או פס צר נותנים חתך דק."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- frequency and phase encoding */

export function FreqPhase() {
  const [ky, setKy] = useState(1);
  const [t, setT] = useState(1);
  const N = 5, R = 24;
  let sx = 0, sy = 0;
  const cells = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = 2 * Math.PI * ((i - 2) * t + (2 - j) * ky) / N;
    sx += Math.sin(a); sy += Math.cos(a);
    cells.push({ i, j, a });
  }
  const mag = Math.hypot(sx, sy) / (N * N);
  return (
    <>
      <div className="glab-controls">
        <Slider label="צעד גרדיאנט הפאזה (Y)" min={-2} max={2} value={ky} onChange={setKy} />
        <Slider label="זמן קריאה בגרדיאנט התדר (X)" min={-2} max={2} value={t} onChange={setT} />
      </div>
      <div className="glab-actions">
        <button type="button" onClick={() => { setKy(0); setT(0); }}>מיד אחרי פולס 90°</button>
        <button type="button" onClick={() => { setKy(1); setT(0); }}>רק גרדיאנט פאזה</button>
        <button type="button" onClick={() => { setKy(0); setT(1); }}>רק גרדיאנט תדר</button>
        <button type="button" onClick={() => { setKy(1); setT(1); }}>שניהם</button>
      </div>
      <div className="ilab-two">
        <figure className="ilab-fig">
          <svg viewBox="-34 -6 320 312" role="img" aria-label="שעונים שמראים את הפאזה של הספינים בכל ווקסל">
            {cells.map(({ i, j, a }) => {
              const x = 28 + i * 56, y = 28 + j * 52;
              return <g key={`${i}${j}`}><circle cx={x} cy={y} r={R} fill="#fff" stroke="#b9c7c0" /><line x1={x} y1={y} x2={x + R * .85 * Math.sin(a)} y2={y - R * .85 * Math.cos(a)} stroke={C.red} strokeWidth="3" strokeLinecap="round" /></g>;
            })}
            <text x="140" y="292" textAnchor="middle" className="glab-axis">X: frequency encoding →</text>
            <text x="-16" y="132" textAnchor="middle" transform="rotate(-90 -16 132)" className="glab-axis">Y: phase encoding →</text>
          </svg>
          <figcaption>כל שעון הוא ווקסל. המחוג מראה את הפאזה של הספינים בו.</figcaption>
        </figure>
        <div className="ilab-col">
          <Stats items={[["הנקודה ב־k-space", `kx = ${t}, ky = ${ky}`], ["האות הנמדד (סכום כל הווקסלים)", `${Math.round(mag * 100)}%`]]} />
          <Note><Rich text={ky === 0 && t === 0 ? "כל המחוגים מצביעים לאותו כיוון: אין עדיין מידע על מיקום, והאות הכולל מקסימלי. זה **מרכז ה־k-space**."
            : t === 0 ? "הגרדיאנט ב־Y פעל לזמן קצר ונכבה. כל השורות חזרו להסתובב באותה מהירות, אבל **הפרש הפאזה** ביניהן נשאר. כל שורה \"מסומנת\" בפאזה משלה."
              : ky === 0 ? "בזמן הקריאה פועל גרדיאנט ב־X: כל עמודה מסתובבת ב**תדר** אחר, ולכן הפער בין העמודות גדל ככל שהזמן עובר."
                : "עכשיו לכל ווקסל שילוב ייחודי של תדר (עמודה) ופאזה (שורה). כל זוג ערכים כזה הוא **נקודה אחת ב־k-space**."} /></Note>
          <p className="glab-cross">כאן כל הווקסלים זהים, ולכן הסכום מתאפס מחוץ למרכז. באובייקט אמיתי הסכום תלוי במבנה שלו, וזה מה שמאפשר לשחזר אותו.</p>
        </div>
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- 1-D Fourier */

const FREQS = [5, 10, 20];
const FCOL = { 5: C.blue, 10: C.orange, 20: C.aqua };

export function Fourier() {
  const [a, setA] = useState({ 5: 1, 10: .6, 20: 0 });
  const sum = range(0, 1, 400).map(t => [t, FREQS.reduce((s, f) => s + a[f] * Math.sin(2 * Math.PI * f * t), 0)]);
  const n = FREQS.filter(f => a[f] > 0).length;
  return (
    <>
      <div className="glab-controls">
        {FREQS.map(f => <Slider key={f} label={`אמפליטודה של ${f} Hz`} min={0} max={1} step={.1} value={a[f]} onChange={v => setA(p => ({ ...p, [f]: v }))} />)}
      </div>
      <Plot height={180} x={[0, 1]} y={[-3, 3]} xTicks={[0, .25, .5, .75, 1]} yTicks={[-2, 0, 2]} xLabel="time (s)" yLabel="signal" desc="האות המשולב לאורך הזמן" xUnit="s"
        series={[{ name: "האות המשולב", color: C.ink, pts: sum }]} />
      <Plot height={170} x={[0, 25]} y={[0, 1.1]} xTicks={[0, 5, 10, 15, 20, 25]} yTicks={[0, .5, 1]} xLabel="frequency (Hz)" yLabel="amplitude" desc="הספקטרום של האות" legend={false}
        series={FREQS.map(f => ({ name: `${f} Hz`, color: FCOL[f], pts: [[f - .12, 0], [f - .11, a[f]], [f + .11, a[f]], [f + .12, 0]] }))} />
      <Note><Rich text={n === 0 ? "כל האמפליטודות אפס: אין אות, והספקטרום ריק." : `למעלה האות במרחב **הזמן**, למטה אותו אות במרחב **התדר**. בגל המורכב יש ${n === 1 ? "רכיב אחד" : `${n} רכיבים`}, והספקטרום מראה בדיוק אילו תדרים יש בו ובאיזו עוצמה. זה מה שהתמרת פורייה עושה לאות ה־MR: מפרקת אותו לתדרים, וכל תדר הוא מיקום.`} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- k-space */

function useKspace() {
  return useMemo(() => {
    const n = PH, map = phantom(n), lut = [0, .95, .18, .55, .85];
    const re = new Float64Array(n * n), im = new Float64Array(n * n);
    // The checkerboard sign moves k = 0 to the centre of the array.
    for (let i = 0; i < n * n; i++) re[i] = lut[map[i]] * ((i + ((i / n) | 0)) % 2 ? -1 : 1);
    fft2(re, im, n);
    let max = 0;
    const mag = new Float32Array(n * n);
    for (let i = 0; i < n * n; i++) { mag[i] = Math.log1p(Math.hypot(re[i], im[i])); max = Math.max(max, mag[i]); }
    for (let i = 0; i < n * n; i++) mag[i] /= max;
    return { re, im, mag };
  }, []);
}

const KWHY = {
  all: "כל ה־k-space נדגם: התמונה מלאה. שימי לב שהאות החזק ביותר נמצא במרכז.",
  center: "**המרכז** מכיל תדרים מרחביים נמוכים: רואים קונטרסט וצורה כללית, אבל התמונה **מטושטשת**. ככל שהרדיוס קטן יותר, הטשטוש גדל.",
  edge: "**השוליים** מכילים תדרים מרחביים גבוהים: נשארים **קצוות ופרטים**, אבל הקונטרסט בין הרקמות נעלם.",
  point: "כל נקודה ב־k-space היא **גל (grating)** אחד שמכסה את כל התמונה. המרחק מהמרכז קובע כמה הפסים צפופים, והכיוון קובע את הזווית שלהם."
};

export function KSpace() {
  const [mode, setMode] = useState("all");
  const [rad, setRad] = useState(14);
  const [kx, setKx] = useState(6);
  const [ky, setKy] = useState(0);
  const { re, im, mag } = useKspace();
  const n = PH;
  const { img, keep } = useMemo(() => {
    const img = new Float32Array(n * n), keep = new Uint8Array(n * n);
    if (mode === "point") {
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) img[j * n + i] = .5 + .5 * Math.cos(2 * Math.PI * (kx * i - ky * j) / n);
      return { img, keep };
    }
    const r = new Float64Array(n * n), m = new Float64Array(n * n);
    for (let p = 0; p < n * n; p++) {
      const d = Math.hypot((p % n) - n / 2, ((p / n) | 0) - n / 2);
      if (mode === "all" || (mode === "center" ? d <= rad : d > rad)) { keep[p] = 1; r[p] = re[p]; m[p] = im[p]; }
    }
    fft2(r, m, n, true);
    let max = 0;
    for (let i = 0; i < n * n; i++) { img[i] = Math.hypot(r[i], m[i]); max = Math.max(max, img[i]); }
    for (let i = 0; i < n * n; i++) img[i] = Math.min(1, img[i] / max * (mode === "edge" ? 1.4 : 1));
    return { img, keep };
  }, [mode, rad, kx, ky, re, im, n]);
  const rgb = (i) => {
    const g = mag[i] * 235;
    if (mode === "point") {
      const x = (i % n) - n / 2, y = ((i / n) | 0) - n / 2;
      const hit = Math.max(Math.abs(x - kx), Math.abs(y + ky)) < 2 || Math.max(Math.abs(x + kx), Math.abs(y - ky)) < 2;
      return hit ? [255, 150, 60] : [g * .6, g * .6, g * .6];
    }
    return keep[i] ? [g, g, g] : [g * .22 + 20, g * .25 + 40, g * .35 + 90];
  };
  return (
    <>
      <div className="glab-controls">
        <Seg label="איזה חלק של k-space נשמר?" value={mode} onChange={setMode} options={[{ value: "all", label: "הכול" }, { value: "center", label: "רק המרכז" }, { value: "edge", label: "רק השוליים" }, { value: "point", label: "נקודה אחת" }]} />
        {(mode === "center" || mode === "edge") && <Slider label="רדיוס" min={2} max={50} value={rad} onChange={setRad} />}
        {mode === "point" && <><Slider label="kx" min={-20} max={20} value={kx} onChange={setKx} /><Slider label="ky" min={-20} max={20} value={ky} onChange={setKy} /></>}
      </div>
      <div className="ilab-pix">
        <PixelMap n={n} rgb={rgb} label={mode === "point" ? "k-space: הנקודה בכתום" : mode === "all" ? "k-space" : "k-space (כחול = נזרק)"} size={240} />
        <span className="ilab-arrow" aria-hidden="true"><small>2D IFT</small>←</span>
        <PixelMap n={n} data={img} label={mode === "point" ? "הגל שהנקודה תורמת" : "התמונה המשוחזרת (סימולציה)"} size={240} />
      </div>
      <Note><Rich text={KWHY[mode]} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- spin echo */

const OFFS = [-1, -.66, -.33, 0, .33, .66, 1];

export function SpinEcho() {
  const [on, setOn] = useState(true);
  const [t, setT] = useState(50);
  const TE = 100, half = TE / 2, T2 = 100, T2P = 22;
  const inhom = (v) => Math.exp(-Math.abs(on && v > half ? v - TE : v) / T2P);
  const sig = (v) => Math.exp(-v / T2) * inhom(v);
  const ph = (o, v) => o * .038 * (on && v > half ? v - TE : v);
  const step = !on ? "בלי פולס 180° הספינים ממשיכים להתפזר, והאות דועך בקצב **T2***. זה המצב ב־gradient echo."
    : t === 0 ? "מיד אחרי פולס 90° כל הספינים בפאזה: האות מקסימלי."
      : t < half ? "כל ספין מרגיש שדה מעט אחר. המהירים מקדימים, האיטיים מפגרים, והאות דועך בקצב T2*."
        : t === half ? "זה הרגע של **פולס 180°**. הוא הופך את הסדר: מי שהיה ראשון נמצא עכשיו אחרון. המהירויות לא משתנות."
          : t < TE ? "המהירים סוגרים את הפער, והספינים חוזרים להיות בפאזה. האות עולה."
            : t === TE ? "**האקו**: כולם נפגשים בזמן TE. האות חזר לעקומת T2 ולא ל־100%, כי את הדעיכה האקראית (spin–spin) אי אפשר להפוך."
              : "אחרי TE הספינים שוב מתפזרים.";
  return (
    <>
      <div className="glab-controls">
        <Slider label="זמן אחרי פולס 90°" min={0} max={150} step={5} value={t} onChange={setT} show={`${t} ms`} />
        <Check label="פולס 180° בזמן TE/2" checked={on} onChange={setOn} />
      </div>
      <div className="ilab-side">
        <Plot x={[0, 150]} y={[0, 105]} xTicks={[0, 50, 100, 150]} yTicks={[0, 50, 100]} xLabel="time (ms)" yLabel="Mxy (%)" unit="%" xUnit="ms" desc="אות הדעיכה והאקו"
          marks={[{ x: t }, ...(on ? [{ x: half, label: "180°", color: C.gray }, { x: TE, label: "TE", color: C.gray }] : [])]}
          series={[
            { name: "דעיכת T2", color: C.blue, dash: true, pts: range(0, 150, 100).map(v => [v, 100 * Math.exp(-v / T2)]) },
            { name: "האות שנמדד", color: C.orange, pts: range(0, 150, 150).map(v => [v, 100 * sig(v)]) }
          ]} />
        <figure className="ilab-fig">
          <svg viewBox="0 0 170 170" role="img" aria-label="הפאזה של שבעה ספינים">
            <circle cx="85" cy="85" r="68" fill="#fff" stroke="#c6d2cc" />
            {OFFS.map(o => {
              const a = ph(o, t) - Math.PI / 2, col = o > 0 ? C.red : o < 0 ? C.blue : C.gray;
              return <g key={o}><line x1="85" y1="85" x2={85 + 62 * Math.cos(a)} y2={85 + 62 * Math.sin(a)} stroke={col} strokeWidth="3" /><circle cx={85 + 62 * Math.cos(a)} cy={85 + 62 * Math.sin(a)} r="4" fill={col} /></g>;
            })}
          </svg>
          <figcaption>אדום: ספינים מהירים. כחול: ספינים איטיים.</figcaption>
        </figure>
      </div>
      <Note><Rich text={step} /></Note>
    </>
  );
}
