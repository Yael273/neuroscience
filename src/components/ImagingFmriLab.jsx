import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Slider, Check, Stats, Plot, PixelMap, C, range, rng, hrf, phantom } from "./labKit";
import { fft } from "../utils/fft";

/* Interactive models about recording methods, the BOLD response, experimental design and analysis
   (registered in ImagingLab.jsx). All data here are simulated. */

/* ---------------------------------------------------------------- which method, when */

const KIND = {
  direct: { name: "מדידה ישירה", color: C.blue }, indirect: { name: "מדידה עקיפה", color: C.orange }, change: { name: "שינוי הפעילות", color: C.aqua }
};
// t: log10 seconds, s: log10 mm. Rough ranges, read off the lecture's methods map.
const METHODS = [
  { id: "unit", name: "Single unit", kind: "direct", t: [-3, 3.6], s: [-2, -1.2], inv: true, what: "פוטנציאלי פעולה של נוירון בודד", pro: "הרזולוציה הטובה ביותר גם בזמן וגם במרחב", con: "פולשני, מעט נוירונים, וקורלציה בלבד" },
  { id: "lfp", name: "LFP", kind: "direct", t: [-3, 3.6], s: [-1, -.1], inv: true, what: "סכום ה־EPSP וה־IPSP של אוכלוסיית נוירונים סביב האלקטרודה", pro: "קלט ועיבוד מקומי; הקשור ביותר ל־BOLD", con: "פולשני" },
  { id: "ecog", name: "ECoG", kind: "direct", t: [-3, 3.6], s: [0, .95], inv: true, what: "פוטנציאלים שנרשמים על פני הקורטקס", pro: "נקי יותר מ־EEG, כי אין גולגולת בדרך", con: "פולשני: בדרך כלל רק בחולי אפילפסיה" },
  { id: "eeg", name: "EEG / MEG", kind: "direct", t: [-3, 3], s: [1.05, 2.1], inv: false, what: "פעילות סינפטית סינכרונית של נוירונים פירמידליים רבים", pro: "לא פולשני, דיוק של אלפיות שנייה", con: "לוקליזציה חלשה (inverse problem)" },
  { id: "fmri", name: "fMRI", kind: "indirect", t: [0, 3.8], s: [.15, 2.1], inv: false, what: "שינויי חמצון בדם שמתלווים לפעילות עצבית", pro: "כל המוח, לא פולשני, מילימטרים", con: "עקיף, ואיטי (שניות)" },
  { id: "pet", name: "PET", kind: "indirect", t: [1.8, 4.4], s: [.7, 2.1], inv: true, what: "פיזור של חומר רדיואקטיבי: גלוקוז, זרימת דם, קולטנים", pro: "מדידה ישירה של מטבוליזם ונוירוטרנסמיטורים", con: "קרינה, ורזולוציה זמנית של דקות" },
  { id: "tms", name: "TMS", kind: "change", t: [-3, 0], s: [.9, 1.6], inv: false, what: "שיבוש או עירור קצר של אזור קורטיקלי", pro: "סיבתיות בנבדקים בריאים, ותזמון מדויק", con: "רק אזורים שטחיים, וטווח השפעה לא ברור" },
  { id: "lesion", name: "Lesions", kind: "change", t: [4.4, 6.2], s: [.2, 2.1], inv: false, what: "מה נפגע כשאזור ניזוק", pro: "מלמד אם האזור הכרחי לתפקוד", con: "נזק לא ממוקד, שונות גדולה, והמוח מתארגן מחדש" }
];
const NEEDS = {
  all: { label: "כל השיטות", ok: () => true },
  time: { label: "תזמון באלפיות שנייה", ok: m => m.t[0] <= -3 },
  whole: { label: "מיקום במוח שלם ובריא", ok: m => m.id === "fmri" },
  cause: { label: "סיבתיות: האם האזור הכרחי?", ok: m => m.kind === "change" },
  cell: { label: "קידוד של נוירון בודד", ok: m => m.id === "unit" },
  safe: { label: "לא פולשני", ok: m => !m.inv }
};

export function MethodsMap() {
  const [need, setNeed] = useState("all");
  const [pick, setPick] = useState("fmri");
  const W = 640, H = 330, L = 104, R = 14, T = 12, B = 44;
  const X = v => L + ((v + 3.3) / 9.8) * (W - L - R), Y = v => H - B - ((v + 2.3) / 4.6) * (H - T - B);
  const m = METHODS.find(x => x.id === pick);
  const choose = (v) => { setNeed(v); const first = METHODS.find(NEEDS[v].ok); if (first && !NEEDS[v].ok(m)) setPick(first.id); };
  return (
    <>
      <Seg label="מה השאלה דורשת?" value={need} onChange={choose} options={Object.entries(NEEDS).map(([value, x]) => ({ value, label: x.label }))} />
      <figure className="glab-plot" dir="ltr">
        <ul className="glab-keys" dir="rtl">{Object.values(KIND).map(k => <li key={k.name}><i style={{ background: k.color, height: 10, width: 14, borderRadius: 3 }} />{k.name}</li>)}</ul>
        <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="מפת השיטות לפי רזולוציה בזמן ובמרחב">
          {[[-2, "neuron"], [0, "column (1 mm)"], [1, "gyrus"], [2, "brain"]].map(([v, n]) => <g key={n}><line x1={L} x2={W - R} y1={Y(v)} y2={Y(v)} stroke="#e6ece9" /><text x={L - 6} y={Y(v) + 4} textAnchor="end" className="glab-tick">{n}</text></g>)}
          {[[-3, "ms"], [0, "second"], [1.78, "minute"], [3.56, "hour"], [4.94, "day"], [6.2, "weeks"]].map(([v, n]) => <g key={n}><line y1={T} y2={H - B} x1={X(v)} x2={X(v)} stroke="#e6ece9" /><text x={X(v)} y={H - B + 17} textAnchor="middle" className="glab-tick">{n}</text></g>)}
          <text x={(L + W - R) / 2} y={H - 6} textAnchor="middle" className="glab-axis">temporal resolution and duration →</text>
          {METHODS.map(x => {
            const on = NEEDS[need].ok(x), sel = x.id === pick;
            const x0 = X(x.t[0]), x1 = X(x.t[1]), y0 = Y(x.s[1]), y1 = Y(x.s[0]);
            return (
              <g key={x.id} role="button" tabIndex={0} aria-pressed={sel} aria-label={x.name} className="ilab-method" opacity={on ? 1 : .18}
                onClick={() => setPick(x.id)} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setPick(x.id); } }}>
                <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} rx="6" fill={KIND[x.kind].color} fillOpacity={sel ? .34 : .14} stroke={KIND[x.kind].color} strokeWidth={sel ? 3 : 1.5} />
                <text x={x.id === "eeg" || x.id === "ecog" ? x0 + 8 : x.id === "pet" ? x1 - 8 : (x0 + x1) / 2} y={x.id === "fmri" ? y1 - 12 : x.id === "eeg" || x.id === "pet" ? y0 + 16 : (y0 + y1) / 2 + 4} textAnchor={x.id === "eeg" || x.id === "ecog" ? "start" : x.id === "pet" ? "end" : "middle"} className="glab-mark">{x.name}</text>
              </g>
            );
          })}
        </svg>
      </figure>
      <dl className="ilab-facts">
        <div><dt>{m.name}</dt><dd>{KIND[m.kind].name}{m.inv ? ", פולשני" : ", לא פולשני"}</dd></div>
        <div><dt>מה נמדד או משתנה</dt><dd><Rich text={m.what} /></dd></div>
        <div><dt>יתרון</dt><dd><Rich text={m.pro} /></dd></div>
        <div><dt>חיסרון</dt><dd><Rich text={m.con} /></dd></div>
      </dl>
      <Note>המפה סכמטית. לחצי על שיטה כדי לראות מה היא מודדת. אין שיטה אחת שעונה על הכול: השאלה קובעת את השיטה.</Note>
    </>
  );
}

/* ---------------------------------------------------------------- averaging trials */

const AVG = {
  erp: {
    x: [-100, 700], ticks: [-100, 0, 100, 200, 300, 400, 500, 600, 700], xLabel: "time from stimulus (ms)", yLabel: "µV", unit: " µV", xUnit: "ms", y: [-40, 40], yt: [-40, -20, 0, 20, 40], noise: 14, smooth: 3, y2: [-10, 10], yt2: [-10, -5, 0, 5, 10],
    f: t => 3 * Math.exp(-((t - 100) ** 2) / 900) - 5 * Math.exp(-((t - 170) ** 2) / 1600) + 6 * Math.exp(-((t - 340) ** 2) / 9000), name: "התגובה האמיתית (ERP)", one: "חזרה בודדת (EEG)"
  },
  bold: {
    x: [0, 20], ticks: [0, 5, 10, 15, 20], xLabel: "time from stimulus (s)", yLabel: "% signal change", unit: "%", xUnit: "s", y: [-5, 5], yt: [-4, -2, 0, 2, 4], noise: 1.6, smooth: 1, y2: [-1.5, 2], yt2: [-1, 0, 1, 2],
    f: t => hrf(t), name: "התגובה האמיתית", one: "חזרה בודדת"
  }
};

export function SignalSum({ variant = "erp" }) {
  const v = AVG[variant];
  const [n, setN] = useState(1);
  const trials = useMemo(() => {
    const r = rng(11), xs = range(v.x[0], v.x[1], 160);
    return Array.from({ length: 200 }, () => {
      const w = xs.map(() => r.n());
      const k = v.smooth;
      return xs.map((t, i) => { let s = 0, c = 0; for (let j = Math.max(0, i - k); j <= Math.min(xs.length - 1, i + k); j++) { s += w[j]; c++; } return [t, v.f(t) + (s / Math.sqrt(c)) * v.noise]; });
    });
  }, [v]);
  const avg = trials[0].map(([t], i) => { let s = 0; for (let j = 0; j < n; j++) s += trials[j][i][1]; return [t, s / n]; });
  const truth = trials[0].map(([t]) => [t, v.f(t)]);
  const big = n < 8;
  return (
    <>
      <div className="glab-controls">
        <Slider label="מספר החזרות שמוצעו" min={1} max={200} value={n} onChange={setN} />
        <div className="glab-actions">{[1, 4, 25, 100, 200].map(k => <button key={k} type="button" onClick={() => setN(k)}>{k}</button>)}</div>
      </div>
      <Plot x={v.x} y={big ? v.y : v.y2} xTicks={v.ticks} yTicks={big ? v.yt : v.yt2} xLabel={v.xLabel} yLabel={v.yLabel} unit={v.unit} xUnit={v.xUnit} desc="ממוצע החזרות מול התגובה האמיתית"
        marks={variant === "erp" ? [{ x: 0, label: "stimulus", color: C.gray }] : []}
        series={[{ name: n === 1 ? v.one : `ממוצע של ${n} חזרות`, color: C.blue, pts: avg }, { name: v.name, color: C.orange, dash: true, pts: truth }]} />
      <Stats items={[["גודל הרעש ביחס לחזרה אחת: 1/√N", `${(100 / Math.sqrt(n)).toFixed(0)}%`], ["שיפור ב־SNR: ‏√N", `×${Math.sqrt(n).toFixed(1)}`]]} />
      <Note><Rich text={n < 8 ? "בחזרה בודדת אי אפשר לראות את התגובה: הרעש גדול ממנה. שימי לב לסקאלה של הציר האנכי." : n < 60 ? "הרעש אקראי ביחס לגירוי, ולכן הוא מתקזז במיצוע. התגובה קבועה בזמן, ולכן היא נשארת. **הסקאלה של הציר האנכי התכווצה.**" : "כעת התגובה ברורה. כדי להקטין את הרעש פי 2 צריך **פי 4** חזרות, ולכן התועלת מכל חזרה נוספת הולכת וקטנה."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- BOLD contrast and TE */

export function Bold() {
  const [te, setTe] = useState(45);
  const A = 42, B = 50; // T2* control / task, exaggerated
  const s = (t, v) => 100 * Math.exp(-v / t);
  const d = s(B, te) - s(A, te);
  const dMax = Math.max(...range(0, 150, 150).map(v => s(B, v) - s(A, v)));
  return (
    <>
      <Slider label="TE: מתי מודדים את האות" min={5} max={150} step={5} value={te} onChange={setTe} show={`${te} ms`} />
      <Plot x={[0, 150]} y={[0, 105]} height={210} xTicks={[0, 50, 100, 150]} yTicks={[0, 50, 100]} xLabel="time after excitation (ms)" yLabel="signal (%)" unit="%" xUnit="ms" desc="דעיכת T2 כוכב במנוחה ובמטלה"
        marks={[{ x: te, label: "TE" }]}
        series={[{ name: "מטלה (פחות deoxyHb, דעיכה איטית)", color: C.orange, pts: range(0, 150, 100).map(v => [v, s(B, v)]) }, { name: "מנוחה (יותר deoxyHb, דעיכה מהירה)", color: C.blue, pts: range(0, 150, 100).map(v => [v, s(A, v)]) }]} />
      <Plot x={[0, 150]} y={[0, 8]} height={160} xTicks={[0, 50, 100, 150]} yTicks={[0, 4, 8]} xLabel="TE (ms)" yLabel="task − rest" desc="הפרש האות בין מטלה למנוחה לפי TE" xUnit="ms" unit="%"
        marks={[{ x: te }]} series={[{ name: "הפרש האות", color: C.ink, pts: range(0, 150, 100).map(v => [v, s(B, v) - s(A, v)]) }]} />
      <Stats items={[["הפרש האות (BOLD contrast)", `${d.toFixed(1)}%`], ["ביחס למקסימום האפשרי", `${Math.round(100 * d / dMax)}%`]]} />
      <Note tone={d / dMax > .9 ? "good" : undefined}><Rich text={te < 25 ? "ב־TE קצר מאוד שני המצבים עוד לא הספיקו להיפרד: יש הרבה אות, אבל כמעט **אין הבדל** בין מטלה למנוחה." : d / dMax > .9 ? "זה האזור האופטימלי: **TE קרוב לערך T2*** של הרקמה נותן את ההפרש הגדול ביותר." : "ב־TE ארוך מאוד שני האותות כבר דעכו, וההפרש ביניהם קטן שוב."} /> (הפער בין העקומות מוגזם כאן. במציאות הוא כ־1.5% ב־1.5 T.)</Note>
    </>
  );
}

/* ---------------------------------------------------------------- the phases of the haemodynamic response */

const hrfDip = t => 2 * hrf(t) - .3 * Math.exp(-((t - 1.4) ** 2) / .7);
const PHASES = [
  { id: "dip", label: "Initial dip", x: [0, 2.2], text: "**Initial dip** (1–2 שניות): הנוירונים צורכים חמצן לפני שזרימת הדם עלתה, ו־deoxyHb עולה לרגע. כנראה ממוקד יותר במרחב, אבל קטן, ולא כל המעבדות מצליחות למצוא אותו." },
  { id: "rise", label: "עלייה ושיא", x: [2.2, 8], text: "**עלייה ושיא** (4–6 שניות): זרימת הדם עולה **יותר ממה שנצרך** (overshoot). עודף הדם המחומצן שוטף את ה־deoxyHb, השדה נעשה אחיד יותר, והאות עולה. בדרך כלל 0.5–3%." },
  { id: "fall", label: "חזרה לבסיס", x: [8, 11.2], text: "**חזרה לבסיס**: זרימת הדם יורדת אחרי שהפעילות העצבית נגמרה." },
  { id: "under", label: "Undershoot", x: [11.2, 25], text: "**Post-stimulus undershoot**: האות יורד מתחת לקו הבסיס. זרימת הדם כבר חזרה לרמתה, אבל נפח הדם הוורידי עדיין מוגדל, ולכן יש יותר deoxyHb." }
];

export function HrfPhases() {
  const [p, setP] = useState("rise");
  const ph = PHASES.find(x => x.id === p);
  return (
    <>
      <Seg label="שלב בתגובה" value={p} onChange={setP} options={PHASES.map(x => ({ value: x.id, label: x.label }))} />
      <Plot x={[0, 25]} y={[-.8, 2.4]} height={240} xTicks={[0, 5, 10, 15, 20, 25]} yTicks={[0, 1, 2]} xLabel="time from a brief stimulus (s)" yLabel="% signal change" unit="%" xUnit="s" desc="התגובה ההמודינמית לגירוי קצר"
        bands={[{ x0: ph.x[0], x1: ph.x[1], color: "#ffe6d6" }, { x0: 0, x1: .4, color: "#c8d6ce" }]}
        series={[{ name: "BOLD", color: C.blue, pts: range(0, 25, 200).map(t => [t, hrfDip(t)]) }]} />
      <Note><Rich text={ph.text} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- linear summation of responses */

export function HrfSum() {
  const [n, setN] = useState(3);
  const [isi, setIsi] = useState(2);
  const [real, setReal] = useState(false);
  const gain = (i) => real && i ? Math.min(1, .55 + isi * .075) : 1; // later responses are smaller at short ISI
  const ts = range(0, 40, 200);
  const one = (i) => ts.map(t => [t, gain(i) * hrf(t - i * isi)]);
  const each = Array.from({ length: n }, (_, i) => one(i));
  const sum = ts.map((t, j) => [t, each.reduce((s, e) => s + e[j][1], 0)]);
  const peaks = sum.filter((p, j) => j && j < sum.length - 1 && p[1] > sum[j - 1][1] && p[1] >= sum[j + 1][1] && p[1] > .3).length;
  return (
    <>
      <div className="glab-controls">
        <Slider label="מספר הגירויים" min={1} max={8} value={n} onChange={setN} />
        <Slider label="המרווח ביניהם (ISI)" min={1} max={16} value={isi} onChange={setIsi} show={`${isi} s`} />
        <Check label="הוסיפי סטייה מלינאריות (תגובות חוזרות קטנות יותר)" checked={real} onChange={setReal} />
      </div>
      <Plot x={[0, 40]} y={[-.6, 5]} height={230} xTicks={[0, 10, 20, 30, 40]} yTicks={[0, 1, 2, 3, 4, 5]} xLabel="time (s)" yLabel="BOLD (a.u.)" xUnit="s" desc="סכום התגובות לגירויים עוקבים"
        bands={Array.from({ length: n }, (_, i) => ({ x0: i * isi, x1: i * isi + .35, color: "#9db3a7" }))}
        series={[{ name: "הסכום: האות שנמדד", color: C.blue, pts: sum }, ...each.map((pts, i) => ({ name: i ? "" : "התגובה לכל גירוי לבד", color: C.orange, pts, thin: true }))]} />
      <Stats items={[["גובה השיא ביחס לגירוי אחד", `×${Math.max(...sum.map(p => p[1])).toFixed(1)}`], ["מספר השיאים שנראים", String(peaks)]]} />
      <Note><Rich text={n === 1 ? "גירוי קצר אחד נותן תגובה של כ־10 שניות ויותר. הוסיפי גירויים."
        : real ? "בפועל, במרווחים קצרים התגובה לגירוי השני והשלישי **קטנה** מהתגובה לראשון (Dale & Buckner 1997). לכן הסכום נמוך מהתחזית הלינארית, במיוחד ב־ISI קצר."
          : peaks === 1 ? "**סופרפוזיציה**: התגובות נערמות לתגובה אחת רחבה וגבוהה. זה מה שקורה ב־block design: הרבה אות, אבל אי אפשר להפריד בין הגירויים הבודדים."
            : "המרווח גדול מספיק כדי לראות תגובה נפרדת לכל גירוי. זה הרעיון ב־slow event-related design."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- voxel size trade-offs */

export function Voxel() {
  const [fov, setFov] = useState(240);
  const [mx, setMx] = useState(64);
  const [th, setTh] = useState(4);
  const inpl = fov / mx;
  const vol = inpl * inpl * th;
  const perSec = 16 * (64 / mx) ** 2;
  const slices = Math.ceil(110 / th);
  const time = slices / perSec;
  const snr = vol / (3.75 * 3.75 * 4);
  const img = useMemo(() => {
    const full = phantom(256), lut = [0, .95, .2, .55, .85], k = Math.max(1, Math.round(inpl / (240 / 256)));
    const n = Math.ceil(256 / k), out = new Float32Array(n * n);
    const r = rng(5), noise = Math.min(.5, .035 / Math.max(.06, snr));
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      let s = 0, c = 0;
      for (let y = j * k; y < Math.min(256, (j + 1) * k); y++) for (let x = i * k; x < Math.min(256, (i + 1) * k); x++) { s += lut[full[y * 256 + x]]; c++; }
      out[j * n + i] = s / c + noise * r.n();
    }
    return { n, out };
  }, [inpl, snr]);
  const f1 = v => Number.isInteger(v) ? String(v) : v.toFixed(2);
  return (
    <>
      <div className="glab-controls">
        <Slider label="FOV (גודל החלון)" min={192} max={256} step={8} value={fov} onChange={setFov} show={`${fov} mm`} />
        <Seg label="מטריצה" value={mx} onChange={setMx} options={[64, 128, 256].map(v => ({ value: v, label: `${v}×${v}` }))} />
        <Slider label="עובי חתך" min={1} max={8} value={th} onChange={setTh} show={`${th} mm`} />
      </div>
      <div className="ilab-side">
        <div className="ilab-col">
          <Stats items={[
            ["רזולוציה במישור: FOV / matrix", `${f1(inpl)} mm`],
            ["נפח הווקסל", `${vol.toFixed(1)} mm³`],
            ["חתכים לכיסוי הצרברום (110 mm)", String(slices)],
            ["זמן לסריקה אחת של כל המוח", time < 60 ? `${time.toFixed(1)} s` : `${(time / 60).toFixed(1)} min`, time > 4 ? "warn" : undefined],
            ["אות לווקסל ביחס ל־3.75×3.75×4", `${snr >= 1 ? snr.toFixed(1) : snr.toFixed(2)}×`, snr < .3 ? "warn" : undefined]
          ]} />
        </div>
        <PixelMap n={img.n} data={img.out} size={220} label="איך החתך נראה (סימולציה)" />
      </div>
      <Note tone={time > 4 || snr < .3 || inpl > 5 || th > 5 ? "warn" : "good"}><Rich text={time > 4 ? "רזולוציה גבוהה, אבל סריקה אחת של כל המוח נמשכת יותר מהתגובה ההמודינמית שרוצים למדוד. אפשר לסרוק רק חלק מהמוח, או להתפשר על הרזולוציה."
        : th > 5 || inpl > 5 ? "ווקסל גדול נותן הרבה אות ומהר, אבל הוא מערבב רקמות שונות: **partial volume effect**."
          : "פשרה סבירה ל־fMRI של כל המוח: כמה מילימטרים, וסריקה תוך כ־2 שניות."} /></Note>
      <p className="glab-cross">קצב הסריקה מבוסס על הדוגמאות מהשקופית: 16 חתכים בשנייה ב־4 מ״מ, וחתך אחד בשנייה ב־1 מ״מ.</p>
    </>
  );
}

/* ---------------------------------------------------------------- experimental design */

const T_TOT = 240;
function solve(A, b) { // Gauss–Jordan, returns A^-1 b for every column of b
  const n = A.length, M = A.map((r, i) => [...r, ...b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    [M[c], M[p]] = [M[p], M[c]];
    const d = M[c][c] || 1e-12;
    for (let k = c; k < M[c].length; k++) M[c][k] /= d;
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c]; if (f) for (let k = c; k < M[r].length; k++) M[r][k] -= f * M[c][k]; }
  }
  return M.map(r => r.slice(n));
}
function onsets(type, len) {
  const out = [];
  if (type === "block") for (let t = len; t < T_TOT; t += 2 * len) for (let k = 0; k < len && t + k < T_TOT; k += 2) out.push(t + k);
  if (type === "slow") for (let t = 6; t < T_TOT - 10; t += 15) out.push(t);
  if (type === "rapid") for (let t = 4; t < T_TOT - 10; t += 4) out.push(t);
  if (type === "jitter") { const r = rng(4); for (let t = 4; t < T_TOT - 10; t += 2 + Math.min(8, Math.round(-2.2 * Math.log(1 - r.u())))) out.push(t); }
  return out;
}
function designStats(on) {
  const s = Array(T_TOT).fill(0); on.forEach(t => { s[t] = 1; });
  const pred = s.map((_, t) => on.reduce((a, o) => a + (t > o ? hrf(t - o) : 0), 0));
  const mean = pred.reduce((a, b) => a + b, 0) / T_TOT;
  const det = Math.sqrt(pred.reduce((a, b) => a + (b - mean) ** 2, 0) / T_TOT);
  const K = 14, cols = Array.from({ length: K }, (_, k) => { const c = s.map((_, t) => (t >= k ? s[t - k] : 0)), m = c.reduce((a, b) => a + b, 0) / T_TOT; return c.map(v => v - m); });
  const XtX = cols.map((a, i) => cols.map((b, j) => a.reduce((x, v, t) => x + v * b[t], 0) + (i === j ? .02 : 0)));
  const inv = solve(XtX, XtX.map((_, i) => XtX.map((_, j) => (i === j ? 1 : 0))));
  const est = 1 / Math.sqrt(inv.reduce((a, r, i) => a + r[i], 0));
  return { pred, det, est };
}
const DESIGNS = {
  block: { label: "Block", text: "**Block design**: הגירויים מאותו תנאי מקובצים, והתגובות נערמות לאות גדול. הכי טוב ל**איתור** (detection) של אזור פעיל. חסרונות: הנבדק צופה מה יבוא, ואי אפשר לשחזר את צורת התגובה לגירוי בודד." },
  slow: { label: "Slow event-related", text: "**Slow event-related**: מחכים שהתגובה תחזור לבסיס לפני הגירוי הבא. רואים את התגובה לכל גירוי, אבל יש מעט חזרות, והנבדק משתעמם." },
  rapid: { label: "Rapid, מרווח קבוע", text: "**Rapid במרווח קבוע**: התגובות חופפות תמיד באותו אופן, ולכן האות כמעט שטוח ו**אי אפשר להפריד** ביניהן. זה התכנון הגרוע ביותר." },
  jitter: { label: "Rapid + jitter", text: "**Rapid עם jitter**: אותו קצב, אבל במרווחים משתנים. החפיפה שונה בכל פעם, ולכן אפשר להפריד את התגובות מתמטית (deconvolution). הכי טוב ל**הערכה** (estimation) של צורת התגובה." }
};

export function Design() {
  const [type, setType] = useState("block");
  const [len, setLen] = useState(16);
  const ref = useMemo(() => {
    const all = Object.keys(DESIGNS).map(k => designStats(onsets(k, 16)));
    return { det: Math.max(...all.map(x => x.det)), est: Math.max(...all.map(x => x.est)) };
  }, []);
  const on = useMemo(() => onsets(type, len), [type, len]);
  const st = useMemo(() => designStats(on), [on]);
  const pct = (v, m) => Math.min(100, Math.round(100 * v / m));
  return (
    <>
      <div className="glab-controls">
        <Seg label="סוג התכנון" value={type} onChange={setType} options={Object.entries(DESIGNS).map(([value, x]) => ({ value, label: x.label }))} />
        {type === "block" && <Slider label="אורך הבלוק" min={4} max={60} step={2} value={len} onChange={setLen} show={`${len} s`} />}
      </div>
      <Plot x={[0, T_TOT]} y={[-1, Math.max(3, Math.ceil(Math.max(...st.pred)) + .5)]} xTicks={[0, 60, 120, 180, 240]} yTicks={[0, 2, 4]} xLabel="time (s)" yLabel="predicted BOLD" xUnit="s" desc="האות החזוי לפי התכנון"
        bands={on.map(t => ({ x0: t, x1: t + .9, color: "#b9c9c0" }))}
        series={[{ name: "האות החזוי", color: C.blue, pts: st.pred.map((v, t) => [t, v]) }]} />
      {[["Detection: כוח לאתר אזור פעיל", pct(st.det, ref.det), C.blue], ["Estimation: יכולת לשחזר את צורת התגובה", pct(st.est, ref.est), C.orange]].map(([k, v, c]) => (
        <div key={k} className="ilab-bar ilab-bar--wide"><span><Rich text={k} /></span><i><b style={{ width: `${v}%`, background: c }} /></i><em>{v}%</em></div>
      ))}
      <Note><Rich text={DESIGNS[type].text} /></Note>
      {type === "block" && len !== 16 && <Note tone={len < 10 || len > 40 ? "warn" : undefined}>{len < 10 ? "בלוקים קצרים מדי: התגובה לא מספיקה לרדת בין הבלוקים, והשונות של האות קטנה." : len > 40 ? "בלוקים ארוכים מאוד מגיעים לרוויה, והתדר שלהם נמוך כל כך שהוא מתערבב עם ה־drift של הסורק." : "אורך הבלוק קרוב למשך התגובה ההמודינמית, ולכן מתקבל הפרש גדול בין הפעלה למנוחה."}</Note>}
      <p className="glab-cross">קווים אפורים: גירויים. האחוזים הם ביחס לתכנון הטוב ביותר מבין הארבעה, לפי סימולציה של מודל לינארי.</p>
    </>
  );
}

/* ---------------------------------------------------------------- head motion */

const MN = 64;
function moved(src, tx, ty, deg) {
  const out = new Float32Array(MN * MN), a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), m = (MN - 1) / 2;
  for (let j = 0; j < MN; j++) for (let i = 0; i < MN; i++) {
    const x = i - m - tx, y = j - m - ty;
    const u = c * x + s * y + m, v = -s * x + c * y + m, i0 = Math.floor(u), j0 = Math.floor(v), fx = u - i0, fy = v - j0;
    const g = (p, q) => (p < 0 || q < 0 || p >= MN || q >= MN ? 0 : src[q * MN + p]);
    out[j * MN + i] = (g(i0, j0) * (1 - fx) + g(i0 + 1, j0) * fx) * (1 - fy) + (g(i0, j0 + 1) * (1 - fx) + g(i0 + 1, j0 + 1) * fx) * fy;
  }
  return out;
}

export function Motion() {
  const [p, setP] = useState({ tx: 4, ty: 0, r: 0 });
  const [fix, setFix] = useState(false);
  const ref = useMemo(() => { const lut = [0, .12, .95, .72, .5]; return moved(Float32Array.from(phantom(MN), v => lut[v]), 0, 0, 0); }, []);
  const cur = useMemo(() => {
    const m = moved(ref, p.tx / 3.5, p.ty / 3.5, p.r);
    if (!fix) return m;
    const a = (p.r * Math.PI) / 180, x = p.tx / 3.5, y = p.ty / 3.5; // inverse rigid transform
    return moved(m, -(Math.cos(a) * x + Math.sin(a) * y), -(-Math.sin(a) * x + Math.cos(a) * y), -p.r);
  }, [ref, p, fix]);
  const diff = Float32Array.from(cur, (v, i) => .5 + (v - ref[i]) * .9);
  const big = cur.reduce((n, v, i) => n + (Math.abs(v - ref[i]) > .1 ? 1 : 0), 0);
  const inside = ref.reduce((n, v) => n + (v > .05 ? 1 : 0), 0);
  const set = k => v => setP(o => ({ ...o, [k]: v }));
  return (
    <>
      <div className="glab-controls">
        <Slider label="הזזה ימינה–שמאלה" min={-10} max={10} step={.5} value={p.tx} onChange={set("tx")} show={`${p.tx} mm`} />
        <Slider label="הזזה קדימה–אחורה" min={-10} max={10} step={.5} value={p.ty} onChange={set("ty")} show={`${p.ty} mm`} />
        <Slider label="סיבוב (yaw)" min={-10} max={10} step={.5} value={p.r} onChange={set("r")} show={`${p.r}°`} />
        <Check label="הפעילי תיקון תנועה (rigid-body)" checked={fix} onChange={setFix} />
      </div>
      <div className="ilab-pix">
        <PixelMap n={MN} data={ref} label="הנפח הראשון (reference)" size={180} />
        <PixelMap n={MN} data={cur} label={fix ? "הנפח הנוכחי, אחרי תיקון" : "הנפח הנוכחי"} size={180} />
        <PixelMap n={MN} data={diff} label="ההפרש (אפור = אין שינוי)" size={180} />
      </div>
      <Stats items={[["ווקסלים שהשתנו ביותר מ־10%", `${Math.round(100 * big / inside)}%`, big / inside > .1 ? "warn" : "good"]]} />
      <Note><Rich text={fix ? "התיקון מוצא את 6 הפרמטרים (3 הזזות, 3 סיבובים) ומיישר את הנפח לנפח הייחוס. מה שנשאר הוא טשטוש קל בגלל ה**אינטרפולציה**. התיקון לא מחזיר אות שאבד באמצע סריקה."
        : "כל ההבדלים האלה הם **תנועה בלבד**, בלי שום פעילות עצבית. הם גדולים במיוחד ב**קצוות**, שם ווקסל אחד עבר מרקמה לרקמה. אם התנועה מתואמת עם המטלה, היא תיראה כמו הפעלה."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- slice timing */

export function SliceTiming() {
  const [tr, setTr] = useState(2);
  const [sl, setSl] = useState(10);
  const [inter, setInter] = useState(false);
  const [fix, setFix] = useState(false);
  const N = 10;
  const order = inter ? (sl % 2 ? (sl - 1) / 2 : 5 + (sl - 2) / 2) : sl - 1;
  const delay = (order / N) * tr;
  const times = range(0, Math.floor(24 / tr) * tr, Math.floor(24 / tr));
  const raw = times.map(t => [t, hrf(t + delay)]);
  const w = delay / tr;
  const corr = raw.map(([t, v], i) => [t, i ? w * raw[i - 1][1] + (1 - w) * v : v * (1 - w)]);
  return (
    <>
      <div className="glab-controls">
        <Slider label="מספר החתך (מתוך 10)" min={1} max={N} value={sl} onChange={setSl} />
        <Slider label="TR" min={1} max={3} step={.5} value={tr} onChange={setTr} show={`${tr} s`} />
        <Seg label="סדר הסריקה" value={inter} onChange={setInter} options={[{ value: false, label: "רציף (1, 2, 3…)" }, { value: true, label: "interleaved (1, 3, 5… 2, 4…)" }]} />
        <Check label="הפעילי slice timing correction" checked={fix} onChange={setFix} />
      </div>
      <Plot x={[0, 24]} y={[-.4, 1.15]} xTicks={[0, 4, 8, 12, 16, 20, 24]} yTicks={[0, .5, 1]} xLabel="assumed time: start of each TR (s)" yLabel="BOLD" xUnit="s" desc="התגובה האמיתית מול הדגימות של החתך"
        series={[{ name: "התגובה האמיתית", color: C.blue, pts: range(0, 24, 160).map(t => [t, hrf(t)]) }, { name: fix ? "הדגימות אחרי תיקון" : "הדגימות, כאילו נלקחו בתחילת ה־TR", color: C.orange, dots: true, r: 5, pts: fix ? corr : raw }]} />
      <Stats items={[["החתך נדגם בפועל אחרי", `${delay.toFixed(1)} s`, delay > .9 && !fix ? "warn" : undefined]]} />
      <Note><Rich text={delay === 0 ? "החתך הראשון נדגם בדיוק בתחילת ה־TR, ולכן אין הסטה. הזיזי לחתך מאוחר יותר."
        : fix ? "הערך בתחילת ה־TR מוערך ב**אינטרפולציה** בין הדגימה הקודמת לנוכחית: x = (1−δ)·x(t−1) + δ·x(t). δ אומר כמה תחילת ה־TR קרובה לדגימה הנוכחית. האינטרפולציה מתקרבת לעקומה האמיתית, אבל מחליקה מעט את השיא, במיוחד ב־TR ארוך."
          : `החתך הזה נדגם ${delay.toFixed(1)} שניות אחרי תחילת ה־TR, אבל בניתוח מתייחסים לכל הנפח כאילו נדגם ברגע אחד. לכן התגובה נראית **מוקדמת** מדי, והמודל לא יתאים לה.`} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- temporal filtering */

const FN = 256, FTASK = 6; // 256 samples at TR = 1 s; task at 6 cycles per run
const fHz = b => b / FN;

export function Filter() {
  const [hp, setHp] = useState(0);
  const [lp, setLp] = useState(0.5);
  const base = useMemo(() => {
    const r = rng(21), half = FN / FTASK / 2, y = new Float64Array(FN), task = new Float64Array(FN);
    for (let t = 0; t < FN; t++) {
      for (let k = 0; k < 22; k++) if (Math.floor((t - k + FN) / half) % 2 === 1) task[t] += hrf(k);
      task[t] *= .28;
      y[t] = task[t] + 1.5 * Math.cos((Math.PI * 2 * t) / FN * .9) + .55 * Math.sin(2 * Math.PI * .25 * t + .6) + .4 * r.n();
    }
    const m = y.reduce((a, b) => a + b, 0) / FN, mt = task.reduce((a, b) => a + b, 0) / FN;
    return { y: y.map(v => v - m), task: task.map(v => v - mt) };
  }, []);
  const { out, amp } = useMemo(() => {
    const re = Float64Array.from(base.y), im = new Float64Array(FN);
    fft(re, im);
    const amp = Array.from({ length: FN / 2 }, (_, b) => [fHz(b), 2 * Math.hypot(re[b], im[b]) / FN]);
    for (let b = 0; b < FN; b++) { const f = fHz(Math.min(b, FN - b)); if (f < hp || f > lp) { re[b] = 0; im[b] = 0; } }
    fft(re, im, true);
    return { out: Array.from(re), amp };
  }, [base, hp, lp]);
  const corr = (() => { let a = 0, b = 0, c = 0; out.forEach((v, i) => { a += v * base.task[i]; b += v * v; c += base.task[i] ** 2; }); return b > 1e-9 ? a / Math.sqrt(b * c) : 0; })();
  const lost = hp > fHz(FTASK) || lp < fHz(FTASK);
  return (
    <>
      <div className="glab-controls">
        <Slider label="High-pass: להסיר תדרים מתחת ל־" min={0} max={.05} step={.002} value={hp} onChange={setHp} show={`${hp.toFixed(3)} Hz`} />
        <Slider label="Low-pass: להסיר תדרים מעל" min={.015} max={.5} step={.005} value={lp} onChange={setLp} show={`${lp.toFixed(3)} Hz`} />
      </div>
      <div className="glab-actions">
        <button type="button" onClick={() => { setHp(0); setLp(.5); }}>בלי סינון</button>
        <button type="button" onClick={() => { setHp(.012); setLp(.5); }}>רק high-pass</button>
        <button type="button" onClick={() => { setHp(.012); setLp(.15); }}>שניהם</button>
        <button type="button" onClick={() => { setHp(.04); setLp(.5); }}>סינון מוגזם</button>
      </div>
      <Plot x={[0, FN]} y={[-4, 4]} height={200} xTicks={[0, 64, 128, 192, 256]} yTicks={[-4, -2, 0, 2, 4]} xLabel="time (s)" yLabel="signal" xUnit="s" desc="סדרת הזמן לפני ואחרי סינון"
        series={[{ name: "לפני הסינון", color: "#a9b8b0", thin: true, pts: Array.from(base.y, (v, t) => [t, v]) }, { name: "אחרי הסינון", color: C.blue, pts: out.map((v, t) => [t, v]) }]} />
      <Plot x={[0, .5]} y={[0, 1.8]} height={180} xTicks={[0, .1, .2, .3, .4, .5]} yTicks={[0, 1]} xLabel="frequency (Hz)" yLabel="amplitude" xUnit="Hz" desc="ספקטרום התדרים" legend={false}
        bands={[...(hp > 0 ? [{ x0: 0, x1: hp, color: "#f1dcd2" }] : []), ...(lp < .5 ? [{ x0: lp, x1: .5, color: "#f1dcd2" }] : [])]}
        marks={[{ x: fHz(FTASK), label: "task", color: C.orange }, { x: .25, label: "respiration", color: C.gray }]}
        series={[{ name: "עוצמה", color: C.blue, pts: amp }]} />
      <Stats items={[["המתאם בין האות למטלה", corr.toFixed(2), lost ? "warn" : corr > .8 ? "good" : undefined]]} />
      <Note tone={lost ? "warn" : undefined}><Rich text={lost ? "**הסינון מחק את תדר המטלה עצמו.** נשאר אות \"נקי\", אבל בלי ההשפעה שרצינו למדוד. תמיד בודקים מהו תדר המטלה לפני שבוחרים חיתוך."
        : hp >= .006 && lp < .25 ? "ה־drift האיטי והנשימה הוסרו, ותדר המטלה נשמר. הגלים של המטלה ברורים."
          : hp >= .006 ? "ה־high-pass הסיר את ה־drift האיטי. המטלה חוזרת כ־6 פעמים בריצה (כ־0.023 Hz), מעל סף החיתוך, ולכן נשמרה."
            : "באות הגולמי יש drift איטי (משמאל בספקטרום), המטלה, נשימה סביב 0.25 Hz ורעש. נסי להסיר כל אחד מהם בלי לפגוע במטלה."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- spatial smoothing */

const SN = 64, VX = 2;
function gauss2(src, fwhm) {
  if (!fwhm) return Float32Array.from(src);
  const s = fwhm / 2.355 / VX, k = Math.ceil(3 * s), w = range(-k, k, 2 * k).map(x => Math.exp(-(x * x) / (2 * s * s))), tot = w.reduce((a, b) => a + b, 0);
  let cur = Float32Array.from(src);
  for (let pass = 0; pass < 2; pass++) {
    const out = new Float32Array(SN * SN);
    for (let j = 0; j < SN; j++) for (let i = 0; i < SN; i++) {
      let v = 0;
      for (let q = -k; q <= k; q++) { const x = pass ? i : (i + q + SN * 4) % SN, y = pass ? (j + q + SN * 4) % SN : j; v += w[q + k] * cur[y * SN + x]; }
      out[j * SN + i] = v / tot;
    }
    cur = out;
  }
  return cur;
}

export function Smooth() {
  const [fwhm, setF] = useState(0);
  const src = useMemo(() => {
    const r = rng(9), sig = new Float32Array(SN * SN), noise = new Float32Array(SN * SN);
    const g = (x, y, cx, cy, s, a) => a * Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * s * s));
    for (let j = 0; j < SN; j++) for (let i = 0; i < SN; i++) {
      sig[j * SN + i] = g(i, j, 20, 22, 3.2, 1.5) + g(i, j, 42, 44, 1, 6) + g(i, j, 47, 44, 1, 6);
      noise[j * SN + i] = r.n();
    }
    return { sig, noise };
  }, []);
  const { z, clean, sd } = useMemo(() => {
    const a = gauss2(src.sig, fwhm), b = gauss2(src.noise, fwhm);
    const sd = Math.sqrt(b.reduce((s, v) => s + v * v, 0) / b.length);
    return { z: a.map((v, i) => (v + b[i]) / sd), clean: a, sd };
  }, [src, fwhm]);
  const at = (x, y) => y * SN + x;
  const zBig = clean[at(20, 22)] / sd, zSm = clean[at(42, 44)] / sd;
  const sep = clean[at(44, 44)] < .85 * clean[at(42, 44)];
  const TH = 3.1;
  const rgb = i => { const v = z[i]; if (v > TH) { const k = Math.min(1, (v - TH) / 5); return [235, 90 + 150 * k, 40]; } const g = 70 + 24 * Math.max(-3, Math.min(3, v)); return [g, g, g + 8]; };
  return (
    <>
      <div className="glab-controls">
        <Slider label="רוחב ההחלקה (FWHM)" min={0} max={16} value={fwhm} onChange={setF} show={`${fwhm} mm`} />
      </div>
      <div className="ilab-side">
        <div className="ilab-col">
          <Stats items={[
            ["אזור גדול וחלש: אות ביחס לרעש", zBig.toFixed(1), zBig > TH ? "good" : "warn"],
            ["שני מוקדים קטנים: אות ביחס לרעש", zSm.toFixed(1), zSm > TH ? "good" : "warn"],
            ["שני המוקדים נראים נפרדים?", sep ? "כן" : "לא, התמזגו", sep ? "good" : "warn"]
          ]} />
          <Note><Rich text={fwhm === 0 ? "בלי החלקה: האזור הגדול והחלש (למעלה) כמעט נעלם ברעש, והנקודות הצבעוניות הבודדות הן חיוביות שגויות." : fwhm < 5 ? "החלקה קלה: הרעש יורד, האזור הגדול מתחיל לבלוט, והמוקדים הקטנים עדיין נפרדים." : fwhm < 11 ? "כשרוחב הפילטר דומה לגודל האזור, ה־SNR שלו מקסימלי. אבל המוקדים הקטנים שלמטה כבר **התמזגו** לאחד." : "החלקה חזקה מדי: האזורים נמרחים על שטח גדול מגודלם האמיתי, ומאבדים את הרזולוציה המרחבית."} /></Note>
        </div>
        <PixelMap n={SN} rgb={rgb} size={250} label="מפה סטטיסטית, z > 3.1 בצבע (סימולציה)" />
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- general linear model */

const GT = 120;
export function Glm() {
  const [b1, setB1] = useState(0);
  const [b2, setB2] = useState(0);
  const d = useMemo(() => {
    const r = rng(33), box = (t, on) => on.some(s => t >= s && t < s + 12);
    const conv = on => Array.from({ length: GT }, (_, t) => { let s = 0; for (let k = 0; k < 24; k++) if (t - k >= 0 && box(t - k, on)) s += hrf(k); return s / 4.2; });
    const f = conv([6, 54]), h = conv([30, 78]);
    const y = f.map((v, t) => 2.1 * v + .8 * h[t] + .35 * r.n());
    const X = [f, h, f.map(() => 1)];
    const A = X.map(a => X.map(b => a.reduce((s, v, i) => s + v * b[i], 0)));
    const fit = solve(A, X.map(a => [a.reduce((s, v, i) => s + v * y[i], 0)])).map(v => v[0]);
    return { f, h, y, fit, m: y.reduce((a, b) => a + b, 0) / GT };
  }, []);
  const model = d.f.map((v, t) => b1 * v + b2 * d.h[t] + d.fit[2]);
  const sse = d.y.reduce((s, v, t) => s + (v - model[t]) ** 2, 0), sst = d.y.reduce((s, v) => s + (v - d.m) ** 2, 0);
  const best = d.y.reduce((s, v, t) => s + (v - d.fit[0] * d.f[t] - d.fit[1] * d.h[t] - d.fit[2]) ** 2, 0);
  const close = sse < best * 1.06;
  const blocks = [[6, "faces", "#dfeafb"], [30, "houses", "#fde7da"], [54, "faces", "#dfeafb"], [78, "houses", "#fde7da"]].map(([x, label, color]) => ({ x0: x, x1: x + 12, label, color }));
  return (
    <>
      <div className="glab-controls">
        <Slider label="β1 (פרצופים)" min={0} max={3} step={.1} value={b1} onChange={setB1} show={b1.toFixed(1)} />
        <Slider label="β2 (בתים)" min={0} max={3} step={.1} value={b2} onChange={setB2} show={b2.toFixed(1)} />
        <div className="glab-actions">
          <button type="button" onClick={() => { setB1(Math.round(d.fit[0] * 10) / 10); setB2(Math.round(d.fit[1] * 10) / 10); }}>התאימי אוטומטית</button>
          <button type="button" onClick={() => { setB1(0); setB2(0); }}>איפוס</button>
        </div>
      </div>
      <Plot x={[0, GT]} y={[-1.5, 3.8]} height={230} xTicks={[0, 30, 60, 90, 120]} yTicks={[0, 1, 2, 3]} xLabel="time (s)" yLabel="BOLD (%)" xUnit="s" unit="%" desc="האות של הווקסל מול המודל" bands={blocks}
        series={[{ name: "הנתונים: y", color: "#8a9a92", thin: true, pts: d.y.map((v, t) => [t, v]) }, { name: "המודל: β1·x1 + β2·x2 + קבוע", color: C.red, pts: model.map((v, t) => [t, v]) }]} />
      <Plot x={[0, GT]} y={[-3, 3]} height={130} xTicks={[0, 30, 60, 90, 120]} yTicks={[-2, 0, 2]} xLabel="time (s)" yLabel="residual" xUnit="s" desc="השארית: מה שהמודל לא מסביר"
        series={[{ name: "השארית (residual)", color: C.ink, pts: d.y.map((v, t) => [t, v - model[t]]) }]} />
      <Stats items={[["סכום ריבועי השאריות", sse.toFixed(0), close ? "good" : undefined], ["שונות מוסברת", `${Math.max(0, Math.round(100 * (1 - sse / sst)))}%`, close ? "good" : undefined], ["ניגוד: β1 − β2", (b1 - b2).toFixed(1)]]} />
      <Note tone={close ? "good" : undefined}><Rich text={close ? "זו ההתאמה הטובה ביותר: השארית נראית כמו **רעש אקראי**, בלי דפוס שקשור לגירויים. עכשיו אפשר לשאול אם β1 גדול מ־β2 באופן מובהק: זה ה־contrast, והוא מחולק בגודל השארית."
        : "הזיזי את הסרגלים עד שהקו האדום עוקב אחרי הנתונים. אם בשארית עדיין רואים גבעות בזמן הגירויים, ה־β עוד לא נכון. ה־GLM עושה בדיוק את זה, בכל ווקסל בנפרד."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- two means and their noise */

export function TTest() {
  const [diff, setDiff] = useState(1);
  const [sd, setSd] = useState(1);
  const n = 30;
  const z = useMemo(() => {
    const r = rng(17), a = Array.from({ length: 2 * n }, () => r.n());
    for (const s of [0, n]) { const p = a.slice(s, s + n), m = p.reduce((x, y) => x + y, 0) / n, v = Math.sqrt(p.reduce((x, y) => x + (y - m) ** 2, 0) / (n - 1)); for (let i = s; i < s + n; i++) a[i] = (a[i] - m) / v; }
    return a;
  }, []);
  const t = diff / (sd * Math.sqrt(2 / n));
  const pts = z.map((v, i) => [i * 2, 4 + v * sd + (i >= n ? diff : 0)]);
  return (
    <>
      <div className="glab-controls">
        <Slider label="ההפרש בין מטלה לבסיס" min={0} max={3} step={.1} value={diff} onChange={setDiff} show={diff.toFixed(1)} />
        <Slider label="השונות בתוך כל תנאי (SD)" min={.2} max={2.5} step={.1} value={sd} onChange={setSd} show={sd.toFixed(1)} />
      </div>
      <Plot x={[0, 118]} y={[-2, 12]} xTicks={[0, 30, 60, 90]} yTicks={[0, 4, 8, 12]} xLabel="time (s)" yLabel="signal" xUnit="s" desc="אות בזמן בסיס ובזמן מטלה"
        series={[{ name: "בסיס", color: C.blue, pts: pts.slice(0, n) }, { name: "מטלה", color: C.orange, pts: pts.slice(n) }, { name: "ממוצע התנאי", color: C.ink, dash: true, pts: [[0, 4], [58, 4]] }, { name: "", color: C.ink, dash: true, pts: [[60, 4 + diff], [118, 4 + diff]] }]} />
      <Stats items={[["t = ההפרש חלקי השגיאה", t.toFixed(1), t > 3.5 ? "good" : "warn"]]} />
      <Note><Rich text={t > 3.5 ? "ה־t גבוה. שימי לב שאפשר להגיע לכאן גם עם **הפרש קטן**, אם הרעש קטן." : "ה־t נמוך. גם **הפרש גדול** לא יהיה מובהק כשהשונות בתוך התנאים גדולה. נסי להקטין רק את ה־SD."} /> (סימולציה: 30 דגימות בכל תנאי.)</Note>
    </>
  );
}

/* ---------------------------------------------------------------- multiple comparisons */

const VN = 100;
const erfc = x => { const z = Math.abs(x), t = 1 / (1 + z / 2); const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (.37409196 + t * (.09678418 + t * (-.18628806 + t * (.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-.82215223 + t * .17087277))))))))); return x >= 0 ? r : 2 - r; };
const CORR = {
  p05: { label: "p < .05", text: "בלי תיקון: בערך 5% מכל הווקסלים הריקים יוצאים \"פעילים\" **במקרה**. במוח של 20,000 ווקסלים אלה 1,000 חיוביים שגויים." },
  p001: { label: "p < .001", text: "סף מחמיר יותר, עדיין בלי תיקון: נשארו מעט חיוביים שגויים (כ־20 מתוך 20,000), אבל כבר מפספסים חלק מהאזור האמיתי." },
  bonf: { label: "Bonferroni", text: "**Bonferroni**: מחלקים את α במספר הבדיקות (כאן ‎.05/10,000). כמעט אין חיוביים שגויים, אבל הסף כל כך מחמיר ש**מפספסים** הרבה פעילות אמיתית (Type II). התיקון מניח שהווקסלים בלתי תלויים, וזה לא נכון." },
  fdr: { label: "FDR (q = .05)", text: "**FDR**: מגבילים את **שיעור** החיוביים השגויים מתוך הווקסלים שהוכרזו פעילים. הסף נקבע לפי הנתונים: יותר רגיש מ־Bonferroni, במחיר של מעט שגיאות." },
  clus: { label: "Cluster", text: "**Cluster**: דורשים גם סף לווקסל וגם קבוצה של ווקסלים סמוכים. רעש מופיע בנקודות מבודדות, ופעילות אמיתית באשכולות. החיסרון: אזור אמיתי קטן מאוד ייעלם." }
};

export function MultComp() {
  const [m, setM] = useState("p05");
  const { p, real, nReal } = useMemo(() => {
    const r = rng(2), p = new Float64Array(VN * VN), real = new Uint8Array(VN * VN);
    let nReal = 0;
    for (let i = 0; i < VN * VN; i++) {
      const x = i % VN, y = (i / VN) | 0, on = Math.hypot(x - 64, (y - 40) * 1.3) < 9;
      real[i] = on ? 1 : 0; nReal += real[i];
      p[i] = .5 * erfc((r.n() + (on ? 3.6 : 0)) / Math.SQRT2);
    }
    return { p, real, nReal };
  }, []);
  const hit = useMemo(() => {
    const n = p.length, out = new Uint8Array(n);
    let th = { p05: .05, p001: .001, bonf: .05 / n, clus: .005 }[m];
    if (m === "fdr") { const s = Float64Array.from(p).sort(); th = 0; for (let i = n - 1; i >= 0; i--) if (s[i] <= (.05 * (i + 1)) / n) { th = s[i]; break; } }
    for (let i = 0; i < n; i++) out[i] = p[i] <= th ? 1 : 0;
    if (m === "clus") {
      const seen = new Uint8Array(n);
      for (let i = 0; i < n; i++) if (out[i] && !seen[i]) {
        const q = [i], comp = [i]; seen[i] = 1;
        while (q.length) { const c = q.pop(), x = c % VN; for (const d of [x > 0 ? c - 1 : -1, x < VN - 1 ? c + 1 : -1, c - VN, c + VN]) if (d >= 0 && d < n && out[d] && !seen[d]) { seen[d] = 1; q.push(d); comp.push(d); } }
        if (comp.length < 6) comp.forEach(c => { out[c] = 2; });
      }
      for (let i = 0; i < n; i++) if (out[i] === 2) out[i] = 0;
    }
    return out;
  }, [p, m]);
  let tp = 0, fp = 0;
  hit.forEach((v, i) => { if (v) { if (real[i]) tp++; else fp++; } });
  const rgb = i => hit[i] ? (real[i] ? [0, 184, 148] : [236, 70, 71]) : real[i] ? [120, 140, 190] : [44, 52, 64];
  return (
    <>
      <Seg label="שיטת הסף" value={m} onChange={setM} options={Object.entries(CORR).map(([value, x]) => ({ value, label: x.label }))} />
      <div className="ilab-side">
        <div className="ilab-col">
          <Stats items={[
            ["פעילים באמת ואותרו (ירוק)", `${tp} מתוך ${nReal}`, tp / nReal > .6 ? "good" : undefined],
            ["חיוביים שגויים, Type I (אדום)", String(fp), fp > 20 ? "warn" : "good"],
            ["פוספסו, Type II (כחול)", String(nReal - tp), (nReal - tp) / nReal > .5 ? "warn" : undefined],
            ["שיעור השגויים מתוך כל הפעילים", `${tp + fp ? Math.round(100 * fp / (tp + fp)) : 0}%`]
          ]} />
        </div>
        <PixelMap n={VN} rgb={rgb} size={250} label="10,000 ווקסלים, ורק אזור עגול אחד פעיל באמת (סימולציה)" />
      </div>
      <Note><Rich text={CORR[m].text} /></Note>
    </>
  );
}
