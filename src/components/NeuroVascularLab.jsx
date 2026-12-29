import React, { useState } from "react";
import { Rich, Seg, Note, Slider, Check, Stats, C } from "./labKit";

/*
 * Interactive models for functional neuroanatomy lesson 7 — the blood supply of the brain.
 * Registered in NeuroLab.jsx; a section opts in with
 *   visual: { type: "lab", widget: "ischemiaclock" | "vesseltree" | "territorylab"
 *                      | "willisring" | "strokecascade" | "bbbgate", title, lead }
 */

const GOOD = "#0b8a6a";
const BAD = "#d4552f";
const WARN = "#e0962c";
const GRID = "#cfdcd6";
const PALE = "#f4f8f6";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ================================================= ischemiaclock: the first minutes without blood */

/* the tags are spelled out in words: a Hebrew label with a digit in it flips in an SVG */
const MARKS = [
  { at: 10, tag: "עשר שניות", he: "אובדן הכרה" },
  { at: 20, tag: "עשרים שניות", he: "הפעילות החשמלית נפסקת" },
  { at: 240, tag: "ארבע דקות", he: "נזק בלתי הפיך" },
];

function IschemiaClock() {
  const [t, setT] = useState(0);

  const awake = t < 10;
  const electric = t < 20;
  const alive = t < 240;

  const label = t < 60 ? `${t} שניות` : `${Math.floor(t / 60)} דקות ו-${t % 60} שניות`;

  /* a log scale keeps the first seconds apart and still shows the four-minute mark */
  const W = 640;
  const pos = (s) => 40 + (W - 80) * (Math.log(1 + s) / Math.log(301));

  return (
    <div className="glab">
      <div className="glab-controls">
        <Slider label="כמה זמן עברו בלי אספקת דם" value={t} min={0} max={300} step={1}
          onChange={setT} show={label} />
      </div>

      <div className="glab-plot">
        <svg style={{ direction: "ltr" }} viewBox="0 0 640 190" role="img" aria-label="ציר זמן של הפסקת אספקת הדם למוח">
          <line x1="40" y1="112" x2="600" y2="112" stroke={GRID} strokeWidth="2" />
          {MARKS.map((m, i) => (
            <g key={m.at}>
              <line x1={pos(m.at)} y1="94" x2={pos(m.at)} y2={i === 1 ? 150 : 132}
                stroke={t >= m.at ? BAD : GRID} strokeWidth="2" />
              <text x={pos(m.at)} y={i === 1 ? 166 : 148} textAnchor="middle" fontSize="11.5"
                fill={t >= m.at ? BAD : C.gray}>{m.he}</text>
              <text x={pos(m.at)} y="86" textAnchor="middle" fontSize="11" fill={C.gray}>{m.tag}</text>
            </g>
          ))}
          <rect x="40" y="105" width={clamp(pos(t) - 40, 0, 560)} height="14" rx="7"
            fill={alive ? (electric ? WARN : BAD) : BAD} opacity={alive ? 0.85 : 1} />
          <circle cx={pos(t)} cy="112" r="8" fill="#fff" stroke={alive ? C.ink : BAD} strokeWidth="2.5" />
          <text x="40" y="34" fontSize="13" fontWeight="700" fill={C.ink}>
            {awake ? "המוח עדיין מתפקד" : electric ? "ההכרה אבדה" : alive ? "הפעילות החשמלית שותקת" : "נוירונים מתים"}
          </text>
          <text x="40" y="56" fontSize="11.5" fill={C.gray}>
            {awake ? "אספקת הדם נפסקה זה עתה" : "חלון הזמן נסגר"}
          </text>
        </svg>
      </div>

      <Stats items={[
        ["הכרה", awake ? "שמורה" : "אבדה", awake ? "good" : "warn"],
        ["פעילות חשמלית", electric ? "קיימת" : "נפסקה", electric ? "good" : "warn"],
        ["הנוירונים", alive ? "עדיין חיים" : "נזק בלתי הפיך", alive ? "good" : "warn"],
      ]} />

      <Note tone={alive ? (awake ? "good" : "warn") : "warn"}>
        <Rich text={
          awake ? "המוח הוא 2% ממשקל הגוף ומקבל 15–20% מתפוקת הלב. אין לו מאגר — כל הגלוקוז והחמצן מגיעים בזרימה רציפה."
            : electric ? "**עשר שניות** בלי דם מספיקות כדי לאבד הכרה. זה עוד הפיך לגמרי."
              : alive ? "אחרי **עשרים שניות** הפעילות החשמלית נפסקת, אבל התאים עדיין חיים. כאן נמצא חלון ההצלה."
                : "אחרי **מספר דקות** הנזק לנוירונים כבר בלתי הפיך. מכאן ואילך השאלה היא רק כמה רקמה סביב המוקד אפשר עוד להציל."
        } />
      </Note>
    </div>
  );
}

/* ================================================= vesseltree: the eleven arteries by name */

const ARTERIES = [
  { n: 1, ab: "ICA", en: "Internal carotid artery", sys: "קדמית", parent: null,
    he: "הקרוטיד הפנימי. נכנס לגולגולת ומתפצל לארבעה — זו המערכת הקדמית כולה." },
  { n: 2, ab: "MCA", en: "Middle cerebral artery", sys: "קדמית", parent: 1,
    he: "הענף הגדול ביותר. רוב הפנים הלטרליים של ההמיספרה, ובתוכם אזורי השפה." },
  { n: 3, ab: "ACA", en: "Anterior cerebral artery", sys: "קדמית", parent: 1,
    he: "עולה מעל הקורפוס קלוזום ומספקת את הפנים המדיאליים של האונה הפרונטלית והפריאטלית." },
  { n: 4, ab: "PComA", en: "Posterior communicating artery", sys: "קדמית", parent: 1,
    he: "לא מספקת כמעט כלום בעצמה — היא הגשר שמחבר את המערכת הקדמית לאחורית במעגל Willis." },
  { n: 5, ab: "AChA", en: "Anterior choroidal artery", sys: "קדמית", parent: 1,
    he: "עורק דק שמספק בין השאר את הקפסולה הפנימית ואת מקלעת הדמים." },
  { n: 6, ab: "VA", en: "Vertebral arteries", sys: "אחורית", parent: null,
    he: "שני עורקים שעולים דרך חוליות הצוואר ומתאחדים לבזילרי. זו המערכת האחורית." },
  { n: 7, ab: "PICA", en: "Posterior inferior cerebellar artery", sys: "אחורית", parent: 6,
    he: "יוצא מהוורטברלי עצמו. החלק התחתון־אחורי של הצרבלום והמדולה." },
  { n: 8, ab: "AICA", en: "Anterior inferior cerebellar artery", sys: "אחורית", parent: 9,
    he: "יוצא מהבזילרי. החלק התחתון־קדמי של הצרבלום והפונס." },
  { n: 9, ab: "BA", en: "Basilar artery", sys: "אחורית", parent: 6,
    he: "נוצר מאיחוד שני הוורטברלים ועולה על הפונס. ממנו יוצאים AICA, SCA ושני ה-PCA." },
  { n: 10, ab: "SCA", en: "Superior cerebellar artery", sys: "אחורית", parent: 9,
    he: "יוצא מהבזילרי מתחת לפיצול. החלק העליון של הצרבלום." },
  { n: 11, ab: "PCA", en: "Posterior cerebral arteries", sys: "אחורית", parent: 9,
    he: "הפיצול הסופי של הבזילרי. האונה האוקסיפיטלית, החלק התחתון של הטמפורלית וחלקים מהתלמוס." },
];

function VesselTree() {
  const [pick, setPick] = useState(2);
  const sel = ARTERIES.find((a) => a.n === pick);
  const kids = ARTERIES.filter((a) => a.parent === pick);
  const parent = ARTERIES.find((a) => a.n === sel.parent);

  const chip = (a) => (
    <button key={a.n} type="button"
      onClick={() => setPick(a.n)}
      aria-pressed={a.n === pick}
      style={{
        border: `2px solid ${a.n === pick ? (a.sys === "קדמית" ? C.blue : "#7b4fd6") : GRID}`,
        background: a.n === pick ? "#fff" : PALE,
        color: C.ink, borderRadius: 10, padding: "7px 11px", cursor: "pointer",
        fontWeight: 700, fontSize: 13, minWidth: 74,
      }}>
      <span dir="ltr">{a.n}. {a.ab}</span>
    </button>
  );

  return (
    <div className="glab">
      <div className="glab-two">
        <div>
          <p style={{ margin: "0 0 7px", fontWeight: 700, color: C.blue }}>
            מערכת קדמית — Internal carotid
          </p>
          <div className="glab-actions" dir="ltr" style={{ flexWrap: "wrap" }}>
            {ARTERIES.filter((a) => a.sys === "קדמית").map(chip)}
          </div>
        </div>
        <div>
          <p style={{ margin: "0 0 7px", fontWeight: 700, color: "#7b4fd6" }}>
            מערכת אחורית — Vertebral
          </p>
          <div className="glab-actions" dir="ltr" style={{ flexWrap: "wrap" }}>
            {ARTERIES.filter((a) => a.sys === "אחורית").map(chip)}
          </div>
        </div>
      </div>

      <div className="glab-compare" style={{ marginTop: 12 }}>
        <div className="glab-compare-card">
          <p style={{ margin: "0 0 4px", fontWeight: 700 }} dir="ltr">{sel.n}. {sel.en}</p>
          <p style={{ margin: 0 }}><Rich text={sel.he} /></p>
        </div>
      </div>

      <Stats items={[
        ["המערכת", sel.sys],
        ["יוצא מ", parent ? parent.ab : "העורק שמחוץ לגולגולת"],
        ["הענפים שלו", kids.length ? kids.map((k) => k.ab).join(", ") : "אין — זה כלי סופי"],
      ]} />

      <Note>
        <Rich text="הכלל שמסדר את כל העץ: **1 עד 5 הם הקרוטיד הפנימי** וכל מה שיוצא ממנו, **6 עד 11 הם הוורטברלים** וכל מה שיוצא מהם. היחיד שמחבר בין השניים הוא **PComA**." />
      </Note>
    </div>
  );
}

/* ================================================= territorylab: who feeds what, and what breaks */

const TERRITORY = {
  aca: {
    name: "ACA", he: "Anterior cerebral artery", colour: "#8f7fd6",
    where: "הפנים המדיאליים של האונה הפרונטלית והפריאטלית, מעל הקורפוס קלוזום",
    motor: "הרגל והכף הנגדיות",
    deficit: "חולשה ואובדן תחושה **ברגל** הנגדית, עם היד והפנים שמורות יחסית. לעיתים אדישות ושינוי בהתנהגות.",
    why: "ההומונקולוס המוטורי והתחושתי מתקפל אל הפן המדיאלי בדיוק באזור הרגל — וזו הטריטוריה של ACA.",
  },
  mca: {
    name: "MCA", he: "Middle cerebral artery", colour: "#86c98f",
    where: "רוב הפנים הלטרליים של ההמיספרה, כולל האינסולה ואזורי השפה",
    motor: "הפנים והיד הנגדיות",
    deficit: "חולשה ואובדן תחושה **בפנים וביד** הנגדיות. בהמיספרה הדומיננטית — **אפאזיה**. בימנית — לעיתים הזנחה מרחבית.",
    why: "אזור הפנים והיד בהומונקולוס יושב על הפן הלטרלי, וכך גם Broca ו-Wernicke. כולם בטריטוריה של MCA.",
  },
  pca: {
    name: "PCA", he: "Posterior cerebral artery", colour: "#8fb6dd",
    where: "האונה האוקסיפיטלית, החלק התחתון־מדיאלי של הטמפורלית וחלקים מהתלמוס",
    motor: "אין ייצוג מוטורי ראשוני",
    deficit: "**המיאנופסיה** — אובדן חצי שדה ראייה נגדי. לעיתים הפרעות זיכרון או קריאה.",
    why: "הקורטקס הראשוני של הראייה יושב סביב הסולקוס הקלקרין באונה האוקסיפיטלית, והוא מוזן מהמערכת האחורית.",
  },
  perf: {
    name: "Lenticulostriate", he: "perforating arteries", colour: "#e49a6a",
    where: "גרעיני הבסיס, התלמוס והקפסולה הפנימית — מבנים בעומק",
    motor: "כל המסלול המוטורי במקום צר אחד",
    deficit: "שיתוק נרחב של **כל הצד הנגדי** מנזק זעיר, כי כל הסיבים נדחסים בקפסולה הפנימית.",
    why: "הכלים האלה צרים ובעלי דופן דקה. הם היעד השכיח של שבץ לאקונרי ושל דימום תוך־מוחי.",
  },
};

/* the hemisphere outlines; the territories are drawn inside them with a clip.
   anterior is on the left in both views, as in the slide. */
const LAT_OUTLINE = "M26 120 C16 74 56 26 122 22 C190 18 258 46 272 96 C284 134 256 164 208 168 L96 170 C50 168 32 150 26 120 Z";
const MED_OUTLINE = "M26 120 C16 72 58 24 124 20 C192 16 260 46 274 98 C284 136 254 166 206 170 L94 172 C48 170 32 150 26 120 Z";

/* a thin rim along the top and front, a wedge at the back, and the big middle between them */
const ZONES = {
  lat: {
    aca: "M0 0 H300 V58 C236 24 136 30 54 80 L0 110 Z",
    pca: "M300 66 V200 H154 C176 140 230 98 300 66 Z",
  },
  med: {
    aca: "M0 0 H212 C184 70 124 90 70 136 L0 186 Z",
    pca: "M212 0 H300 V200 H122 C156 128 192 66 212 0 Z",
  },
};

/* where each name is written inside its zone */
const LABELS = {
  lat: { aca: [120, 48], mca: [150, 120], pca: [246, 142] },
  med: { aca: [104, 58], mca: [92, 156], pca: [232, 130] },
};

function Hemi({ view, pick }) {
  const id = `nvs-${view}`;
  const outline = view === "lat" ? LAT_OUTLINE : MED_OUTLINE;
  const z = ZONES[view];
  const at = LABELS[view];
  const on = (k) => (pick === k ? 1 : 0.62);

  const name = (k) => (
    <text x={at[k][0]} y={at[k][1]} textAnchor="middle" fontSize="13"
      fontWeight={pick === k ? 800 : 600}
      fill={pick === k ? "#15301f" : "#5c7268"}>{TERRITORY[k].name === "Lenticulostriate" ? "" : TERRITORY[k].name}</text>
  );

  return (
    <svg style={{ direction: "ltr" }} viewBox="0 0 300 210" role="img"
      aria-label={view === "lat" ? "מבט לטראלי של ההמיספרה עם הטריטוריות" : "מבט מדיאלי של ההמיספרה עם הטריטוריות"}>
      <defs>
        <clipPath id={id}><path d={outline} /></clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect x="0" y="0" width="300" height="210" fill={TERRITORY.mca.colour} opacity={on("mca")} />
        <path d={z.aca} fill={TERRITORY.aca.colour} opacity={on("aca")} />
        <path d={z.pca} fill={TERRITORY.pca.colour} opacity={on("pca")} />
        {pick === "aca" && <path d={z.aca} fill="none" stroke="#15301f" strokeWidth="4" />}
        {pick === "pca" && <path d={z.pca} fill="none" stroke="#15301f" strokeWidth="4" />}
        {pick === "perf" && (
          <ellipse cx={view === "lat" ? 150 : 140} cy="118" rx="48" ry="27"
            fill={TERRITORY.perf.colour} stroke="#fff" strokeWidth="2.5" />
        )}
      </g>
      <path d={outline} fill="none" stroke={C.ink} strokeWidth="2.2" />
      {view === "med" && (
        <path d="M86 140 C86 104 118 86 152 86 C186 86 206 100 212 118"
          fill="none" stroke={C.ink} strokeWidth="1.6" opacity="0.45" />
      )}
      {["aca", "mca", "pca"].map((k) => <g key={k}>{name(k)}</g>)}
      <text x="26" y="196" textAnchor="start" fontSize="11.5" fill={C.gray}>קדימה</text>
      <text x="274" y="196" textAnchor="end" fontSize="11.5" fill={C.gray}>אחורה</text>
      <text x="150" y="196" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={C.ink}>
        {view === "lat" ? "מבט מהצד" : "מבט מבפנים"}
      </text>
    </svg>
  );
}

function TerritoryLab() {
  const [pick, setPick] = useState("mca");
  const d = TERRITORY[pick];

  return (
    <div className="glab">
      <div className="glab-controls">
        <Seg label="איזה עורק נחסם" value={pick} onChange={setPick}
          options={[
            { value: "aca", label: "ACA" },
            { value: "mca", label: "MCA" },
            { value: "pca", label: "PCA" },
            { value: "perf", label: "כלים מחוררים" },
          ]} />
      </div>

      <div className="glab-two">
        <div className="glab-plot"><Hemi view="lat" pick={pick} /></div>
        <div className="glab-plot"><Hemi view="med" pick={pick} /></div>
      </div>

      <Stats items={[
        ["מה מוזן", d.where],
        ["איזה חלק גוף", d.motor],
      ]} />

      <Note tone="warn">
        <Rich text={`**החסר האופייני:** ${d.deficit}`} />
      </Note>
      <Note>
        <Rich text={`**למה דווקא זה:** ${d.why}`} />
      </Note>
    </div>
  );
}

/* ================================================= willisring: the safety ring under load */

const NODES = {
  ica_l: { x: 92, y: 150, ab: "ICA", side: "שמאל" },
  ica_r: { x: 208, y: 150, ab: "ICA", side: "ימין" },
  bif_l: { x: 104, y: 112, ab: "", side: "" },
  bif_r: { x: 196, y: 112, ab: "", side: "" },
  aca_l: { x: 126, y: 54, ab: "ACA", side: "שמאל" },
  aca_r: { x: 174, y: 54, ab: "ACA", side: "ימין" },
  mca_l: { x: 44, y: 104, ab: "MCA", side: "שמאל" },
  mca_r: { x: 256, y: 104, ab: "MCA", side: "ימין" },
  pca_l: { x: 110, y: 184, ab: "PCA", side: "שמאל" },
  pca_r: { x: 190, y: 184, ab: "PCA", side: "ימין" },
  ba: { x: 150, y: 214, ab: "BA", side: "" },
  va_l: { x: 122, y: 262, ab: "VA", side: "שמאל" },
  va_r: { x: 178, y: 262, ab: "VA", side: "ימין" },
};

const EDGES = [
  ["ica_l", "bif_l", "ica_l"], ["ica_r", "bif_r", "ica_r"],
  ["bif_l", "mca_l", "mca_l"], ["bif_r", "mca_r", null],
  ["bif_l", "aca_l", null], ["bif_r", "aca_r", null],
  ["aca_l", "aca_r", "acoma"],
  ["bif_l", "pca_l", "pcoma"], ["bif_r", "pca_r", "pcoma"],
  ["ba", "pca_l", null], ["ba", "pca_r", null],
  ["va_l", "ba", "va_l"], ["va_r", "ba", "va_r"],
];

const BLOCKS = [
  { value: "none", label: "הכול פתוח" },
  { value: "ica_l", label: "ICA שמאלי" },
  { value: "mca_l", label: "MCA שמאלי" },
  { value: "va_l", label: "ורטברלי שמאלי" },
  { value: "ba", label: "בזילרי" },
];

const TERMS = ["aca_l", "aca_r", "mca_l", "mca_r", "pca_l", "pca_r"];

function WillisRing() {
  const [block, setBlock] = useState("none");
  const [acoma, setAcoma] = useState(true);
  const [pcoma, setPcoma] = useState(true);

  const edgeOpen = (tag) => {
    if (tag === "acoma") return acoma && block !== "acoma";
    if (tag === "pcoma") return pcoma;
    if (tag && tag === block) return false;
    return true;
  };

  /* the basilar is a node, not an edge: blocking it cuts both of its exits */
  const nodeOpen = (id) => !(block === "ba" && id === "ba");

  const live = new Set();
  const sources = ["ica_l", "ica_r", "va_l", "va_r"].filter((s) => s !== block);
  const queue = [...sources];
  sources.forEach((s) => live.add(s));
  while (queue.length) {
    const cur = queue.shift();
    EDGES.forEach(([a, b, tag]) => {
      if (!edgeOpen(tag)) return;
      const next = a === cur ? b : b === cur ? a : null;
      if (!next || live.has(next) || !nodeOpen(next)) return;
      live.add(next);
      queue.push(next);
    });
  }

  const lost = TERMS.filter((id) => !live.has(id));
  const name = (id) => `${NODES[id].ab} ${NODES[id].side}`;

  return (
    <div className="glab">
      <div className="glab-controls">
        <Seg label="מה נחסם" value={block} onChange={setBlock} options={BLOCKS} />
        <Check label="Anterior communicating artery קיים" checked={acoma} onChange={setAcoma} />
        <Check label="Posterior communicating arteries קיימים" checked={pcoma} onChange={setPcoma} />
      </div>

      <div className="glab-plot">
        <svg style={{ direction: "ltr" }} viewBox="0 0 300 290" role="img" aria-label="מעגל Willis וזרימה משלימה אחרי חסימה">
          <text x="40" y="22" textAnchor="middle" fontSize="12" fontWeight="700" fill={C.gray}>שמאל</text>
          <text x="260" y="22" textAnchor="middle" fontSize="12" fontWeight="700" fill={C.gray}>ימין</text>
          {EDGES.map(([a, b, tag], i) => {
            const open = edgeOpen(tag) && nodeOpen(a) && nodeOpen(b);
            const flowing = open && live.has(a) && live.has(b);
            return (
              <line key={i} x1={NODES[a].x} y1={NODES[a].y} x2={NODES[b].x} y2={NODES[b].y}
                stroke={open ? (flowing ? "#d0392b" : "#c6d5ce") : "#c6d5ce"}
                strokeWidth={open ? 7 : 3}
                strokeDasharray={open ? "" : "6 5"}
                strokeLinecap="round" />
            );
          })}
          {Object.entries(NODES).map(([id, n]) => {
            const terminal = TERMS.includes(id);
            const dead = !live.has(id) && nodeOpen(id);
            if (!n.ab) return <circle key={id} cx={n.x} cy={n.y} r="5" fill="#d0392b" opacity={live.has(id) ? 1 : 0.25} />;
            return (
              <g key={id}>
                <circle cx={n.x} cy={n.y} r={terminal ? 15 : 12}
                  fill={live.has(id) ? "#fff" : "#f0e2dd"}
                  stroke={live.has(id) ? GOOD : BAD} strokeWidth="2.5" />
                <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="9.5" fontWeight="700"
                  fill={dead ? BAD : C.ink}>{n.ab}</text>
              </g>
            );
          })}
        </svg>
      </div>

      <Stats items={[
        ["טריטוריות מוזנות", `${TERMS.length - lost.length} מתוך ${TERMS.length}`, lost.length ? undefined : "good"],
        ["מה נותר בלי דם", lost.length ? lost.map(name).join(", ") : "שום דבר", lost.length ? "warn" : "good"],
      ]} />

      <Note tone={lost.length ? "warn" : "good"}>
        <Rich text={
          block === "none"
            ? "כשהכול פתוח, שתי המערכות מזינות את המעגל ושש הטריטוריות מקבלות דם משני כיוונים."
            : lost.length === 0
              ? "העורק נחסם — ובכל זאת שום טריטוריה לא אבדה. **הפרש הלחצים** מסובב את הזרימה דרך העורקים המקשרים, וזו בדיוק מערכת הבטיחות של המעגל."
              : "כאן המעגל לא הצליח לפצות. או שהחסימה נמצאת **אחרי** המעגל, או שאחד העורקים המקשרים חסר — ואז אין דרך חלופית."
        } />
      </Note>
      <Note>
        <Rich text="נסי לחסום **MCA שמאלי** עם המעגל שלם: הוא יישאר יבש בכל מקרה, כי הוא יוצא מהמעגל ולא נמצא עליו. זה ההבדל בין חסימה לפני המעגל לחסימה אחריו." />
      </Note>
    </div>
  );
}

/* ================================================= strokecascade: core, penumbra and the clock */

function StrokeCascade() {
  const [min, setMin] = useState(0);
  const [reperf, setReperf] = useState(false);

  /* the core grows fast at first and then plateaus; the penumbra is what is left around it */
  const total = 100;
  const grown = total * 0.28 * (1 - Math.exp(-min / 110)) + total * 0.22 * Math.min(1, min / 30);
  const core = clamp(Math.round(grown), 0, 72);
  const penumbra = total - core;
  const saved = reperf ? penumbra : Math.round(penumbra * Math.exp(-min / 600));
  const lostIfNothing = total - Math.round(penumbra * Math.exp(-min / 600));

  const label = min < 60 ? `${min} דקות` : `${(min / 60).toFixed(1)} שעות`;

  const bar = (x, w, fill, title) => (
    <g>
      <rect x={x} y="40" width={w} height="46" rx="6" fill={fill} />
      <text x={clamp(x + w / 2, 42, 518)} y="104" textAnchor="middle" fontSize="11.5" fill={C.gray}>{title}</text>
    </g>
  );

  return (
    <div className="glab">
      <div className="glab-controls">
        <Slider label="כמה זמן עבר מתחילת השבץ" value={min} min={0} max={1440} step={10}
          onChange={setMin} show={label} />
        <Check label="מחזירים עכשיו את זרימת הדם" checked={reperf} onChange={setReperf} />
      </div>

      <div className="glab-plot">
        <svg style={{ direction: "ltr" }} viewBox="0 0 560 130" role="img" aria-label="גודל לב הפגיעה והפנומברה לאורך הזמן">
          {bar(20, Math.max(6, core * 5), BAD, "לב הפגיעה")}
          {bar(20 + Math.max(6, core * 5) + 6, Math.max(6, saved * 5), GOOD, "ניתן עוד להצלה")}
          {saved < penumbra && bar(
            20 + Math.max(6, core * 5) + Math.max(6, saved * 5) + 12,
            Math.max(4, (penumbra - saved) * 5), WARN, "אבד מהפנומברה")}
          <text x="20" y="24" fontSize="12.5" fontWeight="700" fill={C.ink}>
            {reperf ? "זרימת הדם הוחזרה" : "החסימה עדיין במקום"}
          </text>
        </svg>
      </div>

      <Stats items={[
        ["לב הפגיעה", `${core}%`, "warn"],
        ["פנומברה שעוד אפשר להציל", `${saved}%`, saved > 20 ? "good" : "warn"],
        ["הנזק הסופי אם לא נעשה דבר", `${lostIfNothing}%`, "warn"],
      ]} />

      <Note tone={min < 270 ? "good" : "warn"}>
        <Rich text={
          min < 270
            ? "**בתוך השעות הראשונות** אפשר עוד לטפל גם בלב הפגיעה עצמו. זה החלון הצר ביותר."
            : "לב הפגיעה כבר אבד. מכאן ואילך כל המאמץ מכוון ל**פנומברה** — האזור שסביב, שעדיין מקבל מעט דם ויכול להתאושש גם אחרי ימים."
        } />
      </Note>
      <Note>
        <Rich text="שני סוגי הנזק פועלים בקצב שונה: **בדקות הראשונות** פוטנציאל הממברנה קורס, הדפולריזציה גורמת לשחרור רעיל של נוירוטרנסמיטורים. **בימים שאחרי** נכנסים תהליכים דלקתיים, דווקא באזורים שעדיין מקבלים מספיק דם." />
      </Note>
    </div>
  );
}

/* ================================================= bbbgate: what gets through, and where */

const PLACES = [
  { value: "body", label: "קפילרה בשאר הגוף" },
  { value: "brain", label: "קפילרה במוח" },
  { value: "cvo", label: "איבר צירקומוונטריקולרי" },
];

function BbbGate() {
  const [size, setSize] = useState(180);
  const [lipid, setLipid] = useState(70);
  const [charged, setCharged] = useState(false);
  const [carrier, setCarrier] = useState(false);
  const [place, setPlace] = useState("brain");

  const tight = place === "brain";
  let crosses;
  let why;
  if (!tight) {
    crosses = true;
    why = place === "body"
      ? "בשאר הגוף יש **מרווחים בין תאי האנדותל**, והחומרים עוברים דרכם לשני הכיוונים."
      : "באיברים הצירקומוונטריקולריים ה-BBB **חלש בכוונה**. כך המוח מנטר את הרכב הדם — ולכן גם אזור הקאה מגיב לרעלים בדם.";
  } else if (carrier) {
    crosses = true;
    why = "יש **טרנספורט אקטיבי** ייעודי. כך עוברים גלוקוז וחומצות אמינו מסוימות, גם כשהן גדולות וטעונות.";
  } else if (charged) {
    crosses = false;
    why = "מולקולה **טעונה** לא חוצה ממברנה שומנית, ובמוח אין מרווחים לעקוף דרכם.";
  } else if (size > 500) {
    crosses = false;
    why = "**מולקולות גדולות** אינן עוברות בקלות. זו הסיבה שתרופות רבות נעצרות כאן.";
  } else if (lipid >= 55) {
    crosses = true;
    why = "מולקולה **קטנה ומסיסה בשומן** חוצה ישירות דרך הממברנה — כך עוברים חמצן, פחמן דו־חמצני, סטרואידים ואלכוהול.";
  } else {
    crosses = false;
    why = "המולקולה קטנה, אבל **לא מסיסה בשומן** מספיק כדי לחצות את הממברנה, ובלי טרנספורטר אין לה דרך.";
  }

  return (
    <div className="glab">
      <div className="glab-controls">
        <Seg label="איפה הקפילרה" value={place} onChange={setPlace} options={PLACES} />
        <Slider label="גודל המולקולה" value={size} min={20} max={1200} step={20}
          onChange={setSize} show={`${size} דלטון`} />
        <Slider label="מסיסות בשומן" value={lipid} min={0} max={100} step={5}
          onChange={setLipid} show={`${lipid}%`} />
        <Check label="המולקולה טעונה" checked={charged} onChange={setCharged} />
        <Check label="קיים טרנספורטר ייעודי" checked={carrier} onChange={setCarrier} />
      </div>

      <div className="glab-plot">
        <svg style={{ direction: "ltr" }} viewBox="0 0 600 190" role="img" aria-label="מעבר מולקולה מכלי הדם אל רקמת המוח">
          <rect x="0" y="0" width="600" height="68" fill="#fbe7e3" />
          <text x="16" y="26" fontSize="12.5" fontWeight="700" fill="#a33b24">דם</text>
          <rect x="0" y="118" width="600" height="72" fill="#e7f1ec" />
          <text x="16" y="176" fontSize="12.5" fontWeight="700" fill={GOOD}>רקמת המוח</text>

          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <rect x={20 + i * 90} y="68" width={tight ? 84 : 76} height="50" rx="7"
                fill="#cfe6f5" stroke="#8fb6dd" strokeWidth="1.6" />
              {i < 4 && (
                <rect x={20 + i * 90 + (tight ? 84 : 76)} y="68" width={tight ? 6 : 14} height="50"
                  fill={tight ? "#2b6b53" : "#fff"} />
              )}
            </g>
          ))}
          <text x="584" y="98" textAnchor="end" fontSize="11.5" fill={C.gray}>
            {tight ? "tight junctions" : "מרווחים פתוחים"}
          </text>

          <circle cx="242" cy={crosses ? 150 : 40} r={10 + size / 160} fill={crosses ? GOOD : BAD} />
          <path d={crosses ? "M242 50 L242 128" : "M242 52 L242 62 M230 62 L254 62"}
            stroke={crosses ? GOOD : BAD} strokeWidth="3" fill="none" />
        </svg>
      </div>

      <Stats items={[
        ["המולקולה", crosses ? "עוברת" : "נעצרת", crosses ? "good" : "warn"],
        ["המסלול", !tight ? "מרווחים בין התאים" : carrier ? "טרנספורט אקטיבי" : crosses ? "דיפוזיה דרך הממברנה" : "אין מסלול"],
      ]} />

      <Note tone={crosses ? "good" : "warn"}><Rich text={why} /></Note>
      <Note>
        <Rich text="ה-BBB הוא **שני דברים יחד**: מחסום פיזי — שורות של tight junctions, התנגדות חשמלית גבוהה, מעט שלפוחיות פינוציטוזה ואסטרוציטים שעוטפים את הנים — ו**מערכת טרנספורט מבוקרת** שמכניסה בדיוק את מה שצריך." />
      </Note>
    </div>
  );
}

export const VASCULAR_WIDGETS = {
  ischemiaclock: IschemiaClock,
  vesseltree: VesselTree,
  territorylab: TerritoryLab,
  willisring: WillisRing,
  strokecascade: StrokeCascade,
  bbbgate: BbbGate,
};

export default VASCULAR_WIDGETS;
