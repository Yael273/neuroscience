import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Slider, Stats, Plot, C, hrf, rng } from "./labKit";

/* Interactive models for the exam practice lesson on Schwarzlose, Baker & Kanwisher (2005),
   J Neurosci 25(47):11055-11059 (registered in ImagingLab.jsx with the fp prefix).
   The peak responses are read off Figure 2 of the paper; everything else is a simulation. */

// The colour code of Figure 2, so the models and the figure can be read together.
const COND = [
  { id: "faces", name: "פנים", color: "#2f3390" },
  { id: "bodies", name: "גוף בלי ראש", color: "#efb100" },
  { id: "parts", name: "חלקי גוף", color: "#00a9a5" },
  { id: "cars", name: "מכוניות", color: "#e01d78" },
  { id: "objects", name: "חפצים מעורבים", color: "#f47230" }
];
const byId = Object.fromEntries(COND.map(c => [c.id, c]));
const f2 = v => v.toFixed(2);

/* ---------------------------------------------------------------- the six time courses */

const PANELS = {
  a: {
    label: "a · FFA, רזולוציה רגילה", roi: "FFA", res: "3.125 × 3.125 × 4.0 mm",
    peaks: { faces: .63, bodies: .45, parts: .46, cars: .22 },
    text: "**הפנים מובילות, אבל הגוף לא רחוק.** התגובה לגופים גבוהה מזו למכוניות ($p<0.005$) ונמוכה מזו לפנים ($p<0.01$). זה בדיוק הממצא של Peelen ו־Downing שערער על הייחודיות של ה־FFA."
  },
  b: {
    label: "b · FBA, רזולוציה רגילה", roi: "FBA", res: "3.125 × 3.125 × 4.0 mm",
    peaks: { faces: .50, bodies: .56, parts: .55, cars: .24 },
    text: "**פנים וגוף כמעט זהים כאן.** שניהם גבוהים מהמכוניות, ואין הבדל מובהק ביניהם ($p>0.8$). האזור נראה בעל סלקטיביות כפולה."
  },
  c: {
    label: "c · FFA, רזולוציה גבוהה", roi: "FFA", res: "1.4 × 1.4 × 2.0 mm",
    peaks: { faces: 1.09, bodies: .62, parts: .64, cars: .55, objects: .47 },
    text: "**הפער נפתח.** התגובה לגופים כבר לא גבוהה מזו למכוניות או לחפצים ($p>0.20$). הסלקטיביות חדה יותר, בלי שהשתנה דבר מלבד גודל הווקסל."
  },
  d: {
    label: "d · FBA, רזולוציה גבוהה", roi: "FBA", res: "1.4 × 1.4 × 2.0 mm",
    peaks: { faces: .84, bodies: 1.08, parts: 1.00, cars: .65, objects: .58 },
    text: "**הגוף מוביל, אבל הפנים עדיין גבוהות.** התגובה לפנים נשארה מעל החפצים ($p<0.01$). עוד נשארה חפיפה."
  },
  e: {
    label: "e · ‎*FFA (בלי ווקסלי החפיפה)", roi: "FFA*", res: "1.4 × 1.4 × 2.0 mm",
    peaks: { faces: 1.06, bodies: .42, parts: .46, cars: .45, objects: .40 },
    text: "**רק פנים.** כל שאר התנאים נערמו יחד: גוף וחלקי גוף אינם גבוהים ממכוניות או מחפצים ($p>0.3$). זו סלקטיביות בלעדית."
  },
  f: {
    label: "f · ‎*FBA (בלי ווקסלי החפיפה)", roi: "FBA*", res: "1.4 × 1.4 × 2.0 mm",
    peaks: { faces: .58, bodies: .90, parts: .93, cars: .52, objects: .52 },
    text: "**רק גוף.** גוף וחלקי גוף גבוהים מפנים, ממכוניות ומחפצים (כל ששת ההשוואות $p<0.02$), והפנים כבר אינן גבוהות מבקרה ($p>0.4$)."
  }
};

// The shape in the figure: flat until 2 s, peak at 6 s, back to baseline at 10 s, small undershoot.
const curve = (peak) => {
  const k = hrf(5);
  return Array.from({ length: 12 }, (_, i) => {
    const t = -4 + i * 2;
    return [t, t < 1 ? 0 : (peak * hrf(t - 1)) / k];
  });
};

export function Courses() {
  const [p, setP] = useState("a");
  const panel = PANELS[p];
  const conds = COND.filter(c => panel.peaks[c.id] != null);
  const best = conds.reduce((a, b) => (panel.peaks[a.id] >= panel.peaks[b.id] ? a : b));
  return (
    <>
      <Seg label="איזה פאנל באיור 2?" value={p} onChange={setP}
        options={Object.entries(PANELS).map(([value, x]) => ({ value, label: x.label }))} />
      <Plot x={[-4, 18]} y={[-.4, 1.2]} xTicks={[-4, 0, 4, 8, 12, 16]} yTicks={[-0.4, 0, 0.4, 0.8, 1.2]}
        xLabel="time (s)" yLabel="percent signal change" xUnit="s" height={250}
        desc={`עקומות התגובה ההמודינמית ב־${panel.roi}`}
        marks={[{ x: 6, label: "peak" }]}
        series={conds.map(c => ({ name: c.name, color: c.color, pts: curve(panel.peaks[c.id]) }))} />
      <Stats items={[
        ["ROI", panel.roi],
        ["גודל הווקסל", panel.res],
        ["התגובה החזקה ביותר", `${best.name} · ${f2(panel.peaks[best.id])}%`, "good"],
        ["הפרש מהתנאי הבא אחריו", `${f2(panel.peaks[best.id] - Math.max(...conds.filter(c => c !== best).map(c => panel.peaks[c.id])))}%`]
      ]} />
      <Note tone={p === "e" || p === "f" ? "good" : p === "a" || p === "b" ? "warn" : undefined}><Rich text={panel.text} /></Note>
      <p className="glab-cross">הערכים נקראו בקירוב מאיור 2 במאמר. בניסוי 1 (רזולוציה רגילה) לא היה תנאי של חפצים מעורבים.</p>
    </>
  );
}

/* ---------------------------------------------------------------- partial volume on the fusiform */

const FIELD = 20, FINE = 0.2, NF = Math.round(FIELD / FINE);
// Two adjacent cortical strips, each with one selectivity only, 3.2 mm between the centres -
// the distance the paper measured between the centres of mass of FFA* and FBA*. The ellipses
// touch and never overlap, so every mixed voxel in the model comes from sampling, not anatomy.
const PATCH = {
  face: { cx: 8.4, cy: 10, rx: 1.7, ry: 5.0, resp: { faces: 1.05, bodies: .44, parts: .46, cars: .45, objects: .42 } },
  body: { cx: 11.6, cy: 10.6, rx: 1.5, ry: 4.4, resp: { faces: .58, bodies: 1.00, parts: .97, cars: .50, objects: .45 } }
};
const BG = { faces: .33, bodies: .33, parts: .33, cars: .32, objects: .32 };
const KEYS = ["faces", "bodies", "parts", "cars", "objects"];

const truth = (() => { // the fine map never changes, so it is built once at module load
  const who = new Uint8Array(NF * NF), resp = {};
  for (const k of KEYS) resp[k] = new Float64Array(NF * NF);
  for (let j = 0; j < NF; j++) for (let i = 0; i < NF; i++) {
    const x = (i + .5) * FINE, y = (j + .5) * FINE;
    const inP = p => ((x - p.cx) / p.rx) ** 2 + ((y - p.cy) / p.ry) ** 2 <= 1;
    const w = inP(PATCH.face) ? 1 : inP(PATCH.body) ? 2 : 0;
    who[j * NF + i] = w;
    const r = w === 1 ? PATCH.face.resp : w === 2 ? PATCH.body.resp : BG;
    for (const k of KEYS) resp[k][j * NF + i] = r[k];
  }
  return { who, resp };
})();

// One voxel grid of side v, its corner at (ox, oy). Each voxel keeps its mean response and
// the fraction of its area that falls inside each of the two patches.
function sample(v, ox, oy) {
  const n = Math.floor((FIELD - Math.max(ox, oy)) / v), out = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const r = {}; for (const k of KEYS) r[k] = 0;
    let c = 0, inFace = 0, inBody = 0;
    const i0 = Math.round((ox + i * v) / FINE), i1 = Math.min(NF, Math.round((ox + (i + 1) * v) / FINE));
    const j0 = Math.round((oy + j * v) / FINE), j1 = Math.min(NF, Math.round((oy + (j + 1) * v) / FINE));
    for (let y = j0; y < j1; y++) for (let x = i0; x < i1; x++) {
      for (const k of KEYS) r[k] += truth.resp[k][y * NF + x];
      const w = truth.who[y * NF + x]; if (w === 1) inFace++; if (w === 2) inBody++;
      c++;
    }
    for (const k of KEYS) r[k] /= c || 1;
    out.push({ i, j, r, face: inFace / (c || 1), body: inBody / (c || 1) });
  }
  return { n, out };
}
const contrast = (o, k) => o.r[k] - o.r.objects;
const ROI = { face: { key: "faces", other: "bodies", name: "FFA", otherName: "גופים", colour: "#2f58d0" },
  body: { key: "bodies", other: "faces", name: "FBA", otherName: "פנים", colour: "#e03b3b" } };

export function Partial() {
  const [v, setV] = useState(3.125);
  const [roi, setRoi] = useState("face");
  const R = ROI[roi];
  // The grid of a real scanner sits wherever it sits, so the summary numbers are averaged
  // over every possible position of the grid. The picture below shows one of them.
  const avg = useMemo(() => {
    let leak = 0, purity = 0, pure = 0, touch = 0, n = 0;
    const prof = {}; for (const k of KEYS) prof[k] = 0;
    for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) {
      const { out } = sample(v, (a * v) / 5, (b * v) / 5);
      const peak = out.reduce((x, y) => (contrast(y, R.key) > contrast(x, R.key) ? y : x));
      leak += contrast(peak, R.other) / contrast(peak, R.key);
      purity += peak[roi];
      for (const k of KEYS) prof[k] += peak.r[k];
      const near = out.filter(o => o.face + o.body > .15);
      touch += near.length; pure += near.filter(o => o.face > .85 || o.body > .85).length;
      n++;
    }
    for (const k of KEYS) prof[k] /= n;
    return { leak: leak / n, purity: purity / n, pure: touch ? pure / touch : 0, prof };
  }, [v, roi, R.key, R.other]);
  const shown = useMemo(() => sample(v, v / 2, (v * .3)), [v]);
  const mf = Math.max(...shown.out.map(o => contrast(o, "faces"))) || 1;
  const mb = Math.max(...shown.out.map(o => contrast(o, "bodies"))) || 1;
  const S = 232 / shown.n;
  const fill = (o) => {
    const f = contrast(o, "faces") > .4 * mf, b = contrast(o, "bodies") > .4 * mb;
    return f && b ? "#ffffff" : f ? ROI.face.colour : b ? ROI.body.colour : "#2b2b2b";
  };
  const pct = x => `${Math.round(100 * x)}%`;
  return (
    <>
      <div className="glab-controls">
        <Slider label="צלע הווקסל" min={1} max={5} step={.125} value={v} onChange={setV} show={`${v.toFixed(2)} mm`} />
        <Seg label="באיזה ROI מסתכלים" value={roi} onChange={setRoi}
          options={[{ value: "face", label: "FFA, פנים > חפצים" }, { value: "body", label: "FBA, גוף > חפצים" }]} />
      </div>
      <div className="ilab-pix">
        <figure className="ilab-fig" style={{ maxWidth: 250 }}>
          <svg viewBox="0 0 240 240" role="img" aria-label="האמת שמתחת: שני אזורים צמודים, אחד לפנים ואחד לגוף">
            <rect x="4" y="4" width="232" height="232" fill="#2b2b2b" rx="8" />
            {["face", "body"].map(k => (
              <ellipse key={k} cx={4 + (PATCH[k].cx / FIELD) * 232} cy={4 + (PATCH[k].cy / FIELD) * 232}
                rx={(PATCH[k].rx / FIELD) * 232} ry={(PATCH[k].ry / FIELD) * 232} fill={ROI[k].colour} />
            ))}
          </svg>
          <figcaption>האמת שמתחת: שני אזורים צמודים, כל אחד עם סלקטיביות אחת בלבד</figcaption>
        </figure>
        <figure className="ilab-fig" style={{ maxWidth: 250 }}>
          <svg viewBox="0 0 240 240" role="img" aria-label="מה שהסורק מודד בגודל הווקסל שנבחר">
            <rect x="4" y="4" width="232" height="232" fill="#2b2b2b" rx="8" />
            {shown.out.map(o => (
              <rect key={`${o.i}-${o.j}`} x={4 + o.i * S} y={4 + o.j * S} width={S} height={S}
                fill={fill(o)} stroke="#1a1a1a" strokeWidth=".6" />
            ))}
          </svg>
          <figcaption>מה שמתקבל בווקסלים של {v.toFixed(2)} מ״מ</figcaption>
        </figure>
      </div>
      <ul className="glab-keys" dir="rtl">
        <li><i style={{ background: ROI.face.colour, height: 12, width: 16, borderRadius: 3 }} />FFA</li>
        <li><i style={{ background: ROI.body.colour, height: 12, width: 16, borderRadius: 3 }} />FBA</li>
        <li><i style={{ background: "#fff", height: 12, width: 16, borderRadius: 3, outline: "1px solid #ccd" }} />חפיפה: ווקסל שעבר את שני הניגודים</li>
      </ul>
      <Stats items={[
        [`כמה מהווקסל הטוב ביותר ב־${R.name} באמת בתוך האזור`, pct(avg.purity), avg.purity > .9 ? "good" : avg.purity < .7 ? "warn" : undefined],
        [`התגובה ל${R.otherName} ב־${R.name}, כאחוז מהסלקטיביות שלו`, pct(avg.leak), avg.leak > .2 ? "warn" : "good"],
        ["ווקסלים שנופלים כולם בתוך אזור אחד", pct(avg.pure), avg.pure > .4 ? "good" : avg.pure < .1 ? "warn" : undefined]
      ]} />
      {COND.map(c => (
        <div key={c.id} className="ilab-bar ilab-bar--wide">
          <span>{c.name} ב־{R.name}</span>
          <i><b style={{ width: `${Math.min(100, avg.prof[c.id] * 80)}%`, background: c.color }} /></i>
          <em>{f2(avg.prof[c.id])}</em>
        </div>
      ))}
      <Note tone={v <= 2 ? "good" : v >= 3 ? "warn" : undefined}><Rich text={
        v <= 2 ? `ווקסל קטן נופל כולו בתוך אזור אחד. ה־${R.name} יוצא סלקטיבי **רק לקטגוריה שלו**, וכמעט אין חפיפה.`
          : v >= 3 ? `ווקסל רחב מהאזור עצמו חייב לבלוע גם את השכן. אותו ווקסל מגיב לשתי הקטגוריות, ולכן ה־${R.name} נראה כאילו יש לו **סלקטיביות כפולה** — אף שבאמת אין. זה ה־**partial volume effect**.`
            : "בגודל ביניים חלק מהווקסלים עדיין נופלים על הגבול, ושם נוצרת החפיפה."} /></Note>
      <p className="glab-cross">סימולציה. רוחב כל אזור כאן הוא כ־3 מ״מ, והמרחק בין המרכזים 3.2 מ״מ — כמו המרחק שנמדד במאמר בין מרכזי המסה של ‎*FFA ו־‎*FBA. המספרים הם ממוצע על פני כל המיקומים האפשריים של רשת הווקסלים; התמונה מראה מיקום אחד.</p>
    </>
  );
}

/* ---------------------------------------------------------------- building FFA* and FBA* */

const STAR = {
  before: {
    label: "לפני: FFA ו־FBA",
    ffa: { vox: 162, cm: 0.64 }, fba: { vox: 96, cm: 0.38 },
    ffaResp: PANELS.c.peaks, fbaResp: PANELS.d.peaks,
    text: "ה־ROIs הוגדרו כל אחד בנפרד, ולכן הם **חופפים**: ווקסל שעבר את הסף גם בפנים וגם בגוף שייך לשניהם. בווקסלים האלה שתי הסלקטיביות מעורבבות."
  },
  after: {
    label: "אחרי: ‎*FFA ו־‎*FBA",
    ffa: { vox: 121, cm: 0.47 }, fba: { vox: 55, cm: 0.22 },
    ffaResp: PANELS.e.peaks, fbaResp: PANELS.f.peaks,
    text: "מכל ROI הוסרו הווקסלים ששייכים גם לשני. מה שנשאר הוא **ווקסלים בלעדיים**, וכאן הסלקטיביות נקייה: ‎*FFA רק לפנים, ‎*FBA רק לגוף."
  }
};

export function Star() {
  const [st, setSt] = useState("before");
  const s = STAR[st];
  const bars = (resp, title) => (
    <div className="ilab-col">
      <p className="glab-seg-label">{title}</p>
      {COND.map(c => (
        <div key={c.id} className="ilab-bar">
          <span>{c.name}</span>
          <i><b style={{ width: `${Math.min(100, (resp[c.id] || 0) * 80)}%`, background: c.color }} /></i>
          <em>{f2(resp[c.id] || 0)}</em>
        </div>
      ))}
    </div>
  );
  return (
    <>
      <Seg label="שלב" value={st} onChange={setSt} options={Object.entries(STAR).map(([value, x]) => ({ value, label: x.label }))} />
      <figure className="ilab-fig">
        <svg viewBox="0 0 420 150" role="img" aria-label="שני ה־ROIs והחפיפה ביניהם">
          <ellipse cx="170" cy="75" rx="105" ry="56" fill="#2f58d0" fillOpacity={st === "before" ? .85 : 1} />
          <ellipse cx="258" cy="75" rx="80" ry="46" fill="#e03b3b" fillOpacity={st === "before" ? .85 : 1} />
          {st === "before" && <path d="M178 29 A105 56 0 0 0 178 121 A80 46 0 0 0 178 29" fill="#fff" />}
          <text x="110" y="80" textAnchor="middle" className="glab-mark" fill="#fff">{st === "before" ? "FFA" : "FFA*"}</text>
          <text x="300" y="80" textAnchor="middle" className="glab-mark" fill="#fff">{st === "before" ? "FBA" : "FBA*"}</text>
          {st === "before" && <text x="206" y="80" textAnchor="middle" className="glab-tick" fill="#163c2b">חפיפה</text>}
        </svg>
        <figcaption>{st === "before" ? "ווקסלי החפיפה (לבן) שייכים לשני ה־ROIs" : "אחרי שהוסרו ווקסלי החפיפה"}</figcaption>
      </figure>
      <Stats items={[
        [st === "before" ? "ווקסלים ב־FFA" : "ווקסלים ב־‎*FFA", `${s.ffa.vox} (${s.ffa.cm} cm³)`],
        [st === "before" ? "ווקסלים ב־FBA" : "ווקסלים ב־‎*FBA", `${s.fba.vox} (${s.fba.cm} cm³)`],
        ["‎*FFA כאחוז מה־FFA", `${Math.round((100 * STAR.after.ffa.vox) / STAR.before.ffa.vox)}%`],
        ["‎*FBA כאחוז מה־FBA", `${Math.round((100 * STAR.after.fba.vox) / STAR.before.fba.vox)}%`]
      ]} />
      <div className="ilab-two">{bars(s.ffaResp, st === "before" ? "התגובה ב־FFA" : "התגובה ב־‎*FFA")}{bars(s.fbaResp, st === "before" ? "התגובה ב־FBA" : "התגובה ב־‎*FBA")}</div>
      <Note tone={st === "after" ? "good" : undefined}><Rich text={s.text} /></Note>
      <p className="glab-cross">מספרי הווקסלים מהמאמר; גובה העמודות נקרא בקירוב מאיור 2 (פאנלים c, d, e, f).</p>
    </>
  );
}

/* ---------------------------------------------------------------- independent data */

const NV = 400, REAL = 80, PICK = 24, NOISE = .18;
export function Independent() {
  const [eff, setEff] = useState(.4);
  const data = useMemo(() => {
    const r = rng(11);
    return Array.from({ length: NV }, (_, i) => {
      const real = i < REAL ? 1 : 0; // only these voxels are truly selective
      return { real, a: real * eff + NOISE * r.n(), b: real * eff + NOISE * r.n() };
    });
  }, [eff]);
  const chosen = useMemo(() => new Set([...data].sort((x, y) => y.a - x.a).slice(0, PICK)), [data]);
  const avg = (k) => [...chosen].reduce((a, x) => a + x[k], 0) / PICK;
  const same = avg("a"), indep = avg("b");
  const hits = [...chosen].filter(x => x.real).length;
  const W = 460, H = 140;
  return (
    <>
      <Slider label="הסלקטיביות האמיתית בקליפת המוח" min={0} max={1} step={.05} value={eff} onChange={setEff} show={f2(eff)} />
      <figure className="ilab-fig">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="בחירת ווקסלים לפי מערך אחד ומדידה במערך אחר">
          {data.map((x, i) => {
            const on = chosen.has(x);
            return <circle key={i} cx={14 + (i % 50) * ((W - 28) / 49)} cy={22 + ((i / 50) | 0) * 15} r={on ? 5.4 : 3.4}
              fill={on ? (x.real ? "#0b5f35" : "#ec4647") : x.real ? "#b9c9c0" : "#e3ebe6"} />;
          })}
        </svg>
        <figcaption>400 ווקסלים. הגדולים נבחרו ל־ROI לפי הלוקלייזר: ירוק — סלקטיביים באמת, אדום — נבחרו בגלל רעש.</figcaption>
      </figure>
      <Stats items={[
        ["הסלקטיביות האמיתית", f2(eff)],
        ["מדידה באותם נתונים שבהם בחרנו", f2(same), "warn"],
        ["מדידה בנתונים אחרים", f2(indep), "good"],
        ["מהווקסלים שנבחרו, סלקטיביים באמת", `${hits} / ${PICK}`, hits > PICK * .6 ? "good" : "warn"]
      ]} />
      <Note tone="warn"><Rich text={`**Double dipping.** הווקסלים נבחרו כי האות שלהם היה גבוה **בדיוק בנתונים האלה**. מדידה חוזרת באותם נתונים מודדת שוב את אותו רעש, ולכן היא מראה ${f2(same)} במקום ${f2(eff)}. הזיזי את המחוון ל־0: גם בלי שום סלקטיביות אמיתית עדיין יתקבל מספר חיובי גדול.`} /></Note>
      <Note tone="good"><Rich text={`**זו הסיבה לשתי הסריקות במאמר.** ה־ROI הוגדר מנתוני הלוקלייזר, וגודל התגובה נמדד בנתוני הניסוי האירועי. המדידה הבלתי תלויה מראה ${f2(indep)}: קרוב לאמת, ובלי ניפוח.`} /></Note>
      <p className="glab-cross">סימולציה. המאמר מדגיש: "the data used to define the ROIs were independent of the data used to calculate the response magnitudes". שימי לב שגם המדידה ההוגנת נמוכה מעט מהאמת, כי חלק מהווקסלים שנבחרו אינם סלקטיביים כלל.</p>
    </>
  );
}

/* ---------------------------------------------------------------- planned comparisons */

export function Planned() {
  const [k, setK] = useState(4);
  const [p, setP] = useState(.05);
  const fwe = 1 - (1 - .05) ** k;
  const bonf = .05 / k;
  const ok = p <= bonf;
  return (
    <>
      <div className="glab-controls">
        <Slider label="כמה השוואות מתוכננות" min={1} max={12} value={k} onChange={setK} show={String(k)} />
        <Slider label="ה־p שהתקבל בהשוואה" min={.001} max={.06} step={.001} value={p} onChange={setP} show={p.toFixed(3)} />
      </div>
      <Plot x={[1, 12]} y={[0, .5]} xTicks={[1, 4, 8, 12]} yTicks={[0, .1, .2, .3, .4, .5]}
        xLabel="number of comparisons" yLabel="P(false positive)" height={190} legend={false}
        desc="הסיכוי לטעות אחת לפחות כפונקציה של מספר ההשוואות"
        marks={[{ x: k, label: `k = ${k}` }]}
        series={[{ name: "", color: C.orange, pts: Array.from({ length: 12 }, (_, i) => [i + 1, 1 - (1 - .05) ** (i + 1)]) }]} />
      <Stats items={[
        ["סיכוי לטעות אחת לפחות כש־α הוא 0.05", `${Math.round(100 * fwe)}%`, fwe > .15 ? "warn" : undefined],
        ["סף Bonferroni: 0.05 חלקי k", bonf.toFixed(4)],
        ["ה־p שהתקבל", p.toFixed(3)],
        ["עובר את התיקון?", ok ? "כן" : "לא", ok ? "good" : "warn"]
      ]} />
      <Note tone={k === 4 && p > bonf ? "warn" : undefined}><Rich text={
        k === 4 && Math.abs(p - .05) < .011
          ? "**זה בדיוק המקרה במאמר.** חלקי גוף נתנו תגובה גבוהה מחפצים ב־FFA ב־$p<0.05$ לא מתוקן, אבל היו ארבע השוואות של גירויי גוף מול גירויי בקרה. הסף המתוקן הוא ‎.0125, ולכן המחברים כתבו שזו **מגמה** ולא ממצא."
          : ok ? "ה־p עובר גם את הסף המתוקן, ולכן אפשר לדווח עליו כממצא מובהק."
            : "ה־p לא עובר את הסף המתוקן. זו **מגמה** (trend), וכך בדיוק מדווחים עליה במאמר."} /></Note>
      <p className="glab-cross">Bonferroni הוא התיקון הפשוט ביותר, ולכן גם המחמיר ביותר. בניתוח מוח שלם משתמשים ב־FDR או בסף אשכולות.</p>
    </>
  );
}

/* ---------------------------------------------------------------- the two scan types */

const CATS = [
  { n: "faces", c: "#2f3390" }, { n: "bodies", c: "#efb100" }, { n: "scenes", c: "#8265ae" },
  { n: "objects", c: "#f47230" }, { n: "scrambled", c: "#8a9a92" }
];
const RUNS = {
  loc: {
    label: "Localizer: block design",
    use: "**מה עושים איתו:** מגדירים את ה־ROI. מחפשים ווקסלים שבהם פנים > חפצים (FFA) או גוף > חפצים (FBA), בסף $p<0.0001$ ובכל נבדק בנפרד.",
    why: "**למה בלוקים:** 20 תמונות רצופות מאותה קטגוריה בונות אות BOLD גדול, ולכן ה**איתור** של האזור חזק. לא מעניין אותנו כאן לשחזר את צורת התגובה לגירוי בודד.",
    task: "מטלת one־back: ללחוץ כשתמונה חוזרת פעמיים ברצף. התמונות זזות מעט במיקום, כדי שלא יהיה אפשר לזהות חזרה לפי קפיצה בתמונה."
  },
  er: {
    label: "Event-related",
    use: "**מה עושים איתו:** מודדים את גודל התגובה בכל אחד מה־ROIs, לכל קטגוריה בנפרד. אלה **נתונים אחרים** מאלה שהגדירו את ה־ROI.",
    why: "**למה אירועים:** סדר מעורבב מאפשר להעריך את התגובה לכל קטגוריה בנפרד ולשרטט עקומת תגובה שלמה, בלי שהנבדק יוכל לנחש מה יבוא.",
    task: "מטלת כיוון תנועה: כל תמונה זזה שמאלה או למטה, והנבדק מדווח לאן. המטלה זהה בכל התנאים, ולכן הקשב לא משתנה בין הקטגוריות."
  }
};

export function Runs() {
  const [kind, setKind] = useState("loc");
  const W = 620, H = 54;
  const seg = useMemo(() => {
    if (kind === "loc") { // three fixation periods and two 16 s blocks of each class, palindromic
      const order = [null, 0, 1, 2, 3, 4, null, 4, 3, 2, 1, 0, null];
      return order.map((v, i) => ({ v, t0: i * 16, t1: (i + 1) * 16 }));
    }
    const r = rng(7), out = [];
    for (let t = 0; t < 208; t += 4) out.push({ v: Math.floor(r.u() * 4), t0: t, t1: t + 1.5 });
    return out;
  }, [kind]);
  const total = kind === "loc" ? 13 * 16 : 208;
  const X = t => 8 + (t / total) * (W - 16);
  // The predicted signal for one category: its stimulus train convolved with the response.
  const pred = useMemo(() => {
    const on = new Float64Array(total);
    for (const s of seg) if (s.v === 0) for (let t = Math.floor(s.t0); t < Math.min(total, Math.ceil(s.t1)); t++) on[t] = 1;
    return Array.from({ length: total }, (_, t) => {
      let a = 0;
      for (let o = Math.max(0, t - 30); o <= t; o++) a += on[o] * hrf(t - o);
      return [t, a];
    });
  }, [seg, total]);
  const yTop = Math.max(2, Math.ceil(Math.max(...pred.map(p => p[1])) * 1.2));
  const r = RUNS[kind];
  return (
    <>
      <Seg label="איזו סריקה?" value={kind} onChange={setKind} options={Object.entries(RUNS).map(([value, x]) => ({ value, label: x.label }))} />
      <figure className="ilab-fig">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="ציר הזמן של הסריקה">
          <rect x="8" y="14" width={W - 16} height="26" fill="#eef2f0" rx="5" />
          {seg.map((s, i) => s.v == null ? null : (
            <rect key={i} x={X(s.t0)} y="14" width={Math.max(1.6, X(s.t1) - X(s.t0))} height="26" fill={CATS[s.v].c} rx="2" />
          ))}
          {[0, 60, 120, 180].filter(t => t <= total).map(t => <text key={t} x={X(t)} y={H - 4} textAnchor="middle" className="glab-tick">{t}s</text>)}
        </svg>
        <figcaption>{kind === "loc" ? "חמש קטגוריות, בלוק של 16 שניות לכל אחת, בסדר פלינדרומי, עם שלוש תקופות קיבוע" : "גירויים קצרים בסדר מעורבב, כ־13 הצגות לכל קטגוריה בכל ריצה"}</figcaption>
      </figure>
      <ul className="glab-keys" dir="rtl">{(kind === "loc" ? CATS : CATS.slice(0, 4)).map(c => (
        <li key={c.n}><i style={{ background: c.c, height: 10, width: 16, borderRadius: 3 }} />{c.n}</li>))}
      </ul>
      <Plot x={[0, total]} y={[-.1 * yTop, yTop]} xTicks={[0, 60, 120, 180]} yTicks={[0, yTop / 2, yTop]} height={170} legend={false}
        xLabel="time (s)" yLabel="predicted BOLD" desc="האות החזוי לתנאי אחד"
        series={[{ name: "", color: CATS[0].c, pts: pred }]} />
      <Stats items={[
        ["כמה ריצות", kind === "loc" ? "5" : "6–7"],
        ["גירוי בודד", kind === "loc" ? "300 ms + 500 ms" : "אירוע קצר כל כמה שניות"],
        ["מה נמדד", kind === "loc" ? "איפה ה־ROI" : "כמה הוא מגיב"]
      ]} />
      <Note><Rich text={r.use} /></Note>
      <Note><Rich text={r.why} /></Note>
      <p className="glab-cross"><Rich text={`${r.task} התמונות בלוקלייזר ובניסוי האירועי היו **שונות** זו מזו.`} /></p>
    </>
  );
}
