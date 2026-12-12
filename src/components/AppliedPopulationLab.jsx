import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Slider, Stats, Plot, C, range, rng } from "./labKit";

/* Interactive models about genetic variation, linkage, forensic statistics, GWAS and mapping
   populations (registered in AppliedLab.jsx). Populations here are simulated. */

const pct = (v, d = 0) => `${(100 * v).toFixed(d)}%`;

/* ---------------------------------------------------------------- gene diversity as an area */

const MARKERS = { I: { label: "סמן I", L: 5, p: .2 }, II: { label: "סמן II", L: 5, p: .6 }, III: { label: "סמן III", L: 10, p: .1 } };
export function GeneDiv({ presets = true, start }) {
  const [L, setL] = useState(start?.L ?? 2);
  const [p1, setP1] = useState(start?.p ?? .5);
  const freqs = [p1, ...Array(L - 1).fill((1 - p1) / (L - 1))];
  const sum = freqs.reduce((s, p) => s + p * p, 0), H = 1 - sum, max = (L - 1) / L;
  const at = freqs.map((_, i) => freqs.slice(0, i).reduce((a, b) => a + b, 0));
  const equal = Math.abs(p1 - 1 / L) < .006;
  const cur = Object.keys(MARKERS).find(k => MARKERS[k].L === L && Math.abs(MARKERS[k].p - p1) < .004);
  return (
    <>
      <div className="glab-controls">
        {presets && <Seg label="הסמנים משאלה 5 בתרגול" value={cur} onChange={k => { setL(MARKERS[k].L); setP1(MARKERS[k].p); }} options={Object.entries(MARKERS).map(([value, x]) => ({ value, label: x.label }))} />}
        <Slider label="מספר האללים L" value={L} min={2} max={12} onChange={v => { setL(v); setP1(1 / v); }} />
        <Slider label="שכיחות האלל הראשון" value={p1} min={.02} max={.98} step={.01} onChange={setP1} show={p1.toFixed(2)} />
        <div className="glab-actions"><button type="button" disabled={equal} onClick={() => setP1(1 / L)}>שכיחויות שוות</button></div>
      </div>
      <div className="ilab-side">
        <div className="ilab-col">
          <Stats items={[["הומוזיגוטים: Σp²", sum.toFixed(2)], ["הטרוזיגוטים: H = 1 − Σp²", H.toFixed(2), "good"], ["המקסימום ל־L אללים: (L−1)/L", max.toFixed(2)]]} />
          <Note tone={equal ? "good" : undefined}><Rich text={equal ? `כל האללים שווים, ולכן **H = Hmax = ${max.toFixed(2)}**. אי אפשר להגיע ליותר עם ${L} אללים.` : `אלל אחד ${p1 > 1 / L ? "נפוץ" : "נדיר"} מהשאר, ולכן H נמוך מהמקסימום ב־${(max - H).toFixed(2)}.`} /></Note>
        </div>
        <figure className="ilab-fig">
          <svg viewBox="-2 -2 204 204" role="img" aria-label={`ריבוע פאנט לפי שכיחויות: ${pct(H)} הטרוזיגוטים`} direction="ltr">
            <rect width="200" height="200" fill="#cfe3fa" />
            {freqs.map((p, i) => <rect key={i} x={at[i] * 200} y={at[i] * 200} width={p * 200} height={p * 200} fill={C.orange} />)}
            {at.slice(1).map((v, i) => <g key={i} stroke="#fff" strokeWidth="1.2"><line x1={v * 200} x2={v * 200} y1="0" y2="200" /><line y1={v * 200} y2={v * 200} x1="0" x2="200" /></g>)}
          </svg>
          <figcaption><b style={{ color: "#b4410a" }}>כתום</b>: שני אללים זהים. <b style={{ color: "#1c5fae" }}>כחול</b>: הטרוזיגוטים. השטח הוא השכיחות.</figcaption>
        </figure>
      </div>
      <Plot height={190} x={[1, 40]} y={[0, 1]} xTicks={[2, 5, 10, 20, 30, 40]} yTicks={[0, .5, 1]} xLabel="number of alleles (L)" yLabel="H" desc="הטרוזיגוטיות מקסימלית לפי מספר האללים"
        series={[{ name: "Hmax", color: C.blue, pts: range(1, 40, 78).map(x => [x, (x - 1) / x]) }, { name: "H של הסמן הזה", color: C.orange, dots: true, r: 6, pts: [[L, H]] }]} />
    </>
  );
}

/* ---------------------------------------------------------------- forces that move allele frequencies */

const FORCES = {
  none: { label: "אין כוחות (הרדי־ויינברג)" },
  drift: { label: "סחף גנטי", ctl: { label: "גודל האוכלוסייה N", opts: [10, 30, 100, 1000] }, start: 30 },
  select: { label: "ברירה טבעית", ctl: { label: "היתרון של אלל A", opts: [.02, .05, .15] }, start: .05 },
  migrate: { label: "הגירה", ctl: { label: "שיעור המהגרים בכל דור", opts: [.01, .05, .1] }, start: .05 },
  mutate: { label: "מוטציה", ctl: { label: "קצב המוטציה לדור", opts: [.00001, .0001, .001] }, start: .00001 }
};
export function Forces() {
  const [f, setF] = useState("none");
  const [k, setK] = useState(null);
  const [seed, setSeed] = useState(3);
  const spec = FORCES[f], T = 40;
  const runs = useMemo(() => {
    const r = rng(seed * 101 + 7), reps = f === "drift" ? 6 : 1;
    return Array.from({ length: reps }, () => {
      let p = .5; const out = [[0, p]];
      for (let t = 1; t <= T; t++) {
        if (f === "drift") { let c = 0; for (let i = 0; i < 2 * k; i++) if (r.u() < p) c++; p = c / (2 * k); }
        if (f === "select") p = (p * (1 + k)) / (1 + k * p);
        if (f === "migrate") p = p * (1 - k) + .9 * k;
        if (f === "mutate") p = p * (1 - k);
        out.push([t, p]);
      }
      return out;
    });
  }, [f, k, seed]);
  const ends = runs.map(x => x[T][1]), lost = ends.filter(p => p === 0 || p === 1).length;
  const text = {
    none: "אוכלוסייה ענקית, זיווג אקראי, בלי ברירה, הגירה או מוטציה: **התדירות לא זזה**. זה קו הבסיס שמשווים אליו.",
    drift: `שש אוכלוסיות זהות, רק מקרה. באוכלוסייה קטנה הקווים מתפזרים${lost ? `, וב־${lost} מהן אלל אחד כבר **נעלם**` : ""}. כשה־N גדול, הסחף כמעט לא מורגש.`,
    select: "האלל בעל היתרון עולה בכל דור, באותו כיוון. ככל שהיתרון גדול יותר, השינוי מהיר יותר.",
    migrate: "המהגרים באים מאוכלוסייה שבה התדירות של A היא 0.9, ולכן התדירות המקומית **נמשכת אליה**.",
    mutate: k < .0005 ? "מוטציה יוצרת אללים חדשים, אבל **לבדה כמעט לא מזיזה** תדירויות. לכן האלל הנדיר בלוקוס פולימורפי חייב להיות שכיח יותר מקצב המוטציה." : "גם בקצב גבוה מאוד (לא מציאותי לרוב האתרים) השינוי איטי."
  }[f];
  return (
    <>
      <div className="glab-controls">
        <Seg label="איזה כוח פועל?" value={f} onChange={v => { setF(v); setK(FORCES[v].start ?? null); }} options={Object.entries(FORCES).map(([value, x]) => ({ value, label: x.label }))} />
        {spec.ctl && <Seg label={spec.ctl.label} value={k} onChange={setK} options={spec.ctl.opts.map(v => ({ value: v, label: String(v < .001 ? (v === .00001 ? "0.00001" : "0.0001") : v) }))} />}
      </div>
      <Plot height={230} x={[0, T]} y={[0, 1]} xTicks={[0, 10, 20, 30, 40]} yTicks={[0, .25, .5, .75, 1]} xLabel="generations" yLabel="frequency of A" legend={false} desc="תדירות אלל A לאורך 40 דורות"
        series={runs.map((pts, i) => ({ pts, color: i ? "#7fa8d8" : C.blue, name: runs.length === 1 ? "p" : undefined }))} marks={f === "migrate" ? [{ y: .9, label: "migrants: 0.9", color: C.orange }] : []} />
      {f === "drift" && <div className="glab-actions"><button type="button" onClick={() => setSeed(seed + 1)}>הרצה נוספת</button></div>}
      <Note><Rich text={text} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- heritability and selection */

export function Heritability() {
  const [h, setH] = useState(.3);
  const N = 60, K = 12;
  const base = useMemo(() => { const r = rng(21); const z = a => { const m = a.reduce((x, y) => x + y, 0) / N, s = Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / N); return a.map(v => (v - m) / s); }; return { g: z(Array.from({ length: N }, () => r.n())), e: z(Array.from({ length: N }, () => r.n())) }; }, []);
  const an = base.g.map((g, i) => ({ g, p: Math.sqrt(h) * g + Math.sqrt(1 - h) * base.e[i] }));
  const chosen = new Set([...an].sort((a, b) => b.p - a.p).slice(0, K)), best = new Set([...an].sort((a, b) => b.g - a.g).slice(0, K));
  const right = [...chosen].filter(x => best.has(x)).length;
  return (
    <>
      <Slider label="תורשתיות H² = Vg / Vp" value={h} min={.05} max={1} step={.05} onChange={setH} show={h.toFixed(2)} />
      <div className="alab-var" aria-label="חלוקת השונות הפנוטיפית"><span style={{ flexGrow: h, background: C.blue }}>{h > .15 && <bdi>Vg {pct(h)}</bdi>}</span>{h < 1 && <span style={{ flexGrow: 1 - h, background: "#8a9a92" }}>{1 - h > .15 && <bdi>Ve {pct(1 - h)}</bdi>}</span>}</div>
      <Plot height={270} x={[-3.2, 3.2]} y={[-3, 3]} xTicks={[-3, -2, -1, 0, 1, 2, 3]} yTicks={[-2, 0, 2]} xLabel="phenotype (what we measure)" yLabel="genetic value" desc="60 פרטים: פנוטיפ מול ערך גנטי"
        series={[{ name: "לא נבחרו", color: "#b3bfb9", dots: true, pts: an.filter(x => !chosen.has(x)).map(x => [x.p, x.g]) }, { name: "12 הפרטים שהמטפח בחר", color: C.orange, dots: true, r: 5.5, pts: [...chosen].map(x => [x.p, x.g]) }]} />
      <Note tone={right >= 9 ? "good" : right <= 5 ? "warn" : undefined}><Rich text={`המטפח בחר את 12 הפרטים שנראים הכי טוב. רק **${right} מתוך 12** הם באמת בעלי הגנוטיפ הטוב ביותר. ${h >= .7 ? "כשהתורשתיות גבוהה, הפנוטיפ מספר את האמת על הגנוטיפ." : h <= .35 ? "כשהתורשתיות נמוכה, רוב ההבדלים באים מהסביבה, והבחירה לפי מראה מטעה. כאן **סמן DNA** עוזר במיוחד." : "חלק מהנבחרים פשוט גדלו בתנאים טובים."}`} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- linkage equilibrium / disequilibrium */

const POPS = { one: { label: "אוכלוסייה 1", n: [2, 2, 2, 1] }, two: { label: "אוכלוסייה 2", n: [3, 0, 0, 4] } };
export function Ld() {
  const [n, setN] = useState(POPS.one.n); // M1A1, M1A2, M2A1, M2A2
  const [r, setR] = useState(.05);
  const T = n.reduce((a, b) => a + b, 0), x = n.map(v => v / T);
  const M1 = x[0] + x[1], A1 = x[0] + x[2], D = x[0] - M1 * A1, den = M1 * (1 - M1) * A1 * (1 - A1);
  const r2 = den > 1e-9 ? D * D / den : null;
  const ex = [M1 * A1, M1 * (1 - A1), (1 - M1) * A1, (1 - M1) * (1 - A1)];
  const cur = Object.keys(POPS).find(k => POPS[k].n.every((v, i) => v === n[i]));
  const names = ["M1A1", "M1A2", "M2A1", "M2A2"];
  const bump = (i, d) => setN(n.map((v, j) => j === i ? Math.max(0, Math.min(30, v + d)) : v));
  return (
    <>
      <Seg label="הנתונים" value={cur} onChange={k => setN(POPS[k].n)} options={Object.entries(POPS).map(([value, p]) => ({ value, label: p.label }))} />
      <div className="alab-hap">
        {names.map((name, i) => (
          <div key={name}>
            <b dir="ltr">{name}</b>
            <span className="alab-step"><button type="button" aria-label={`הורידי ${name}`} disabled={!n[i] || T === 1} onClick={() => bump(i, -1)}>−</button><em>{n[i]}</em><button type="button" aria-label={`הוסיפי ${name}`} onClick={() => bump(i, 1)}>+</button></span>
            <small>נצפה <bdi>{pct(x[i])}</bdi> · צפוי <bdi>{pct(ex[i])}</bdi></small>
          </div>
        ))}
      </div>
      <Note tone={r2 == null ? "warn" : r2 < .12 ? undefined : "good"}><Rich text={r2 == null ? "באחד האתרים יש רק אלל אחד. בלי שונות אי אפשר לבדוק תאחיזה." : r2 < .12 ? `הנצפה קרוב לצפוי באקראי: **Linkage equilibrium**. אם אני יודעת את הסמן, זה לא עוזר לי לנחש את התכונה. (r² = ${r2.toFixed(2)})` : `הנצפה רחוק מהצפוי: **Linkage disequilibrium**. הסמן מנבא את התכונה. (r² = ${r2.toFixed(2)}, כאשר 1 הוא ניבוי מושלם)`} /></Note>
      <Slider label="שיעור הרקומבינציה בין הסמן לגן" value={r} min={.005} max={.5} step={.005} onChange={setR} show={pct(r, 1)} />
      <Plot height={190} x={[0, 40]} y={[0, 1]} xTicks={[0, 10, 20, 30, 40]} yTicks={[0, .5, 1]} xLabel="generations" yLabel="LD left" legend={false} desc="כמה מה־LD נשאר אחרי דורות של רקומבינציה"
        series={[{ name: "LD", color: C.blue, pts: range(0, 40, 80).map(t => [t, (1 - r) ** t]) }]} />
      <Note><Rich text={`אחרי 10 דורות נשאר **${pct((1 - r) ** 10)}** מה־LD. סמן **קרוב** (רקומבינציה נמוכה) נשאר צמוד לגן לאורך דורות רבים. סמן רחוק מאבד את הקשר מהר.`} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- informative families */

const CASES = {
  dominant: { c1: { label: "Case 1", m: [1, 2, 3, 4] }, c2: { label: "Case 2", m: [2, 2, 1, 2] } },
  recessive: { c1: { label: "Case 1", m: [1, 2, 3, 4] }, c2: { label: "Case 2", m: [1, 2, 2, 2] } }
};
function Pair({ hap, sick, label, onCycle }) {
  return (
    <div className={`alab-pair${sick ? " is-sick" : ""}`}>
      <div dir="ltr">
        {hap.map((h, i) => <div className="alab-chrom" key={i}>{onCycle ? <button type="button" onClick={() => onCycle(i)} aria-label={`החלפת אלל הסמן M${h[0]}`}>M{h[0]}</button> : <span>M{h[0]}</span>}<i /><b className={h[1] === "a" ? "is-low" : ""}>{h[1]}</b></div>)}
      </div>
      <small>{label}</small>
    </div>
  );
}
export function InfoFamily({ modes = ["dominant", "recessive"], start }) {
  const [mode, setMode] = useState(start || modes[0]);
  const [m, setM] = useState(CASES[mode].c1.m);
  const genes = mode === "dominant" ? ["A", "a", "a", "a"] : ["A", "a", "A", "a"];
  const hap = m.map((v, i) => [v, genes[i]]);
  const isSick = (g1, g2) => mode === "dominant" ? g1 === "A" || g2 === "A" : g1 === "a" && g2 === "a";
  const kids = [0, 1].flatMap(i => [2, 3].map(j => ({ hap: [hap[i], hap[j]], sick: isSick(hap[i][1], hap[j][1]), key: [hap[i][0], hap[j][0]].sort().map(v => "M" + v).join("/") })));
  const groups = {};
  kids.forEach(k => { (groups[k.key] ??= []).push(k.sick); });
  const say = Object.entries(groups).map(([k, v]) => ({ k, s: v.every(Boolean) ? "sick" : v.some(Boolean) ? "mix" : "ok" }));
  const mix = say.filter(x => x.s === "mix"), info = !mix.length;
  const cur = Object.keys(CASES[mode]).find(k => CASES[mode][k].m.every((v, i) => v === m[i]));
  const cyc = off => i => setM(m.map((v, j) => j === off + i ? v % 4 + 1 : v));
  const sickHomo = mode === "dominant" ? m[0] === m[1] : m[0] === m[1] || m[2] === m[3];
  return (
    <>
      <div className="glab-controls">
        {modes.length > 1 && <Seg label="המחלה" value={mode} onChange={v => { setMode(v); setM(CASES[v].c1.m); }} options={[{ value: "dominant", label: "דומיננטית (A חולה)" }, { value: "recessive", label: "רצסיבית (aa חולה)" }]} />}
        <Seg label="המקרה מהשיעור" value={cur} onChange={k => setM(CASES[mode][k].m)} options={Object.entries(CASES[mode]).map(([value, x]) => ({ value, label: x.label }))} />
      </div>
      <p className="glab-cross">לחצי על אלל של סמן אצל ההורים כדי להחליף אותו.</p>
      <div className="alab-family">
        <Pair hap={hap.slice(0, 2)} sick={mode === "dominant"} label={mode === "dominant" ? "הורה חולה" : "הורה נשא"} onCycle={cyc(0)} /><span>×</span>
        <Pair hap={hap.slice(2)} sick={false} label={mode === "dominant" ? "הורה בריא" : "הורה נשא"} onCycle={cyc(2)} />
      </div>
      <div className="alab-family alab-kids">{kids.map((k, i) => <Pair key={i} hap={k.hap} sick={k.sick} label={k.sick ? "ילד/ה חולה" : "ילד/ה בריא/ה"} />)}</div>
      <dl className="glab-stats">{say.map(x => <div key={x.k} className={x.s === "mix" ? "is-warn" : "is-good"}><dt><bdi>{x.k}</bdi></dt><dd style={{ fontSize: 16 }}>{x.s === "sick" ? "תמיד חולה" : x.s === "ok" ? "תמיד בריא" : "אי אפשר לדעת"}</dd></div>)}</dl>
      <Note tone={info ? "good" : "warn"}><Rich text={info ? "**משפחה אינפורמטיבית.** לפי הסמן לבדו יודעים מי חולה ומי בריא (כל עוד לא הייתה רקומבינציה)." : `**לא אינפורמטיבית.** הגנוטיפ ${mix.map(x => x.k).join(" ו־")} מופיע גם אצל חולים וגם אצל בריאים. ${sickHomo ? (mode === "dominant" ? "הסיבה: ההורה החולה הומוזיגוט לסמן, ולכן לא רואים איזה כרומוזום הוא הוריש." : "הסיבה: אחד הנשאים הומוזיגוט לסמן, ולכן לא רואים איזה כרומוזום הוא הוריש.") : "הסיבה: לשני ההורים יש אללים זהים, ולכן לא יודעים מי הוריש מה."}`} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- probability of a random match */

const DOGS = { pluto: { label: "פלוטו (תרגול 3)", f: [.2, .5, .3] }, goni: { label: "גוני (הרצאה 3)", f: [.1, .2, .3] } };
const DBS = [{ value: 1e4, label: "10,000 כלבים" }, { value: 1e6, label: "מיליון" }, { value: 8e9, label: "8 מיליארד" }];
export function MatchProb({ start = "pluto" }) {
  const [f, setF] = useState(DOGS[start].f);
  const [db, setDb] = useState(1e4);
  const het = f.map(q => 2 * q * (1 - q)), P = het.reduce((a, b) => a * b, 1), exp = P * db;
  const cur = Object.keys(DOGS).find(k => DOGS[k].f.length === f.length && DOGS[k].f.every((v, i) => v === f[i]));
  const num = v => v >= 100 ? Math.round(v).toLocaleString("en") : v >= 1 ? v.toFixed(1) : v >= .001 ? v.toFixed(3) : v.toExponential(1).replace("e-", " × 10^−");
  return (
    <>
      <div className="glab-controls">
        <Seg label="השאלה" value={cur} onChange={k => setF(DOGS[k].f)} options={Object.entries(DOGS).map(([value, x]) => ({ value, label: x.label }))} />
        <Seg label="גודל המאגר" value={db} onChange={setDb} options={DBS} />
      </div>
      <div className="alab-loci">
        {f.map((q, i) => (
          <div key={i}>
            <Slider label={`סמן ${i + 1}: שכיחות האלל הנדיר`} value={q} min={.05} max={.5} step={.05} onChange={v => setF(f.map((x, j) => j === i ? +v.toFixed(2) : x))} show={q.toFixed(2)} />
            <bdi dir="ltr">2·{q.toFixed(2)}·{(1 - q).toFixed(2)} = <b>{het[i].toFixed(3).replace(/0$/, "")}</b></bdi>
          </div>
        ))}
      </div>
      <div className="glab-actions">
        <button type="button" disabled={f.length >= 13} onClick={() => setF([...f, .2])}>הוספת סמן +</button>
        <button type="button" disabled={f.length <= 1} onClick={() => setF(f.slice(0, -1))}>הורדת סמן −</button>
      </div>
      <Stats items={[["מכפלת כל הערכים", P >= .001 ? `${P.toFixed(4)} = ${pct(P, 2)}` : num(P)], ["התאמות מקריות צפויות במאגר", num(exp), exp < .05 ? "good" : "warn"]]} />
      <Note tone={exp < .05 ? "good" : "warn"}><Rich text={exp >= 1 ? `במאגר צפויים בערך **${num(exp)}** פרטים שמתאימים **במקרה**. לכן התאמה לבדה לא אומרת שמצאנו את הפרט הנכון. הוסיפי סמנים.` : exp < .05 ? `עם ${f.length} סמנים כמעט אין סיכוי להתאמה מקרית. עכשיו להתאמה יש משקל.` : "הסיכוי להתאמה מקרית ירד, אבל עדיין לא זניח. עוד סמן או שניים יעזרו."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- GWAS */

const log10p = (chi) => { // −log10 of the p-value of a 1-df chi-square
  const z = Math.sqrt(Math.max(0, chi));
  if (z > 5) return (z * z / 2) / Math.LN10 + Math.log10(z * Math.sqrt(2 * Math.PI)) - Math.log10(2) - Math.log10(1 - 1 / (z * z) + 3 / z ** 4);
  let s = 0; const n = 400, h = z / n;
  for (let i = 0; i <= n; i++) { const x = i * h; s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * Math.exp(-x * x / 2); }
  return -Math.log10(Math.max(1e-12, 1 - 2 * (s * h / 3) / Math.sqrt(2 * Math.PI)));
};
const CHR = 22, PER = 40, HIT = 11 * PER + 22;
export function Gwas() {
  const [n, setN] = useState(1000);
  const [fc, setFc] = useState(.38);
  const f0 = .3;
  const noise = useMemo(() => { const r = rng(12); return Array.from({ length: CHR * PER }, () => -Math.log10(Math.max(1e-5, r.u()))); }, []);
  const a = Math.round(2 * n * fc), b = Math.round(2 * n * f0), pm = (a + b) / (4 * n);
  const chi = ((a - b) / (2 * n)) ** 2 / (pm * (1 - pm) * (2 / (2 * n))), top = log10p(chi);
  const val = noise.map((v, i) => { const d = Math.abs(i - HIT); return d < 6 ? Math.max(v, top * [1, .82, .6, .42, .25, .12][d]) : v; });
  const ymax = Math.max(10, Math.ceil(top * 1.12)), W = 640, H = 250, L = 44, B = 38, T = 14;
  const X = i => L + 6 + (i / (CHR * PER)) * (W - L - 16), Y = v => H - B - (v / ymax) * (H - B - T);
  const sig = top > 7.3, loose = noise.filter((v, i) => Math.abs(i - HIT) > 5 && v > 1.301).length;
  return (
    <>
      <div className="glab-controls">
        <Slider label="כמה חולים (וכמה ביקורת)" value={n} min={100} max={5000} step={100} onChange={setN} show={n.toLocaleString("en")} />
        <Slider label="שכיחות האלל בחולים (בביקורת: 0.30)" value={fc} min={.3} max={.5} step={.01} onChange={setFc} show={fc.toFixed(2)} />
      </div>
      <figure className="glab-plot" dir="ltr">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Manhattan plot של כל הכרומוזומים">
          {[0, ymax / 2, ymax].map(v => <g key={v}><line x1={L} x2={W - 8} y1={Y(v)} y2={Y(v)} stroke="#e6ece9" /><text x={L - 6} y={Y(v) + 4} textAnchor="end" className="glab-tick">{Math.round(v)}</text></g>)}
          {val.map((v, i) => { const h = Math.abs(i - HIT) < 6 && sig && v > 7.3; return <circle key={i} cx={X(i)} cy={Y(v)} r={h ? 4 : 2.2} fill={h ? C.red : ((i / PER) | 0) % 2 ? "#8fb0d6" : C.blue} />; })}
          <line x1={L} x2={W - 8} y1={Y(7.3)} y2={Y(7.3)} stroke={C.red} strokeDasharray="6 4" /><text x={W - 10} y={Y(7.3) - 5} textAnchor="end" className="glab-mark">p = 5×10⁻⁸</text>
          <line x1={L} x2={W - 8} y1={Y(1.301)} y2={Y(1.301)} stroke="#8a9a92" strokeDasharray="2 3" />
          {[1, 4, 8, 12, 16, 22].map(c => <text key={c} x={X((c - .5) * PER)} y={H - B + 16} textAnchor="middle" className="glab-tick">{c}</text>)}
          <text x={W / 2} y={H - 5} textAnchor="middle" className="glab-axis">chromosome</text>
          <text x="11" y={H / 2 - 10} textAnchor="middle" transform={`rotate(-90 11 ${H / 2 - 10})`} className="glab-axis">−log10(p)</text>
        </svg>
      </figure>
      <Stats items={[["−log10(p) של ה־SNP בכרומוזום 12", top.toFixed(1), sig ? "good" : "warn"], ["SNPs אחרים שעברו את p < .05 במקרה", loose]]} />
      <Note tone={sig ? "good" : "warn"}><Rich text={sig ? "השיא עבר את הסף הגנומי. גם **השכנים שלו** עולים, כי הם ב־LD איתו. לכן השיא מסמן **אזור**, ולא בהכרח את המוטציה שגורמת למחלה." : fc <= .3 ? "אין הבדל בין הקבוצות, ולכן אין שיא." : "יש הבדל בשכיחות, אבל הוא לא עבר את הסף. הגדילי את המדגם: אותו הבדל נעשה מובהק."} /> <Rich text="הקו האפור התחתון הוא p = .05. הרבה נקודות עוברות אותו **במקרה**, ולכן ב־GWAS משתמשים בסף מחמיר בהרבה. (נתונים מדומים)" /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- mapping populations, simulated */

const BINS = 50, GENE = 20;
const gamete = (pl, r) => { let s = r.u() < .5 ? 0 : 1; return pl[0].map((_, i) => { if (i && r.u() < .02) s = 1 - s; return pl[s][i]; }); };
const TYPES = {
  f2: { label: "F2" }, bc: { label: "BC1" }, nil: { label: "NIL", ctl: ["מספר הכלאות חוזרות", 1, 8] }, ril: { label: "RIL", ctl: ["דור", 2, 10] }
};
export function MapPop({ start = "f2", types = ["f2", "bc", "nil", "ril"] }) {
  const [t, setT] = useState(start);
  const [g, setG] = useState(2);
  const [seed, setSeed] = useState(1);
  const plants = useMemo(() => {
    const r = rng(seed * 977 + 5), zero = Array(BINS).fill(0), one = Array(BINS).fill(1), F1 = [one, zero];
    const meet = (a, b) => { for (let k = 0; k < 200; k++) { const x = a(); if (b(x)) return x; } return a(); };
    return Array.from({ length: 8 }, () => {
      if (t === "f2") return [gamete(F1, r), gamete(F1, r)];
      if (t === "bc") return [gamete(F1, r), zero];
      let pl = F1;
      if (t === "nil") { for (let k = 0; k < g; k++) pl = [meet(() => gamete(pl, r), x => x[GENE] === 1), zero]; return pl; }
      for (let k = 2; k <= g; k++) pl = [gamete(pl, r), gamete(pl, r)];
      return pl;
    });
  }, [t, g, seed]);
  let het = 0, donor = 0;
  plants.forEach(p => p[0].forEach((v, i) => { if (v !== p[1][i]) het++; donor += v + p[1][i]; }));
  const tot = 8 * BINS, homoExp = t === "f2" ? .5 : t === "bc" ? .5 : t === "nil" ? 1 - .5 ** g : 1 - .5 ** (g - 1), donorExp = t === "f2" || t === "ril" ? .5 : t === "bc" ? .25 : .5 ** (g + 1);
  const text = {
    f2: "**F2**: הכלאה עצמית של F1. בשני העותקים יש רקומבינציה, ולכן הרבה מידע. כל צמח שונה מאחיו, והטרוזיגוטיות גבוהה (כ־50%).",
    bc: "**Backcross**: F1 מוכלא שוב עם הקו המקבל. עותק אחד תמיד כחול לגמרי, ולכן רואים רקומבינציה רק בעותק השני.",
    nil: `**NIL**: בכל דור מכליאים שוב עם הקו המקבל, ובוחרים רק צמחים שנושאים את הגן הרצוי. אחרי ${g} הכלאות חוזרות נשאר מהתורם בערך ${pct(donorExp, donorExp < .05 ? 1 : 0)} מהגנום, ועוד **קטע סביב הגן** שנגרר איתו.`,
    ril: `**RIL**: הכלאה עצמית שוב ושוב, זרע אחד מכל צמח. בדור F${g} כבר **${pct(homoExp, homoExp > .9 ? 1 : 0)}** מהאתרים הומוזיגוטים. כל קו הוא פסיפס אחר של שני ההורים, ואפשר לזרוע אותו שוב ושוב.`
  }[t];
  return (
    <>
      <div className="glab-controls">
        {types.length > 1 && <Seg label="האוכלוסייה" value={t} onChange={v => { setT(v); setG(v === "nil" ? 3 : 4); }} options={types.map(value => ({ value, label: TYPES[value].label }))} />}
        {TYPES[t].ctl && <Slider label={TYPES[t].ctl[0]} value={g} min={TYPES[t].ctl[1]} max={TYPES[t].ctl[2]} onChange={setG} show={t === "ril" ? `F${g}` : g} />}
      </div>
      <figure className="ilab-fig">
        <svg viewBox="0 0 640 252" role="img" aria-label="כרומוזום אחד ב־8 צמחים, צבוע לפי ההורה שממנו הגיע" direction="ltr">
          {plants.map((p, i) => (
            <g key={i}>
              <text x="26" y={22 + i * 28 + 10} textAnchor="end" className="glab-tick">{i + 1}</text>
              {p.map((h, s) => h.map((v, j) => <rect key={`${s}-${j}`} x={36 + j * 11.9} y={16 + i * 28 + s * 11} width="12.2" height="9" fill={v ? C.orange : C.blue} />))}
            </g>
          ))}
          {t === "nil" && <><line x1={36 + (GENE + .5) * 11.9} x2={36 + (GENE + .5) * 11.9} y1="6" y2="244" stroke="#163c2b" strokeWidth="2" strokeDasharray="4 3" /><text x={44 + (GENE + .5) * 11.9} y="11" className="glab-tick">gene</text></>}
        </svg>
        <figcaption>כל זוג פסים הוא זוג כרומוזומים של צמח אחד. <b style={{ color: "#1c5fae" }}>כחול</b>: הקו המקבל (P1). <b style={{ color: "#b4410a" }}>כתום</b>: הקו התורם (P2).</figcaption>
      </figure>
      <Stats items={[["אתרים הומוזיגוטים: צפוי", pct(homoExp, homoExp > .9 ? 1 : 0)], ["הומוזיגוטים בצמחים שבתמונה", pct(1 - het / tot)], ["גנום מהתורם: צפוי", pct(donorExp, donorExp < .05 ? 1 : 0)], ["מהתורם בצמחים שבתמונה", pct(donor / (2 * tot))]]} />
      <div className="glab-actions"><button type="button" onClick={() => setSeed(seed + 1)}>צמחים אחרים</button></div>
      <Note><Rich text={text} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- introgression lines: which bin holds the gene? */

const IL = [ // bins carried from the donor, measured effect (%), significant?
  { n: "IL1-1", b: "AB", e: -4 }, { n: "IL1-2", b: "BC", e: 16, s: 1 }, { n: "IL1-3", b: "CDE", e: 20, s: 1 },
  { n: "IL1-4", b: "EFG", e: 6 }, { n: "IL1-5", b: "GHI", e: -16, s: 1 }, { n: "IL1-6", b: "IJ", e: 4 }
];
const BIN_W = { A: 11, B: 17, C: 10, D: 6, E: 12, F: 5, G: 7, H: 5, I: 16, J: 11 };
export function IlBins() {
  const [q, setQ] = useState("up");
  const [bin, setBin] = useState(null);
  const want = q === "up" ? ["IL1-2", "IL1-3"] : ["IL1-5"];
  const carry = bin ? IL.filter(x => x.b.includes(bin)).map(x => x.n) : [];
  const extra = carry.filter(x => !want.includes(x)), miss = want.filter(x => !carry.includes(x)), ok = bin && !extra.length && !miss.length;
  const letters = Object.keys(BIN_W), x0 = 70, k = 4.3, at = {}; let acc = x0; letters.forEach(l => { at[l] = acc; acc += BIN_W[l] * k; });
  const zero = 575;
  return (
    <>
      <Seg label="איזה גן מחפשים?" value={q} onChange={v => { setQ(v); setBin(null); }} options={[{ value: "up", label: "גן שמעלה את התכונה" }, { value: "down", label: "גן שמוריד את התכונה" }]} />
      <Seg label="באיזה bin הוא נמצא?" value={bin} onChange={setBin} options={letters.map(l => ({ value: l, label: "1" + l }))} />
      <figure className="ilab-fig">
        <svg viewBox="0 0 640 232" role="img" aria-label="שישה קווי IL: איזה קטע הגיע מהתורם ומה ההשפעה על התכונה" direction="ltr">
          {bin && <rect x={at[bin]} y="8" width={BIN_W[bin] * k} height="186" fill="#ffe9a8" />}
          {IL.map((x, i) => (
            <g key={x.n}>
              <text x={x0 - 8} y={30 + i * 31} textAnchor="end" className={want.includes(x.n) ? "glab-mark" : "glab-tick"}>{x.n}</text>
              {letters.map(l => <rect key={l} x={at[l]} y={18 + i * 31} width={BIN_W[l] * k + .5} height="14" fill={x.b.includes(l) ? "#2f9e44" : "#e0574c"} opacity={bin && l !== bin ? .55 : 1} />)}
              <rect x={x.e < 0 ? zero + x.e * 2.4 : zero} y={18 + i * 31} width={Math.abs(x.e) * 2.4} height="14" fill={x.s ? "#163c2b" : "#fff"} stroke="#163c2b" />
            </g>
          ))}
          <line x1={zero} x2={zero} y1="10" y2="200" stroke="#163c2b" />
          {letters.map(l => <text key={l} x={at[l] + BIN_W[l] * k / 2} y="214" textAnchor="middle" className={l === bin ? "glab-mark" : "glab-tick"}>1{l}</text>)}
          <text x={zero} y="214" textAnchor="middle" className="glab-tick">effect</text>
        </svg>
        <figcaption>ירוק: קטע מהתורם. אדום: הקו המקבל. עמודה מלאה: השפעה מובהקת. עמודה ריקה: לא מובהקת.</figcaption>
      </figure>
      <Note tone={ok ? "good" : bin ? "warn" : undefined}><Rich text={!bin ? `הקווים עם השפעה מובהקת: **${want.join(", ")}**. חפשי קטע שנמצא בהם, ורק בהם.`
        : ok ? `**נכון, 1${bin}.** ${q === "up" ? "זה הקטע היחיד שמשותף ל־IL1-2 ול־IL1-3, ולא נמצא באף קו בלי השפעה." : "IL1-5 נושא את 1G, 1H ו־1I. אבל 1G נמצא גם ב־IL1-4 ו־1I גם ב־IL1-6, ושניהם בלי השפעה. נשאר רק 1H."}`
          : miss.length && !carry.some(c => want.includes(c)) ? `לא. 1${bin} לא מגיע מהתורם בקווים שהושפעו (${want.join(", ")}).`
            : miss.length ? `לא. ${miss.join(" ו־")} הושפע למרות שהוא לא נושא את 1${bin}, ולכן 1${bin} לא מסביר את התוצאה.${extra.length ? ` וגם: ${extra.join(", ")} נושא אותו בלי השפעה.` : " חפשי קטע ששני הקווים חולקים."}`
              : `לא. גם ${extra.join(", ")} נושא את 1${bin}, אבל אין בו השפעה. לכן הגן לא שם.`} /></Note>
    </>
  );
}
