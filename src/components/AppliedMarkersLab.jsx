import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Slider, Stats, Plot, C, rng } from "./labKit";

/* Interactive models about DNA markers: RFLP, SCAR, RAPD, SSR, parentage, band sharing,
   AFLP and sequencing (registered in AppliedLab.jsx). */

const LIGHT = "#e9eef2";

// Gel picture. lanes: [{ name, bands: [{ size, color, faint }], smear }], ticks: sizes on the ruler.
// Small fragments run further, so the size axis is logarithmic and large sizes are on top.
export function Gel({ lanes, ticks, min, max, unit = "bp", label, active, height = 250 }) {
  const L = 62, lw = 74, T = 34, B = 12, W = L + lanes.length * lw + 10, H = height;
  const Y = s => T + 8 + ((Math.log(max) - Math.log(s)) / (Math.log(max) - Math.log(min))) * (H - T - B - 16);
  return (
    <figure className="ilab-fig alab-gel" style={{ maxWidth: Math.max(160, W * 1.15) }}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} direction="ltr">
        {ticks.map(s => (
          <g key={s}>
            <line x1={L - 8} x2={L - 2} y1={Y(s)} y2={Y(s)} stroke="#8a9a92" />
            <text x={L - 11} y={Y(s) + 4} textAnchor="end" className="glab-tick">{s}</text>
          </g>
        ))}
        <text x={L - 11} y={T - 14} textAnchor="end" className="glab-tick">{unit}</text>
        {lanes.map((lane, i) => {
          const x = L + i * lw + 5, w = lw - 10;
          return (
            <g key={i}>
              <text x={x + w / 2} y={T - 12} textAnchor="middle" className={i === active ? "glab-mark" : "glab-tick"}>{lane.name}</text>
              <rect x={x} y={T} width={w} height={H - T - B} rx="4" fill={i === active ? "#dfe8e3" : "#edf1ef"} stroke={i === active ? "#0b5f35" : "#cfdcd5"} strokeWidth={i === active ? 2 : 1} />
              {lane.smear && <rect x={x + 8} y={T + 8} width={w - 16} height={H - T - B - 16} fill="#51605a" opacity=".55" />}
              {lane.bands.map((b, j) => <rect key={j} x={x + 8} y={Y(b.size) - 3} width={w - 16} height={b.thin ? 2 : 6} rx="1.5" fill={b.color || "#22302a"} opacity={b.faint ? .35 : 1} />)}
            </g>
          );
        })}
      </svg>
      {label && <figcaption><Rich text={label} /></figcaption>}
    </figure>
  );
}

/* ---------------------------------------------------------------- RFLP and its conversion to SCAR */

const GENO = { nn: { label: "תקין / תקין", alleles: [0, 0], lane: "n/n" }, nm: { label: "תקין / מוטנטי", alleles: [0, 1], lane: "n/m" }, mm: { label: "מוטנטי / מוטנטי", alleles: [1, 1], lane: "m/m" } };

export function Rflp({ scar = false, start = "nm", probeAt = "one" }) {
  const [g, setG] = useState(start);
  const [probe, setProbe] = useState(probeAt);
  const [view, setView] = useState("southern");
  const W = 620, X = kb => 70 + kb * 82;
  const isScar = view === "scar";
  const bandsOf = (al) => {
    if (isScar) return al.includes(1) ? [{ size: 1.2, color: C.orange }] : [];
    const s = new Set();
    al.forEach(m => { if (m) s.add(6); else { s.add(4); if (probe === "both") s.add(2); } });
    return [...s].map(size => ({ size, color: size === 6 ? C.orange : C.blue }));
  };
  const lanes = Object.values(GENO).map(x => ({ name: x.lane, bands: view === "agarose" ? [] : bandsOf(x.alleles), smear: view === "agarose" }));
  const views = [{ value: "southern", label: "Southern: רואים רק את הגלאי" }, { value: "agarose", label: "ג׳ל אגרוז: כל ה־DNA" }];
  if (scar) views.push({ value: "scar", label: "SCAR: ‏PCR על המוטציה" });
  const al = GENO[g].alleles;
  const text = view === "agarose"
    ? "האנזים חתך את הגנום למאות אלפי מקטעים. כולם צבועים, ולכן רואים **מריחה** ואי אפשר לקרוא כלום. לשם כך צריך גלאי."
    : isScar
      ? (al.includes(1) ? `הפריימר הימני יושב על המוטציה ונצמד: **יש פס**. ${g === "nm" ? "שימי לב: הפס זהה לזה של m/m, אי אפשר להבדיל." : "גם הטרוזיגוט נותן בדיוק אותו פס."} לכן הסמן **דומיננטי**.` : "אין מוטציה, הפריימר לא נצמד: **אין פס**.")
      : g === "nn" ? `האנזים חותך באמצע בשני העותקים. הגלאי ${probe === "one" ? "יושב על מקטע ה־4: **פס אחד של 4 kb**. המקטע של 2 kb קיים אבל לא נראה." : "חופף לשני המקטעים: **שני פסים, 4 ו־2 kb**. זה עדיין הומוזיגוט!"}`
        : g === "mm" ? "המוטציה מחקה את אתר החיתוך. נשאר מקטע אחד ארוך: **פס אחד של 6 kb**."
          : `עותק אחד נחתך והשני לא: רואים גם ${probe === "one" ? "4" : "4 ו־2"} וגם 6 kb. **ההטרוזיגוט נראה אחרת משני ההומוזיגוטים**, ולכן הסמן קו־דומיננטי.`;
  return (
    <>
      <div className="glab-controls">
        <Seg label="הגנוטיפ" value={g} onChange={setG} options={Object.entries(GENO).map(([value, x]) => ({ value, label: x.label }))} />
        <Seg label="מה מסתכלים" value={view} onChange={setView} options={views} />
        {view === "southern" && <Seg label="איפה הגלאי?" value={probe} onChange={setProbe} options={[{ value: "one", label: "על מקטע 4 kb" }, { value: "both", label: "חופף לשני המקטעים" }]} />}
      </div>
      <div className="ilab-side">
        <figure className="ilab-fig">
          <svg viewBox={`0 0 ${W} 210`} role="img" aria-label="שני הכרומוזומים ההומולוגיים עם אתרי החיתוך" direction="ltr">
            {al.map((m, i) => {
              const y = 60 + i * 90;
              return (
                <g key={i}>
                  <line x1="20" x2={W - 20} y1={y} y2={y} stroke="#163c2b" strokeWidth="4" />
                  {m ? <line x1={X(0)} x2={X(6)} y1={y} y2={y} stroke={C.orange} strokeWidth="8" /> : <><line x1={X(0)} x2={X(4)} y1={y} y2={y} stroke={C.blue} strokeWidth="8" /><line x1={X(4)} x2={X(6)} y1={y} y2={y} stroke="#9bb4ab" strokeWidth="8" /></>}
                  {[0, 4, 6].map(k => (m && k === 4)
                    ? <text key={k} x={X(k)} y={y + 9} textAnchor="middle" fontSize="30" fontWeight="800" fill={C.red}>✱</text>
                    : !isScar && <path key={k} d={`M${X(k)},${y - 8} l-7,-14 h14 z`} fill={C.red} />)}
                  {!isScar && (m ? <text x={X(3)} y={y - 14} textAnchor="middle" className="glab-mark">6 kb</text> : <><text x={X(2)} y={y - 14} textAnchor="middle" className="glab-mark">4 kb</text><text x={X(5)} y={y - 14} textAnchor="middle" className="glab-mark">2 kb</text></>)}
                  {!isScar && <rect x={X(probe === "one" ? 1.4 : 3.1)} y={y + 12} width={probe === "one" ? 130 : 150} height="9" rx="4" fill={C.aqua} />}
                  {isScar && <><path d={`M${X(2.6)},${y - 16} h44 m-9,-6 l9,6 l-9,6`} fill="none" stroke={C.aqua} strokeWidth="4" />
                    {m ? <path d={`M${X(4.35)},${y + 24} h-44 m9,-6 l-9,6 l9,6`} fill="none" stroke={C.aqua} strokeWidth="4" /> : <text x={X(4.1)} y={y + 28} textAnchor="middle" className="glab-tick">no binding</text>}</>}
                </g>
              );
            })}
          </svg>
          <figcaption>{isScar ? "חיצים ירוקים: שני הפריימרים. ✱: המוטציה." : "משולש אדום: אתר חיתוך. ✱: אתר שנמחק במוטציה. פס ירוק: הגלאי."}</figcaption>
        </figure>
        <Gel lanes={lanes} active={Object.keys(GENO).indexOf(g)} ticks={isScar ? [1.2] : [2, 4, 6]} min={1} max={8} unit="kb" label={isScar ? "תוצר PCR" : view === "agarose" ? "ג׳ל אגרוז" : "Southern blot"} />
      </div>
      <Note tone={view === "agarose" ? "warn" : undefined}><Rich text={text} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- RAPD */

const RAPD = [ // product, chromosome row, x, width, size
  { id: "A", x: 70, y: 0, w: 60, size: 300 }, { id: "B", x: 200, y: 0, w: 120, size: 900 },
  { id: "C", x: 470, y: 0, w: 84, size: 600 }, { id: "D", x: 250, y: 1, w: 98, size: 700 }, { id: "E", x: 350, y: 2, w: 70, size: 400 }
];
const RAPD_CHR = [["1", 20, 360, 0], ["2", 430, 600, 0], ["3", 20, 160, 1], ["4", 200, 400, 1], ["5", 440, 590, 1], ["6", 120, 270, 2], ["7", 310, 470, 2]];
const ZYG = ["+/+", "+/−", "−/−"];

export function Rapd() {
  const [z, setZ] = useState({ A: 0, B: 0, C: 0, D: 0, E: 0 });
  const [last, setLast] = useState(null);
  const turn = (id) => { setZ(s => ({ ...s, [id]: (s[id] + 1) % 3 })); setLast(id); };
  const arrow = (x, y, dir) => <path d={`M${x},${y} h${22 * dir} m${-7 * dir},-5 l${7 * dir},5 l${-7 * dir},5`} fill="none" stroke={C.orange} strokeWidth="3.5" />;
  const text = !last ? "כל הפריימרים זהים, ונצמדים איפה שהרצף מתאים במקרה. תוצר נוצר רק כששניים **פונים זה לזה** ובמרחק קצר. לכן בכרומוזומים 3, 5 ו־6 אין תוצר."
    : z[last] === 0 ? `באתר ${last} שני העותקים תקינים: יש פס.`
      : z[last] === 1 ? `באתר ${last} רק עותק אחד תקין. הוא מוגבר, ו**הפס נשאר**: אי אפשר להבדיל בין ‎+/+ ל־‎+/−. זה סמן **דומיננטי**.`
        : `באתר ${last} שני העותקים נושאים מוטציה במקום הצמדת הפריימר: **הפס נעלם**. זה הפולימורפיזם שרואים ב־RAPD.`;
  return (
    <>
      <Seg label="לחצי על תוצר כדי לשנות את הגנוטיפ באתר שלו" value={last} onChange={turn} options={RAPD.map(p => ({ value: p.id, label: `${p.id} · ${ZYG[z[p.id]]}` }))} />
      <div className="ilab-side">
        <figure className="ilab-fig">
          <svg viewBox="0 0 620 260" role="img" aria-label="שבעה כרומוזומים ומקומות ההצמדה של הפריימר" direction="ltr">
            {RAPD_CHR.map(([n, a, b, r]) => <g key={n}><rect x={a} y={50 + r * 82} width={b - a} height="20" rx="3" fill="#a9d3c0" /><text x={a - 4} y={65 + r * 82} textAnchor="end" className="glab-tick">{n}</text></g>)}
            {arrow(40, 142, 1)}{arrow(480, 142, -1)}
            {RAPD.map(p => {
              const y = 60 + p.y * 82, st = z[p.id];
              return (
                <g key={p.id}>
                  {arrow(p.x - 24, y, 1)}{st < 2 ? arrow(p.x + p.w + 24, y, -1) : <text x={p.x + p.w + 10} y={y + 8} textAnchor="middle" fontSize="24" fontWeight="800" fill={C.red}>✱</text>}
                  {st < 2 && [0, 1, 2, 3].map(k => <line key={k} x1={p.x} x2={p.x + p.w} y1={y - 16 - k * 5} y2={y - 16 - k * 5} stroke={C.aqua} strokeWidth="2.5" opacity={st && k > 1 ? .25 : 1} />)}
                  <text x={p.x + p.w / 2} y={y - 38} textAnchor="middle" className="glab-mark">{p.id}</text>
                </g>
              );
            })}
          </svg>
          <figcaption>חיצים כתומים: הפריימר האקראי. ✱: מוטציה שמונעת הצמדה.</figcaption>
        </figure>
        <Gel active={1} lanes={[{ name: "ייחוס", bands: RAPD.map(p => ({ size: p.size })) }, { name: "הפרט", bands: RAPD.filter(p => z[p.id] < 2).map(p => ({ size: p.size })) }]} ticks={[300, 400, 600, 700, 900]} min={240} max={1100} label="אלקטרופורזה של תוצרי ה־PCR" />
      </div>
      <Note tone={last && z[last] === 1 ? "warn" : undefined}><Rich text={text} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- SSR: repeats → PCR product → gel and peaks */

const FLANK = 140;
export function Ssr() {
  const [n1, setN1] = useState(14);
  const [n2, setN2] = useState(20);
  const [u, setU] = useState(2);
  const unit = { 2: "AG", 3: "TAA", 4: "GATA" }[u];
  const sizes = [FLANK + u * n1, FLANK + u * n2];
  const homo = n1 === n2;
  const peaks = useMemo(() => Array.from({ length: 301 }, (_, i) => { const x = 150 + i * .4; return [x, (homo ? 1.7 : 1) * Math.exp(-(((x - sizes[0]) / .7) ** 2)) + (homo ? 0 : .8 * Math.exp(-(((x - sizes[1]) / .7) ** 2)))]; }), [sizes[0], sizes[1], homo]);
  const row = (n, y, col) => (
    <g>
      <line x1="10" x2="610" y1={y} y2={y} stroke="#163c2b" strokeWidth="3" />
      <path d={`M40,${y - 14} h44 m-9,-6 l9,6 l-9,6`} fill="none" stroke={C.aqua} strokeWidth="4" />
      <rect x="104" y={y - 9} width={n * 15} height="18" fill={col} />
      {Array.from({ length: n - 1 }, (_, i) => <line key={i} x1={104 + (i + 1) * 15} x2={104 + (i + 1) * 15} y1={y - 9} y2={y + 9} stroke="#fff" strokeWidth="1.5" />)}
      <path d={`M${104 + n * 15 + 64},${y + 14} h-44 m9,-6 l-9,6 l9,6`} fill="none" stroke={C.aqua} strokeWidth="4" />
      <text x={104 + n * 7.5} y={y - 15} textAnchor="middle" className="glab-mark">({unit}){String(n)}</text>
    </g>
  );
  return (
    <>
      <div className="glab-controls">
        <Slider label="חזרות באלל מהאב" value={n1} min={8} max={28} onChange={setN1} />
        <Slider label="חזרות באלל מהאם" value={n2} min={8} max={28} onChange={setN2} />
        <Seg label="אורך היחידה" value={u} onChange={setU} options={[2, 3, 4].map(v => ({ value: v, label: `${v} בסיסים` }))} />
      </div>
      <figure className="ilab-fig">
        <svg viewBox="0 0 620 130" role="img" aria-label="שני האללים: הפריימרים יושבים משני צדי החזרות" direction="ltr">{row(n1, 36, C.blue)}{row(n2, 98, C.orange)}</svg>
        <figcaption>חיצים ירוקים: פריימרים ברצף הייחודי שמשני הצדדים. כל ריבוע הוא יחידה חוזרת אחת.</figcaption>
      </figure>
      <div className="ilab-side">
        <Plot height={190} x={[150, 270]} y={[0, 1.9]} hideY xTicks={[160, 180, 200, 220, 240, 260]} xLabel="product size (bp)" legend={false}
          series={[{ pts: peaks, color: C.ink }]} marks={homo ? [{ x: sizes[0], label: `${sizes[0]} bp`, color: C.blue }] : [{ x: sizes[0], label: `${sizes[0]}`, color: C.blue }, { x: sizes[1], label: `${sizes[1]}`, color: C.orange, row: 1 }]} desc="אלקטרופרוגרמה: פיק לכל אורך תוצר" />
        <Gel height={230} lanes={[{ name: "הפרט", bands: homo ? [{ size: sizes[0], color: C.ink }] : [{ size: sizes[0], color: C.blue }, { size: sizes[1], color: C.orange }] }]} ticks={[160, 180, 200, 220, 250]} min={150} max={270} label="אותה דגימה בג׳ל" />
      </div>
      <Note tone={homo ? "warn" : "good"}><Rich text={`אורך התוצר = ${FLANK} (הרצף הקבוע) + ${u} × מספר החזרות. אלל אחד: **${FLANK} + ${u}×${n1} = ${sizes[0]} bp**. אלל שני: **${FLANK} + ${u}×${n2} = ${sizes[1]} bp**. ${homo ? "האללים זהים, ולכן יש פס אחד: **הומוזיגוט**." : "שני אורכים, שני פסים: **הטרוזיגוט**. רואים את שני האללים, ולכן הסמן קו־דומיננטי."}`} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- is this repeat good enough for an SSR marker? */

const NEED = { 1: 14, 2: 12, 3: 8, 4: 6, 5: 6, 6: 6 };
export function SsrFind({ sequence = "" }) {
  const hits = useMemo(() => {
    const out = [];
    for (const m of sequence.matchAll(/([ACGT]{1,6}?)\1{3,}/g)) {
      const u = m[1].length, n = m[0].length / u;
      if (u === 1 && n < 5) continue;
      out.push({ at: m.index, len: m[0].length, unit: m[1], n, u, left: m.index, right: sequence.length - m.index - m[0].length });
    }
    return out;
  }, [sequence]);
  const [k, setK] = useState(null);
  const h = k == null ? null : hits[k];
  const parts = [];
  let pos = 0;
  hits.forEach((x, i) => { parts.push(sequence.slice(pos, x.at)); parts.push(i); pos = x.at + x.len; });
  parts.push(sequence.slice(pos));
  const enough = h && h.n > NEED[h.u], room = h && Math.min(h.left, h.right) >= 18;
  return (
    <>
      <div className="alab-seq" dir="ltr">
        {parts.map((x, i) => typeof x === "string" ? <React.Fragment key={i}>{x}</React.Fragment>
          : <button key={i} type="button" className={x === k ? "is-on" : ""} aria-pressed={x === k} onClick={() => setK(x)}>{sequence.substr(hits[x].at, hits[x].len)}</button>)}
      </div>
      {!h && <Note>לחצי על כל אחד מהרצפים המודגשים ובדקי אם אפשר לפתח ממנו סמן SSR.</Note>}
      {h && <>
        <Stats items={[
          ["היחידה החוזרת", `${h.unit} (${h.u} ${h.u === 1 ? "base" : "bases"})`],
          ["מספר החזרות", `${h.n}  (צריך יותר מ־${NEED[h.u]})`, enough ? "good" : "warn"],
          ["בסיסים לפני החזרות", h.left, h.left >= 18 ? "good" : "warn"],
          ["בסיסים אחרי החזרות", h.right, h.right >= 18 ? "good" : "warn"]
        ]} />
        <Note tone={enough && room ? "good" : "warn"}><Rich text={!enough ? `**לא מתאים.** יש ${h.n} חזרות, והסף ליחידה באורך ${h.u} הוא יותר מ־${NEED[h.u]}. מעט חזרות = מעט שונות בין פרטים.`
          : !room ? `**מספיק חזרות, אבל אין איפה להניח פריימר.** אחרי החזרות נשארו רק ${h.right} בסיסים, ופריימר צריך בערך 20. לכן גם הרצף הזה נפסל.`
            : `**מתאים!** ${h.n} חזרות, ומשני הצדדים יש מספיק רצף ייחודי לפריימרים. מניחים פריימר אחד לפני החזרות ואחד אחריהן.`} /></Note>
      </>}
    </>
  );
}

/* ---------------------------------------------------------------- unequal crossing over */

export function Unequal() {
  const [k, setK] = useState(2);
  const N = 5, cut = 3, u = 46, x0 = 130;
  const rep = (x, y, col, key) => <path key={key} d={`M${x},${y - 8} h30 v-5 l13,13 l-13,13 v-5 h-30 z`} fill={col} />;
  const products = [
    [...Array(cut).fill(C.blue), ...Array(N - cut + k).fill(C.orange)],
    [...Array(cut - k).fill(C.orange), ...Array(N - cut).fill(C.blue)]
  ];
  const cx = x0 + cut * u - 1;
  return (
    <>
      <Slider label="בכמה חזרות הוסטו הכרומטידות זו מזו?" value={k} min={0} max={3} onChange={setK} />
      <figure className="ilab-fig">
        <svg viewBox="0 0 620 270" role="img" aria-label="שחלוף לא שווה בין שתי כרומטידות אחיות" direction="ltr">
          <line x1="10" x2="600" y1="36" y2="36" stroke="#163c2b" strokeWidth="3" />{Array.from({ length: N }, (_, i) => rep(x0 + i * u, 36, C.blue, i))}
          <line x1="10" x2="600" y1="86" y2="86" stroke="#163c2b" strokeWidth="3" />{Array.from({ length: N }, (_, i) => rep(x0 + (i + k) * u, 86, C.orange, i))}
          <line x1={cx} x2={cx} y1="16" y2="106" stroke={C.red} strokeWidth="3" strokeDasharray="6 4" />
          <text x={cx + 8} y="126" className="glab-mark" fill={C.red}>crossover</text>
          <text x={cx - 60} y="144" fontSize="22" fill="#4d6358">↓</text>
          {products.map((p, r) => <g key={r}><line x1="10" x2="600" y1={180 + r * 50} y2={180 + r * 50} stroke="#163c2b" strokeWidth="3" />{p.map((c, i) => rep(x0 + i * u, 180 + r * 50, c, i))}<text x="20" y={172 + r * 50} className="glab-mark">× {p.length}</text></g>)}
        </svg>
        <figcaption>כל חץ הוא יחידה חוזרת אחת. בשתי הכרומטידות יש 5 חזרות לפני השחלוף.</figcaption>
      </figure>
      <Note tone={k ? "good" : undefined}><Rich text={k ? `החזרות זהות, ולכן קל להן להתיישר לא במקום. התוצאה: אלל של **${N + k}** חזרות ואלל של **${N - k}**. הסכום נשאר ${2 * N}: מה שאחת הרוויחה, השנייה הפסידה.${k === 2 ? " זו בדיוק הדוגמה מהשקופית: 5 kb הפך ל־7 kb ול־3 kb." : ""}` : "יישור מדויק: השחלוף לא משנה כלום. שתי הכרומטידות נשארות עם 5 חזרות."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- parentage, locus by locus */

export function Parentage({ child = "הילד", loci = [], candidates = [], motherKnown = false, role = "האב" }) {
  const [c, setC] = useState(candidates[0]);
  const rows = loci.map(l => {
    const own = l.child.length === 1 ? [l.child[0], l.child[0]] : l.child, cand = l.who[c];
    const paternal = motherKnown ? [...new Set([l.mother.includes(own[0]) && own[1], l.mother.includes(own[1]) && own[0]].filter(Boolean))] : [...new Set(own)];
    const hit = paternal.filter(a => cand.includes(a));
    const other = hit.length === 1 ? (own[0] === own[1] ? own[0] : own.find(a => a !== hit[0])) : null;
    return { ...l, own, cand, paternal, hit, other, ok: hit.length > 0 };
  });
  const bad = rows.filter(r => !r.ok).length;
  const fmt = a => [...new Set(a)].join(" / ");
  return (
    <>
      <Seg label="את מי בודקים?" value={c} onChange={setC} options={candidates.map(x => ({ value: x, label: x }))} />
      <div className="v2-table-scroll" role="region" aria-label="השוואת האללים" tabIndex={0}>
        <table className="alab-table">
          <thead><tr><th>סמן</th><th>{child}</th>{motherKnown && <><th>האם</th><th>חייב לבוא מ{role}</th></>}<th>{c}</th><th>אלל משותף?</th>{!motherKnown && <th>מה נשאר לאם</th>}</tr></thead>
          <tbody>{rows.map(r => (
            <tr key={r.name} className={r.ok ? "" : "is-bad"}>
              <th><bdi>{r.name}</bdi></th><td><bdi>{fmt(r.own)}</bdi></td>
              {motherKnown && <><td><bdi>{fmt(r.mother)}</bdi></td><td><b><bdi>{r.paternal.join(" או ")}</bdi></b></td></>}
              <td><bdi>{fmt(r.cand)}</bdi></td><td>{r.ok ? <>✓ <bdi>{r.hit.join(", ")}</bdi></> : "✗ אין"}</td>
              {!motherKnown && <td><bdi>{r.ok ? (r.other ?? "לא ידוע") : "–"}</bdi></td>}
            </tr>
          ))}</tbody>
        </table>
      </div>
      <Note tone={bad ? "warn" : "good"}><Rich text={bad ? `**${c} נשלל.** ב־${bad} מתוך ${rows.length} סמנים אין לו אף אלל ש${child} יכול היה לקבל ממנו.${bad === 1 ? " (סמן בודד שלא מתאים יכול להיות גם מוטציה, ולכן בפועל בודקים עוד סמנים.)" : ""}` : `**אי אפשר לשלול את ${c}.** בכל ${rows.length} הסמנים יש אלל משותף. זה לא \"מוכיח\" הורות: כדי לחזק בודקים עוד סמנים${motherKnown ? "" : ", ואם אפשר גם את האם"}.`} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- band sharing */

const BANDS = 12;
const PRESET = {
  twins: { label: "תאומים זהים", a: [0, 2, 3, 5, 6, 8, 10, 11], b: [0, 2, 3, 5, 6, 8, 10, 11] },
  sibs: { label: "אחים", a: [0, 2, 3, 5, 6, 8, 10, 11], b: [0, 1, 3, 5, 7, 8, 9, 11] },
  far: { label: "אנשים זרים", a: [0, 2, 3, 5, 6, 8, 10, 11], b: [1, 2, 4, 7, 9, 10] }
};
export function Bands() {
  const [a, setA] = useState(PRESET.sibs.a);
  const [b, setB] = useState(PRESET.sibs.b);
  const same = (x, y) => x.length === y.length && x.every(v => y.includes(v));
  const cur = Object.keys(PRESET).find(k => same(PRESET[k].a, a) && same(PRESET[k].b, b));
  const flip = (set, i) => set(s => s.includes(i) ? s.filter(v => v !== i) : [...s, i]);
  const Na = a.length, Nb = b.length, Nab = a.filter(v => b.includes(v)).length, Nd = Na + Nb - 2 * Nab, sum = Na + Nb;
  const lane = (name, s, other, set) => (
    <div className="alab-lane">
      <b><bdi>{name}</bdi></b>
      {Array.from({ length: BANDS }, (_, i) => (
        <button key={i} type="button" aria-pressed={s.includes(i)} aria-label={`פס ${i + 1} בדגם ${name}`}
          className={s.includes(i) ? (other.includes(i) ? "is-shared" : "is-only") : ""} onClick={() => flip(set, i)}><i /></button>
      ))}
    </div>
  );
  return (
    <>
      <Seg label="דוגמה מוכנה" value={cur} onChange={k => { setA(PRESET[k].a); setB(PRESET[k].b); }} options={Object.entries(PRESET).map(([value, x]) => ({ value, label: x.label }))} />
      <div className="ilab-side">
        <div className="ilab-col">
          <Stats items={[["Na: פסים ב־a", Na], ["Nb: פסים ב־b", Nb], ["Nab: משותפים (ירוק)", Nab], ["Nd: שונים (כתום)", Nd]]} />
          <Note tone="good"><bdi dir="ltr">BS = 2·{Nab} / ({Na}+{Nb}) = <b>{sum ? (2 * Nab / sum).toFixed(2) : "0"}</b></bdi><br /><bdi dir="ltr">P = {Nd} / ({Na}+{Nb}) = <b>{sum ? (Nd / sum).toFixed(2) : "0"}</b></bdi></Note>
        </div>
        <div className="alab-lanes" dir="ltr">{lane("a", a, b, setA)}{lane("b", b, a, setB)}</div>
      </div>
      <Note><Rich text="לחצי על פסים כדי להוסיף או להוריד. שימי לב: **BS + P = 1** תמיד. BS מודד דמיון, ו־P מודד שונות. מספיק לחשב אחד." /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- AFLP: why selective bases */

export function Aflp() {
  const [e, setE] = useState(1);
  const [m, setM] = useState(1);
  const [G, setG] = useState(900);
  const start = (2 * G * 1e6) / 4096, n = start / 4 ** (e + m);
  const bands = useMemo(() => { const r = rng(7); return Array.from({ length: 300 }, () => 55 * Math.exp(r.u() * Math.log(500 / 55))); }, []);
  const shown = Math.min(Math.round(n), 300), smear = n > 250, good = n >= 30 && n <= 250;
  const tail = (k, s) => s.slice(0, k);
  return (
    <>
      <div className="glab-controls">
        <Slider label="בסיסים סלקטיביים בצד EcoRI" value={e} min={0} max={3} onChange={setE} show={`+${e}`} />
        <Slider label="בסיסים סלקטיביים בצד MseI" value={m} min={0} max={3} onChange={setM} show={`+${m}`} />
        <Seg label="גודל הגנום" value={G} onChange={setG} options={[{ value: 120, label: "120 Mb" }, { value: 900, label: "900 Mb" }, { value: 3000, label: "3000 Mb" }]} />
      </div>
      <div className="ilab-side">
        <div className="ilab-col">
          <div className="alab-primer" dir="ltr"><span>GTAGACTGCGTACC<u>AATTC</u><b>{tail(e, "ACT") || " "}</b> →</span><span>← <b>{[...tail(m, "CAG")].reverse().join("") || " "}</b><u>AAT</u>GAGTCCTGAGTA</span></div>
          <Stats items={[
            ["מקטעי EcoRI–MseI בגנום (בערך)", Math.round(start).toLocaleString("en")],
            ["איזה חלק מהם מוגבר", `1 / ${(4 ** (e + m)).toLocaleString("en")}`],
            ["כמה פסים יהיו", Math.round(n).toLocaleString("en"), good ? "good" : "warn"]
          ]} />
        </div>
        <Gel height={300} lanes={[{ name: "AFLP", smear, bands: bands.slice(0, shown).map(size => ({ size, thin: true, faint: smear })) }]} ticks={[50, 100, 200, 300, 500]} min={50} max={520} label="הדגם שיתקבל (סימולציה)" />
      </div>
      <Note tone={good ? "good" : "warn"}><Rich text={smear ? "**יותר מדי מקטעים**: הכול נמרח ואי אפשר לקרוא. הוסיפי בסיסים סלקטיביים." : good ? "**אפשר לקרוא.** מספיק פסים כדי ללמוד על הרבה אתרים בבת אחת, ולא יותר מדי." : "**מעט מדי פסים**: נשאר מעט מידע על הגנום. הורידי בסיס סלקטיבי."} /> <Rich text="כל בסיס שמוסיפים לקצה ה־3׳ של הפריימר משאיר בערך **רבע** מהמקטעים, כי הוא חייב להתאים לבסיס הבא ברצף." /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- sequencing by synthesis */

const BASE = { A: "#e0312f", C: "#257de0", G: "#d9a400", T: "#0b8a63" };
const CLUSTERS = [{ x: 18, y: 55, s: "GCTGA" }, { x: 50, y: 24, s: "TAAGT" }, { x: 50, y: 78, s: "CTTAG" }, { x: 82, y: 55, s: "AGCCG" }];
export function Sbs() {
  const [n, setN] = useState(1);
  return (
    <>
      <div className="ilab-side">
        <div className="alab-reads">
          {CLUSTERS.map((c, i) => (
            <div key={i}><span>אשכול {i + 1}</span><code dir="ltr">{[...c.s].map((b, j) => <b key={j} style={{ background: j < n ? BASE[b] : LIGHT, color: j < n ? "#fff" : "#9aa8a1", outline: j === n - 1 ? "3px solid #163c2b" : "none" }}>{j < n ? b : "·"}</b>)}</code></div>
          ))}
        </div>
        <figure className="ilab-fig">
          <svg viewBox="0 0 100 100" role="img" aria-label={`צילום ה־flow cell במחזור ${n}`} style={{ background: "#26323b" }}>
            {CLUSTERS.map((c, i) => { const b = c.s[n - 1]; return <g key={i}><circle cx={c.x} cy={c.y} r="11" fill={BASE[b]} stroke="#fff" strokeWidth="1" /><text x={c.x} y={c.y + 4} textAnchor="middle" fontSize="11" fontWeight="800" fill="#fff">{b}</text></g>; })}
          </svg>
          <figcaption>התמונה של מחזור <bdi>{n}</bdi></figcaption>
        </figure>
      </div>
      <div className="glab-actions">
        <button type="button" disabled={n === 5} onClick={() => setN(n + 1)}>מחזור נוסף ←</button>
        <button type="button" disabled={n === 1} onClick={() => setN(1)}>מההתחלה</button>
      </div>
      <Note tone={n === 5 ? "good" : undefined}><Rich text={n < 5 ? "בכל מחזור נוסף **בסיס אחד בלבד** לכל אשכול, הלייזר מאיר, ומצלמים. אחר כך מסירים את הצבע ואת החסימה שבקצה ה־3׳, ועוברים לבסיס הבא." : "חמש תמונות נתנו חמש אותיות לכל אשכול. אשכול 1 נקרא **GCTGA**. זה תחילת הקריאה שבשקופית 21, שם משווים אותה לרצף הייחוס."} /></Note>
    </>
  );
}
