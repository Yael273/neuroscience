import React, { useState, useMemo } from "react";
import { Rich, Seg, Note, Slider, Stats, C } from "./labKit";

/* Interactive models for genetics lecture 8 and tutorial 8: three-point mapping,
   interference, and the 50 m.u. ceiling.
   Registered in GeneticsLab.jsx. Every number here is an exact calculation on the
   real class counts from the slides, not a simulation. */

const P_COLOR = "#0b8a6a";          // parental
const S_COLOR = C.blue;             // single crossover
const D_COLOR = C.orange;           // double crossover

/* ====================================================================== engine

   A data set is three loci, each with two allele symbols, plus eight classes.
   Each class is a 3-character code over "0"/"1": 0 = the first symbol of that
   locus, 1 = the second.  Everything else below is derived.                    */

function label(loci, code) {
  return [0, 1, 2].map(i => loci[i][+code[i]]).join(" ");
}

function hamming(a, b) {
  let d = 0;
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) d++;
  return d;
}

function analyse(ds) {
  const rows = [...ds.classes];
  const total = rows.reduce((s, r) => s + r.n, 0);
  const sorted = [...rows].sort((a, b) => b.n - a.n);
  const par = [sorted[0], sorted[1]];                       // two biggest = parental
  const dco = [sorted[6], sorted[7]];                       // two smallest = double
  // The middle gene: a double-crossover class differs from its nearest parental
  // at exactly one locus, and that locus is the middle one.
  let mid = 0;
  for (const d of dco) for (const p of par) if (hamming(d.code, p.code) === 1) {
    mid = [0, 1, 2].findIndex(i => d.code[i] !== p.code[i]);
  }
  const outer = [0, 1, 2].filter(i => i !== mid);
  const order = [outer[0], mid, outer[1]];

  // A class is recombinant for a pair of loci when its combination at those two
  // loci matches neither parental chromosome.
  const rf = (i, j) => {
    const pk = par.map(p => p.code[i] + p.code[j]);
    const n = rows.filter(r => !pk.includes(r.code[i] + r.code[j])).reduce((s, r) => s + r.n, 0);
    return { n, pct: (n / total) * 100 };
  };
  const dA = rf(order[0], order[1]);
  const dB = rf(order[1], order[2]);
  const dOut = rf(order[0], order[2]);
  const nDco = dco[0].n + dco[1].n;
  const corrected = dOut.pct + (2 * nDco / total) * 100;
  const expected = (dA.pct / 100) * (dB.pct / 100) * total;
  const coc = expected ? (nDco / expected) : 0;

  // Type of every class, for colouring the table.
  const type = r => {
    if (par.includes(r)) return "p";
    if (dco.includes(r)) return "d";
    return hamming(r.code, par[0].code) === 1 || hamming(r.code, par[1].code) === 1 ? "s1" : "s2";
  };
  // Which interval does a single crossover sit in? One that differs from a
  // parental only at an outer locus crossed in the near interval.
  const interval = r => {
    for (const p of par) if (hamming(r.code, p.code) === 1) {
      const i = [0, 1, 2].findIndex(k => r.code[k] !== p.code[k]);
      return i === order[0] ? "A" : i === order[2] ? "B" : "A";
    }
    // differs at two loci from both parentals: the crossover is in the interval
    // between the two loci that changed together
    for (const p of par) {
      const diff = [0, 1, 2].filter(k => r.code[k] !== p.code[k]);
      if (diff.length === 2) return diff.includes(order[0]) && diff.includes(order[1]) ? "A" : "B";
    }
    return "A";
  };

  return { rows, total, par, dco, mid, order, dA, dB, dOut, nDco, corrected, expected, coc, type, interval };
}

/* ------------------------------------------------------- a drawn three-gene map */

function MapBar({ loci, order, dA, dB, dTotal }) {
  const W = 300, left = 26, right = 274, span = right - left;
  const sum = dA + dB || 1;
  const xMid = left + (dA / sum) * span;
  const nm = i => loci[i][0];
  const T = ({ x, y, children, ...p }) => <text x={x} y={y} textAnchor="middle" fontSize="10.5" fill="#44554d" {...p}>{children}</text>;
  return (
    <svg viewBox={`0 0 ${W} 92`} className="gmap-svg" role="img"
      aria-label={`מפה גנטית: ${nm(order[0])} — ${nm(order[1])} — ${nm(order[2])}`}>
      <line x1={left} y1="44" x2={right} y2="44" stroke="#2f4a40" strokeWidth="2" />
      {[left, xMid, right].map((x, k) => (
        <g key={k}>
          <circle cx={x} cy="44" r="4.5" fill="#fff" stroke="#2f4a40" strokeWidth="2" />
          <T x={x} y="32" fontSize="12" fontWeight="700" fill="#163c2b" fontStyle="italic">{nm(order[k])}</T>
        </g>
      ))}
      <line x1={left} y1="58" x2={xMid} y2="58" stroke={S_COLOR} strokeWidth="2" />
      <line x1={xMid} y1="58" x2={right} y2="58" stroke={S_COLOR} strokeWidth="2" />
      <T x={(left + xMid) / 2} y="71" fill={S_COLOR}>{dA.toFixed(1)}</T>
      <T x={(xMid + right) / 2} y="71" fill={S_COLOR}>{dB.toFixed(1)}</T>
      <line x1={left} y1="80" x2={right} y2="80" stroke={D_COLOR} strokeWidth="2" />
      <T x={(left + right) / 2} y="91" fill={D_COLOR}>{dTotal.toFixed(1)} m.u.</T>
    </svg>
  );
}

/* ----------------------------------------------- the three-point cross itself */

const TOMATO = {
  key: "tomato", name: "עגבנייה",
  lead: "שלושה גנים על כרומוזום 2 של העגבנייה. הצאצאים הם מהכלאת מבחן, לכן הפנוטיפ שלהם מראה ישירות איזו גמטה הגיעה מההורה ההטרוזיגוטי.",
  loci: [["G", "g"], ["E", "e"], ["R", "r"]],
  classes: [
    { code: "000", n: 73 }, { code: "001", n: 348 }, { code: "010", n: 2 }, { code: "011", n: 96 },
    { code: "100", n: 110 }, { code: "101", n: 2 }, { code: "110", n: 306 }, { code: "111", n: 63 }
  ]
};

const FLY_ABC = {
  key: "fly", name: "דרוזופילה a b c",
  lead: "שלושה גנים רצסיביים על כרומוזום X. סופרים רק את הזכרים: לזכר יש X אחד בלבד, לכן הפנוטיפ שלו הוא בדיוק הגמטה שהאם נתנה.",
  loci: [["a", "+"], ["b", "+"], ["c", "+"]],
  classes: [
    { code: "011", n: 825 }, { code: "010", n: 81 }, { code: "000", n: 1 }, { code: "100", n: 839 },
    { code: "001", n: 86 }, { code: "111", n: 3 }, { code: "101", n: 75 }, { code: "110", n: 90 }
  ]
};

const FLY_ABL = {
  key: "lethal", name: "דרוזופילה עם אלל לתלי",
  lead: "כאן חצי מהזכרים מתים: כל זכר שקיבל את האלל הלתלי l אינו בוקע. משחזרים את המחלקות החסרות לפי הסימטריה — לכל זכר שנספר יש בן זוג סימטרי שמת.",
  loci: [["A", "a"], ["B", "b"], ["L", "l"]],
  classes: [
    { code: "100", n: 405 }, { code: "011", n: 405 }, { code: "010", n: 45 }, { code: "101", n: 45 },
    { code: "000", n: 48 }, { code: "111", n: 48 }, { code: "110", n: 2 }, { code: "001", n: 2 }
  ]
};

const SETS = { tomato: TOMATO, fly: FLY_ABC, lethal: FLY_ABL };

export function ThreePoint({ sets = ["tomato"], start }) {
  const list = sets.map(k => SETS[k]).filter(Boolean);
  const [key, setKey] = useState(start || list[0].key);
  const ds = SETS[key] || list[0];
  const a = useMemo(() => analyse(ds), [ds]);
  const [step, setStep] = useState(1);

  const nm = i => ds.loci[i][0];
  const pair = (i, j) => `${nm(i)}–${nm(j)}`;
  const tone = { p: P_COLOR, s1: S_COLOR, s2: S_COLOR, d: D_COLOR };
  const word = { p: "הוריות", s1: "שחלוף יחיד", s2: "שחלוף יחיד", d: "שחלוף כפול" };

  const rows = [...a.rows].sort((x, y) => y.n - x.n);

  return (
    <>
      {list.length > 1 && (
        <Seg label="נתונים" value={key} options={list.map(d => ({ value: d.key, label: d.name }))}
          onChange={v => { setKey(v); setStep(1); }} />
      )}
      <p className="gmap-lead"><Rich text={ds.lead} /></p>

      <Seg label="שלב" value={step}
        options={[{ value: 1, label: "1. מי הוריות" }, { value: 2, label: "2. סדר הגנים" }, { value: 3, label: "3. מרחקים" }, { value: 4, label: "4. הפרעה" }]}
        onChange={setStep} />

      <div className="gmap-two">
        <div className="gmap-col">
          <table className="gmap-table">
            <thead><tr><th>פנוטיפ</th><th>מספר</th><th>סוג</th></tr></thead>
            <tbody>
              {rows.map(r => {
                const t = a.type(r);
                const show = step === 1 ? (t === "p") : step === 2 ? (t === "p" || t === "d") : true;
                return (
                  <tr key={r.code} className={show ? "" : "is-dim"}>
                    <td className="gmap-geno"><bdi>{label(ds.loci, r.code)}</bdi></td>
                    <td><bdi>{r.n}</bdi></td>
                    <td><span className="gmap-tag" style={show ? { color: tone[t], borderColor: tone[t] } : undefined}>
                      {show ? word[t] : "—"}
                    </span></td>
                  </tr>
                );
              })}
              <tr className="gmap-sum"><td>סה״כ</td><td><bdi>{a.total}</bdi></td><td /></tr>
            </tbody>
          </table>
        </div>

        <div className="gmap-col">
          {step === 1 && (
            <Note tone="good"><Rich text={`שתי המחלקות הגדולות הן הגמטות ההוריות — הכרומוזומים שההורה ההטרוזיגוטי קיבל מהוריו שלו: **${label(ds.loci, a.par[0].code)}** ו-**${label(ds.loci, a.par[1].code)}**. כל שאר המחלקות נוצרו בשחלוף.`} /></Note>
          )}
          {step === 2 && (
            <>
              <Note><Rich text={`שתי המחלקות הקטנות ביותר הן תוצר שחלוף כפול: **${label(ds.loci, a.dco[0].code)}** ו-**${label(ds.loci, a.dco[1].code)}** (יחד ${a.nDco}). משווים אחת מהן לגמטה ההורית הדומה לה ביותר — האות היחידה שהתחלפה היא הגן האמצעי.`} /></Note>
              <Stats items={[["הגן האמצעי", nm(a.mid), "good"], ["סדר הגנים", `${nm(a.order[0])} – ${nm(a.order[1])} – ${nm(a.order[2])}`]]} />
            </>
          )}
          {step >= 2 && <MapBar loci={ds.loci} order={a.order} dA={a.dA.pct} dB={a.dB.pct} dTotal={a.corrected} />}
          {step === 3 && (
            <>
              <Stats items={[
                [pair(a.order[0], a.order[1]), `${a.dA.pct.toFixed(1)} m.u.`],
                [pair(a.order[1], a.order[2]), `${a.dB.pct.toFixed(1)} m.u.`],
                [`${pair(a.order[0], a.order[2])} (ספירה ישירה)`, `${a.dOut.pct.toFixed(1)} m.u.`, "warn"],
                [`${pair(a.order[0], a.order[2])} (מתוקן)`, `${a.corrected.toFixed(1)} m.u.`, "good"]
              ]} />
              <Note tone="warn"><Rich text={`הספירה הישירה של ${pair(a.order[0], a.order[2])} מפספסת את השחלופים הכפולים: בהם שני הגנים הקיצוניים חוזרים לצירוף ההורי ולכן הם נספרים בטעות כהוריים. מוסיפים אותם פעמיים: ${a.dOut.pct.toFixed(1)} + 2·${a.nDco}/${a.total}·100 = **${a.corrected.toFixed(1)} m.u.**`} /></Note>
            </>
          )}
          {step === 4 && (
            <>
              <Stats items={[
                ["שחלופים כפולים צפויים", a.expected.toFixed(1)],
                ["שחלופים כפולים בפועל", String(a.nDco), "warn"],
                ["C.O.C", a.coc.toFixed(3)],
                ["מידת ההפרעה I", (1 - a.coc).toFixed(3), "good"]
              ]} />
              <Note><Rich text={`צפוי = ${(a.dA.pct / 100).toFixed(3)} · ${(a.dB.pct / 100).toFixed(3)} · ${a.total} = ${a.expected.toFixed(1)}. בפועל נמצאו ${a.nDco} בלבד, לכן C.O.C = ${a.coc.toFixed(3)} ו-I = 1 − C.O.C = **${(1 - a.coc).toFixed(3)}**. שחלוף באזור אחד אכן מפריע לשחלוף באזור הסמוך.`} /></Note>
            </>
          )}
        </div>
      </div>
    </>
  );
}

/* --------------------------------------------- interference as a free dial */

export function Coc() {
  const [d1, setD1] = useState(14);
  const [d2, setD2] = useState(12);
  const [coc, setCoc] = useState(0.3);
  const n = 2000;
  const exp = (d1 / 100) * (d2 / 100) * n;
  const obs = Math.round(exp * coc);
  const sco1 = Math.round((d1 / 100) * n) - obs;
  const sco2 = Math.round((d2 / 100) * n) - obs;
  const par = n - sco1 - sco2 - obs;
  const BarW = 320;
  const seg = [[par, P_COLOR, "הוריות"], [sco1, S_COLOR, "שחלוף יחיד"], [sco2, "#6aa9f0", "שחלוף יחיד"], [obs, D_COLOR, "כפול"]];
  let x = 0;
  return (
    <>
      <Slider label="מרחק A–C" value={d1} min={2} max={40} onChange={setD1} show={`${d1} m.u.`} />
      <Slider label="מרחק C–B" value={d2} min={2} max={40} onChange={setD2} show={`${d2} m.u.`} />
      <Slider label="C.O.C" value={coc} min={0} max={1} step={0.05} onChange={setCoc} show={coc.toFixed(2)} />
      <svg viewBox={`0 0 ${BarW} 46`} className="gmap-svg" role="img" aria-label="התפלגות הצאצאים לפי סוג הגמטה">
        {seg.map(([v, col, nmm], i) => {
          const w = (v / n) * BarW;
          const g = <g key={i}>
            <rect x={x + (i ? 1 : 0)} y="6" width={Math.max(0, w - (i ? 1 : 0))} height="20" fill={col} rx={i === 0 ? 4 : i === seg.length - 1 ? 4 : 0} />
            {w > 34 && <text x={x + w / 2} y="40" textAnchor="middle" fontSize="10" fill="#44554d">{v}</text>}
            <title>{nmm}: {v}</title>
          </g>;
          x += w;
          return g;
        })}
      </svg>
      <Stats items={[
        ["כפולים צפויים", exp.toFixed(1)],
        ["כפולים בפועל", String(obs), "warn"],
        ["הפרעה I", (1 - coc).toFixed(2), "good"],
        ["הוריות", String(par)]
      ]} />
      <Note tone={coc < 0.05 ? "warn" : undefined}><Rich text={coc < 0.05
        ? "**C.O.C = 0** — הפרעה מלאה: שחלוף באזור אחד מונע לגמרי שחלוף באזור השני, ולא נוצרת אף גמטה עם שחלוף כפול."
        : coc > 0.95
          ? "**C.O.C = 1** — אין הפרעה: שני האזורים עצמאיים לגמרי, ומספר הכפולים הוא בדיוק המכפלה של שתי ההסתברויות."
          : `C.O.C = ${coc.toFixed(2)} אומר שרק ${Math.round(coc * 100)}% מהשחלופים הכפולים הצפויים אכן קורים. ככל שהגנים קרובים יותר, ההפרעה חזקה יותר.`} /></Note>
    </>
  );
}

/* --------------------------------- from distances back to the number of flies */

export function Reverse() {
  const [d1, setD1] = useState(14);
  const [d2, setD2] = useState(12);
  const [coc, setCoc] = useState(0.3);
  const [n, setN] = useState(2000);
  const dco = Math.round((d1 / 100) * (d2 / 100) * n * coc);
  const s1 = Math.round((d1 / 100) * n) - dco;
  const s2 = Math.round((d2 / 100) * n) - dco;
  const par = n - s1 - s2 - dco;
  const rows = [
    ["הוריות", "a + b", "+ c +", par, P_COLOR],
    ["שחלוף יחיד A–C", "a c +", "+ + b", s1, S_COLOR],
    ["שחלוף יחיד C–B", "a + +", "+ c b", s2, "#6aa9f0"],
    ["שחלוף כפול", "+ + +", "a c b", dco, D_COLOR]
  ];
  return (
    <>
      <Slider label="מרחק A–C" value={d1} min={2} max={40} onChange={setD1} show={`${d1} m.u.`} />
      <Slider label="מרחק C–B" value={d2} min={2} max={40} onChange={setD2} show={`${d2} m.u.`} />
      <Slider label="C.O.C" value={coc} min={0} max={1} step={0.05} onChange={setCoc} show={coc.toFixed(2)} />
      <Slider label="סך הצאצאים" value={n} min={500} max={5000} step={500} onChange={setN} show={String(n)} />
      <table className="gmap-table">
        <thead><tr><th>סוג</th><th>פנוטיפים</th><th>יחד</th><th>כל אחד</th></tr></thead>
        <tbody>
          {rows.map(([t, g1, g2, v, col]) => (
            <tr key={t}>
              <td><span className="gmap-tag" style={{ color: col, borderColor: col }}>{t}</span></td>
              <td className="gmap-geno"><bdi>{g1}</bdi><br /><bdi>{g2}</bdi></td>
              <td><bdi>{v}</bdi></td>
              <td><bdi>{Math.round(v / 2)}</bdi><br /><bdi>{v - Math.round(v / 2)}</bdi></td>
            </tr>
          ))}
          <tr className="gmap-sum"><td>סה״כ</td><td /><td><bdi>{n}</bdi></td><td /></tr>
        </tbody>
      </table>
      <Note><Rich text={`סדר החישוב: קודם הכפולים, כי C.O.C נותן אותם ישירות — ${(d1 / 100).toFixed(2)} · ${(d2 / 100).toFixed(2)} · ${n} · ${coc.toFixed(2)} = **${dco}**. אחר כך כל שחלוף יחיד, אחרי שמחסירים ממנו את הכפולים. ההוריות הן מה שנשאר: ${n} − (${s1} + ${s2} + ${dco}) = **${par}**.`} /></Note>
    </>
  );
}

/* ------------------------------------- why the measured map tops out at 50 m.u. */

export function RfMax() {
  const [d, setD] = useState(20);
  const rf = 50 * (1 - Math.exp(-2 * d / 100));
  const W = 320, H = 150, L = 34, B = 120;
  const X = v => L + (v / 160) * (W - L - 10);
  const Y = v => B - (v / 60) * (B - 12);
  const pts = [];
  for (let v = 0; v <= 160; v += 2) pts.push(`${X(v)},${Y(50 * (1 - Math.exp(-2 * v / 100)))}`);
  const ideal = `${X(0)},${Y(0)} ${X(60)},${Y(60)}`;
  return (
    <>
      <Slider label="המרחק האמיתי על הכרומוזום" value={d} min={0} max={160} step={2} onChange={setD} show={`${d} m.u.`} />
      <svg viewBox={`0 0 ${W} ${H}`} className="gmap-svg" role="img"
        aria-label="הקשר בין המרחק האמיתי לתדירות הרקומבינציה הנמדדת">
        <line x1={L} y1={B} x2={W - 8} y2={B} stroke="#cbd6d0" />
        <line x1={L} y1="10" x2={L} y2={B} stroke="#cbd6d0" />
        <line x1={L} y1={Y(50)} x2={W - 8} y2={Y(50)} stroke={D_COLOR} strokeWidth="1.5" strokeDasharray="4 3" />
        <text x={W - 10} y={Y(50) - 4} textAnchor="end" fontSize="9.5" fill={D_COLOR}>תקרה 50%</text>
        <polyline points={ideal} fill="none" stroke="#b8c6bf" strokeWidth="2" strokeDasharray="3 3" />
        <polyline points={pts.join(" ")} fill="none" stroke={S_COLOR} strokeWidth="2" />
        <circle cx={X(d)} cy={Y(rf)} r="5" fill="#fff" stroke={S_COLOR} strokeWidth="2.5" />
        <text x={L - 5} y={Y(50) + 3} textAnchor="end" fontSize="9" fill="#8a9a92">50</text>
        <text x={L - 5} y={B + 3} textAnchor="end" fontSize="9" fill="#8a9a92">0</text>
        <text x={L} y={H - 4} fontSize="9.5" fill="#8a9a92">0</text>
        <text x={W - 8} y={H - 4} textAnchor="end" fontSize="9.5" fill="#8a9a92" direction="ltr">160 m.u.</text>
        <text x="8" y="22" fontSize="9.5" fill="#8a9a92" direction="ltr">RF %</text>
        <text x={(L + W) / 2} y={H - 4} textAnchor="middle" fontSize="9.5" fill="#8a9a92">המרחק האמיתי</text>
      </svg>
      <Stats items={[
        ["מרחק אמיתי", `${d} m.u.`],
        ["RF שנמדוד", `${rf.toFixed(1)}%`, rf > 45 ? "warn" : "good"],
        ["הפער", `${(d - rf).toFixed(1)} m.u.`]
      ]} />
      <Note tone={rf > 45 ? "warn" : "good"}><Rich text={rf > 45
        ? "מעל כ-50 m.u. המדידה רוויה: כל כך הרבה שחלופים כפולים מחזירים את הגנים לצירוף ההורי, שהתוצאה נראית בדיוק כמו סגרגציה בלתי תלויה. בשלב הזה אי אפשר להבדיל בין שני גנים רחוקים על אותו כרומוזום לבין שני גנים על כרומוזומים שונים."
        : "בטווח הקצר הקו הכחול כמעט חופף לקו האלכסוני האפור: RF שנמדד ≈ המרחק האמיתי, ולכן המפה עובדת. ככל שמתרחקים, השחלופים הכפולים מתחילים להסתיר את עצמם."} /></Note>
      <Note><Rich text="הפתרון: **לא מודדים מרחקים גדולים ישירות.** מוסיפים גנים באמצע ומחברים מרחקים קצרים — A–B = 20 ו-B–C = 40 נותנים A–C = 60 m.u., גם כשהמדידה הישירה של A–C עוצרת על 50." /></Note>
    </>
  );
}

/* ----------------------------------------- the five stages of meiotic prophase I */

const STAGES = [
  {
    id: "lep", he: "לפטוטן", en: "Leptotene", color: C.blue,
    what: "הכרומוזומים מתחילים להתעבות ונעשים גלויים במיקרוסקופ, אבל עדיין נראים כחוטים דקים ובודדים.",
    key: "הכרומוזומים מופיעים"
  },
  {
    id: "zyg", he: "זיגוטן", en: "Zygotene", color: C.aqua,
    what: "כל כרומוזום מוצא את ההומולוג שלו ונצמד אליו לאורך כל האורך (סינפסיס). נוצר טטרד — ארבע כרומטידות צמודות.",
    key: "ההומולוגים נצמדים"
  },
  {
    id: "pac", he: "פכיטן", en: "Pachytene", color: C.orange,
    what: "כאן מתרחש השחלוף עצמו: שבר דו-גדילי בדנ״א מתוקן בעזרת הכרומטידה של ההומולוג, וכך מוחלפים קטעים בין כרומטידות לא-אחיות.",
    key: "השחלוף מתרחש"
  },
  {
    id: "dip", he: "דיפלוטן", en: "Diplotene", color: C.yellow,
    what: "ההומולוגים מתחילים להיפרד — אך נשארים מחוברים בנקודות שבהן היה שחלוף. הנקודות האלה הן הכיאזמות, והן הביטוי הנראה של הרקומבינציה.",
    key: "הכיאזמות נראות"
  },
  {
    id: "dia", he: "דיאקינזיס", en: "Diakinesis", color: C.red,
    what: "הכרומוזומים מתקצרים ומתעבים עוד, והכיאזמות מחליקות לקצוות. התא מוכן למטאפאזה I.",
    key: "התקצרות אחרונה"
  }
];

export function Prophase() {
  const [i, setI] = useState(0);
  const s = STAGES[i];
  // Four chromatids: how tightly they are paired, and whether a chiasma is drawn.
  const gap = [26, 13, 7, 14, 16][i];
  const cross = i >= 2;
  const W = 300, H = 120, y0 = 42;
  return (
    <>
      <Seg label="שלב" value={i} options={STAGES.map((st, k) => ({ value: k, label: st.he }))} onChange={setI} />
      <svg viewBox={`0 0 ${W} ${H}`} className="gmap-svg" role="img" aria-label={`${s.he}: ${s.key}`}>
        {[0, 1].map(side => {
          const base = y0 + side * gap * 2;
          const col = side ? C.blue : D_COLOR;
          return [0, 1].map(k => (
            <rect key={`${side}-${k}`} x="34" y={base + k * 7} width={W - 68} height="5" rx="2.5"
              fill={col} opacity={i === 0 ? 0.45 : 0.85} />
          ));
        })}
        {cross && (
          <g>
            <path d={`M 150 ${y0 + 7} C 168 ${y0 + 7} 168 ${y0 + gap * 2} 186 ${y0 + gap * 2}`}
              fill="none" stroke="#163c2b" strokeWidth="2" opacity={i === 2 ? 1 : 0.35} />
            <path d={`M 150 ${y0 + gap * 2} C 168 ${y0 + gap * 2} 168 ${y0 + 7} 186 ${y0 + 7}`}
              fill="none" stroke="#163c2b" strokeWidth="2" opacity={i === 2 ? 1 : 0.35} />
            {i >= 3 && <circle cx="168" cy={y0 + gap + 3} r="9" fill="none" stroke={s.color} strokeWidth="2" />}
            {i >= 3 && <text x="168" y={y0 + gap + 28} textAnchor="middle" fontSize="10" fill={s.color}>כיאזמה</text>}
          </g>
        )}
        <text x={W / 2} y="16" textAnchor="middle" fontSize="12" fontWeight="700" fill={s.color}>{s.en}</text>
      </svg>
      <Stats items={[["השלב", s.he], ["מה קורה בו", s.key, i === 2 ? "good" : undefined]]} />
      <Note tone={i === 2 ? "good" : undefined}><Rich text={s.what} /></Note>
      {i === 2 && <Note><Rich text="זו הסיבה שהשחלוף תמיד מערב רק **שתיים מארבע** הכרומטידות — שתי כרומטידות לא-אחיות. שתי האחרות יוצאות הוריות, וזו הסיבה ש-RF של גנים קרובים לעולם אינו עובר 50%." /></Note>}
    </>
  );
}

export const MAP_WIDGETS = {
  threepoint: ThreePoint, coc: Coc, reversemap: Reverse, rfmax: RfMax, prophase: Prophase
};
