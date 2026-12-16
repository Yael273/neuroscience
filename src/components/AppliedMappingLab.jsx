import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Slider, Stats, Plot, C, range, rng } from "./labKit";

/* Interactive models for applied-genetics lecture 5: the LOD score, grouping markers into
   linkage groups, and marker-assisted backcrossing (registered in AppliedLab.jsx).
   The backcross model is a simulation; the LOD and grouping models are exact calculations. */

/* ------------------------------------------------------------------ LOD score */

const lod = (n, k, t) => {
  if (t <= 0) return k === 0 ? n * Math.log10(2) : -99;
  if (t >= .5) return 0;
  return k * Math.log10(t) + (n - k) * Math.log10(1 - t) + n * Math.log10(2);
};

export function Lod() {
  const [n, setN] = useState(50);
  const [pct, setPct] = useState(30);
  const k = Math.round((n * pct) / 100);
  const theta = k / n;
  const pts = range(.005, .5, 99).map(t => [t, lod(n, k, t)]);
  const best = lod(n, k, Math.min(.4999, Math.max(.0001, theta)));
  const top = Math.max(4, Math.ceil(best * 1.15));
  const verdict = best >= 3 ? "good" : best <= -2 ? "warn" : null;
  return (
    <>
      <div className="glab-controls">
        <Slider label="כמה צאצאים נבדקו (n)" value={n} min={10} max={500} step={10} onChange={setN} show={n.toLocaleString("en")} />
        <Slider label="אחוז הרקומביננטים שנמצאו" value={pct} min={0} max={50} step={1} onChange={setPct} show={`${pct}%`} />
      </div>
      <Plot
        series={[{ name: `Z(θ) עבור n = ${n}`, color: C.blue, pts }]}
        x={[0, .5]} y={[Math.min(-2, -top / 3), top]}
        xTicks={[0, .1, .2, .3, .4, .5]} yTicks={[0, 3, Math.round(top)]}
        xLabel="theta" yLabel="Lod score (Z)" height={230}
        marks={[{ y: 3, label: "סף של Z = 3", color: C.red }, { x: theta, label: "theta שנצפה", color: C.orange }]}
        desc="עקומת ציון LOD כפונקציה של תדירות הרקומבינציה"
      />
      <Stats items={[
        ["מספר הרקומביננטים (k)", k],
        ["theta שנצפה", theta.toFixed(3)],
        ["Z המרבי", best.toFixed(2), verdict]
      ]} />
      <Note tone={verdict}>
        <Rich text={best >= 3
          ? "‏**Z מעל 3**: התאחיזה גדולה פי 1000 לפחות מההיפותזה שאין תאחיזה. זה הסף המקובל."
          : best <= -2
            ? "‏**Z מתחת ל־2־**: אפשר לפסול תאחיזה במרחק הזה."
            : "‏**בין 2־ ל־3**: אין החלטה. אותו אחוז רקומביננטים בדיוק, במדגם גדול יותר, יכול לעבור את הסף. הגדילי את n ותראי."} />
      </Note>
      <Note><Rich text="שימי לב: העקומה תמיד מתאפסת ב־θ = 0.5, כי שם ההשערות שקולות. השיא שלה הוא תמיד ב־θ שנצפה בפועל, כלומר **k חלקי n**." /></Note>
    </>
  );
}

/* ------------------------------------------------------------------ grouping markers by LOD */

/* Twelve markers like the MAPMAKER example on the slides: five on one chromosome, seven on another.
   Positions are in centimorgan; the LOD between a pair is computed from n = 100 offspring. */
const MK = [
  { id: 1, chr: 0, cm: 0 }, { id: 2, chr: 0, cm: 16 }, { id: 3, chr: 0, cm: 28 }, { id: 5, chr: 0, cm: 40 }, { id: 7, chr: 0, cm: 55 },
  { id: 4, chr: 1, cm: 0 }, { id: 6, chr: 1, cm: 12 }, { id: 8, chr: 1, cm: 25 }, { id: 9, chr: 1, cm: 38 },
  { id: 10, chr: 1, cm: 52 }, { id: 11, chr: 1, cm: 66 }, { id: 12, chr: 1, cm: 80 }
];
const PAIRN = 100;
const theta = (a, b) => (a.chr !== b.chr ? .5 : (1 - Math.exp((-2 * Math.abs(a.cm - b.cm)) / 100)) / 2);
const COLORS = [C.blue, C.orange, C.aqua, C.yellow, C.red, "#7a5af5", "#0a9396", "#b5651d"];

export function Groups() {
  const [minLod, setMinLod] = useState(3);
  const groups = useMemo(() => {
    const p = MK.map((_, i) => i);
    const find = i => (p[i] === i ? i : (p[i] = find(p[i])));
    for (let i = 0; i < MK.length; i++) {
      for (let j = i + 1; j < MK.length; j++) {
        const t = theta(MK[i], MK[j]), k = Math.round(t * PAIRN);
        if (lod(PAIRN, k, Math.max(.0001, t)) >= minLod) p[find(i)] = find(j);
      }
    }
    const by = new Map();
    MK.forEach((m, i) => { const r = find(i); if (!by.has(r)) by.set(r, []); by.get(r).push(m); });
    return [...by.values()].sort((a, b) => b.length - a.length);
  }, [minLod]);
  const right = groups.length === 2 && groups.every(g => g.every(m => m.chr === g[0].chr));
  return (
    <>
      <div className="glab-controls">
        <Slider label="סף התאחיזה (min LOD)" value={minLod} min={1} max={14} step={.5} onChange={setMinLod} show={minLod.toFixed(1)} />
      </div>
      <figure className="glab-plot" dir="rtl">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, padding: "6px 2px" }}>
          {groups.map((g, i) => (
            <div key={i} style={{ border: `2px solid ${COLORS[i % COLORS.length]}`, borderRadius: 10, padding: "8px 12px", minWidth: 96 }}>
              <b style={{ color: COLORS[i % COLORS.length], display: "block", fontSize: ".82rem" }}>{g.length > 1 ? `קבוצה ${i + 1}` : "סמן בודד"}</b>
              <span style={{ fontVariantNumeric: "tabular-nums" }}>{g.map(m => m.id).sort((a, b) => a - b).join(", ")}</span>
            </div>
          ))}
        </div>
      </figure>
      <Stats items={[
        ["מספר הקבוצות", groups.length, right ? "good" : "warn"],
        ["סמנים שנשארו לבד", groups.filter(g => g.length === 1).length]
      ]} />
      <Note tone={right ? "good" : "warn"}>
        <Rich text={right
          ? "‏**שתי קבוצות, בדיוק לפי שני הכרומוזומים.** זה מה שהמצגת מראה: group1 ו־group2."
          : groups.length < 2
            ? "הסף נמוך מדי: גם סמנים משני כרומוזומים שונים מתחברים, כי במדגם של 100 צאצאים אפשר לקבל במקרה פחות מ־50% רקומביננטים."
            : "הסף גבוה מדי: הקבוצה נשברת, וסמנים רחוקים נופלים החוצה אף שהם באמת על אותו כרומוזום."} />
      </Note>
      <Note><Rich text="החישוב כאן הוא בדיוק הנוסחה של Z, על 100 צאצאים לכל זוג סמנים. זאת הסיבה שהתוכנה שואלת אותך **שני** מספרים: ‏min LOD ו־max Distance." /></Note>
    </>
  );
}

/* ------------------------------------------------------------------ marker-assisted backcrossing */

const BINS = 24, TARGET = 7;
/* One gamete from a heterozygous plant: a walk along the chromosome with crossovers. */
const gamete = (chr, r) => {
  let s = r.u() < .5 ? 0 : 1;
  return chr[0].map((_, i) => { if (i && r.u() < .06) s = 1 - s; return chr[s][i]; });
};
const donorFrac = pl => pl[0].reduce((a, v, i) => a + (v + pl[1][i]) / 2, 0) / BINS;

export function Backcross() {
  const [gen, setGen] = useState(3);
  const [mode, setMode] = useState("mas");
  const [seed, setSeed] = useState(1);
  const plant = useMemo(() => {
    const r = rng(seed * 613 + 11), zero = Array(BINS).fill(0), one = Array(BINS).fill(1);
    let pl = [one, zero]; // F1: one donor chromosome, one recurrent
    for (let g = 0; g < gen; g++) {
      const tries = Array.from({ length: mode === "mas" ? 24 : 1 }, () => [gamete(pl, r), zero])
        .filter(c => c[0][TARGET] === 1);
      if (!tries.length) { pl = [pl[0], zero]; continue; }
      pl = mode === "mas" ? tries.sort((a, b) => donorFrac(a) - donorFrac(b))[0] : tries[0];
    }
    return pl;
  }, [gen, mode, seed]);
  const donor = donorFrac(plant), expected = .5 ** (gen + 1);
  return (
    <>
      <div className="glab-controls">
        <Seg label="איך בוחרים את הצמח להכלאה הבאה" value={mode} onChange={setMode}
          options={[{ value: "mas", label: "סמנים (MAS)" }, { value: "pheno", label: "רק הפנוטיפ" }]} />
        <Slider label="כמה הכלאות חוזרות (BC)" value={gen} min={1} max={8} step={1} onChange={setGen} show={`BC${gen}`} />
      </div>
      <figure className="glab-plot" dir="ltr">
        <svg viewBox="0 0 640 150" role="img" aria-label="כרומוזום אחרי הכלאות חוזרות">
          {[0, 1].map(h => (
            <g key={h}>
              {plant[h].map((v, i) => (
                <rect key={i} x={20 + i * 25} y={30 + h * 46} width={23} height={38} rx="3"
                  fill={v ? (i === TARGET ? C.orange : "#f6b48c") : "#dce6e0"} />
              ))}
            </g>
          ))}
          <rect x={20 + TARGET * 25 - 2} y="26" width="27" height="90" rx="5" fill="none" stroke={C.ink} strokeDasharray="4 3" />
          <text x={20 + TARGET * 25 + 11} y="20" textAnchor="middle" className="glab-mark">הגן הרצוי</text>
          <text x="20" y="138" className="glab-tick">כתום = מהתורם · אפור = מההורה החוזר</text>
        </svg>
      </figure>
      <Stats items={[
        ["אחוז הגנום שעדיין מהתורם", `${(100 * donor).toFixed(1)}%`, donor < .08 ? "good" : donor > .2 ? "warn" : null],
        ["הצפוי בלי בחירה", `${(100 * expected).toFixed(1)}%`]
      ]} />
      <div className="glab-actions"><button type="button" onClick={() => setSeed(s => s + 1)}>צמח אחר</button></div>
      <Note tone={mode === "mas" ? "good" : null}>
        <Rich text={mode === "mas"
          ? "עם סמנים בודקים הרבה צאצאים ובוחרים את זה ש**גם נושא את הגן וגם הכי נקי** משאר הגנום של התורם. מגיעים לאותה טוהר בפחות דורות."
          : "בלי סמנים אפשר רק לוודא שהתכונה קיימת. כל מה שנגרר איתה מהתורם (linkage drag) נשאר, ובכל דור הוא יורד רק בחצי."} />
      </Note>
      <Note><Rich text="הדמיה. כל ריבוע הוא קטע כרומוזום, וההחלפות ביניהם נדגמות מחדש בכל הרצה." /></Note>
    </>
  );
}
