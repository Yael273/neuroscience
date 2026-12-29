import React, { useMemo, useState } from "react";
import { assetUrl } from "../utils/assetUrl";
import { Rich, Seg, Note } from "./labKit";
import "../styles/genetics-lab.css";
import "../styles/neuro-lab.css";
import { CORTEX_WIDGETS } from "./NeuroCortexLab";
import { AMP_WIDGETS } from "./NeuroAmputationLab";
import { BASICS_WIDGETS } from "./NeuroBasicsLab";
import { BRIDGE_WIDGETS } from "./NeuroBridgeLab";
import { IMMUNE_WIDGETS } from "./NeuroImmuneLab";
import { VASCULAR_WIDGETS } from "./NeuroVascularLab";

/*
 * Interactive models for the functional-neuroanatomy lessons.
 * A section opts in with  visual: { type: "lab", widget: "<name>", title, lead, ...props }.
 * The shell (.glab) is shared with GeneticsLab so both look the same.
 */

/* ---------------------------------------------------------------- lesion: where does a lesion show up? */

const SIDE = { R: "ימין", L: "שמאל" };
const opp = (s) => (s === "R" ? "L" : "R");

const LEVELS = [
  { value: "nerve", label: "עצב פריפרי" },
  { value: "cord", label: "חצי חוט השדרה" },
  { value: "stem", label: "גזע המוח (מעל המדולה)" },
  { value: "fore", label: "קורטקס / תלמוס" },
  { value: "cereb", label: "צרבלום" },
  { value: "bg", label: "גרעיני הבסיס" }
];

// Path of each system for body side b. Every stop: [label, level, side | null].
const PATHS = {
  pain: {
    name: "כאב וטמפרטורה", tract: "spinothalamic",
    stops: (b) => [["עור", "nerve", b], ["סינפסה בחוט השדרה", "entry", b], ["חצייה בחוט השדרה", null, null],
      ["עולה בחוט השדרה", "cord", opp(b)], ["גזע המוח", "stem", opp(b)], ["תלמוס", "fore", opp(b)], ["קורטקס סומטוסנסורי", "fore", opp(b)]]
  },
  touch: {
    name: "מגע עדין ותחושת מיקום", tract: "posterior column–medial lemniscus",
    stops: (b) => [["עור ומפרקים", "nerve", b], ["עולה בחוט השדרה", "cord", b], ["סינפסה וחצייה במדולה", null, null],
      ["גזע המוח", "stem", opp(b)], ["תלמוס", "fore", opp(b)], ["קורטקס סומטוסנסורי", "fore", opp(b)]]
  },
  motor: {
    name: "כוח ותנועה רצונית", tract: "corticospinal",
    stops: (b) => [["קורטקס מוטורי", "fore", opp(b)], ["גזע המוח", "stem", opp(b)], ["חצייה במדולה", null, null],
      ["יורד בחוט השדרה", "cord", b], ["lower motor neuron", "cord", b], ["עצב לשריר", "nerve", b]]
  },
  coord: {
    name: "תיאום תנועה", tract: "צרבלום",
    stops: (b) => [["קלט מהגוף", "nerve", b], ["חוט השדרה", "cord", b], ["צרבלום", "cereb", b], ["אין חצייה", null, null]]
  },
  plan: {
    name: "תכנון וויסות תנועה", tract: "גרעיני הבסיס",
    stops: (b) => [["קורטקס", "fore", opp(b)], ["גרעיני הבסיס", "bg", opp(b)], ["תלמוס ← קורטקס מוטורי", "fore", opp(b)], ["corticospinal לגוף", null, null]]
  }
};

const WHY = {
  nerve: "בעצב הפריפרי עוברים יחד ה־primary afferents וה־lower motor neurons, וכולם **באותו צד** של הגוף. לכן כל מה שנפגע הוא באותו צד, כולל קשת הרפלקס.",
  cord: "בחוט השדרה כל מסלול נמצא בשלב אחר: מסלול הכאב **כבר חצה** (הסינפסה השנייה בחוט השדרה), מסלול המגע **עוד לא חצה** (הוא חוצה במדולה), וה־corticospinal **כבר חצה** במדולה בדרכו למטה. לכן הכאב נפגע בצד הנגדי, והמגע והכוח באותו צד.",
  stem: "מעל המדולה **שלושת המסלולים כבר חצו**. לכן כל הפגיעות (כאב, מגע, כוח) הן בצד הנגדי לנזק.",
  fore: "כל המיספרה מייצגת את **הצד הנגדי** של הגוף. גם המפה הסומטוסנסורית (postcentral) וגם המוטורית (precentral) הן מפות של הצד השני.",
  cereb: "בדרך לצרבלום **אין חצייה של קו האמצע**: כל המיספרה צרבלרית קשורה לאותו צד של הגוף. לכן נזק לצרבלום פוגע בתיאום **באותו צד**, ולא בתחושה.",
  bg: "גרעיני הבסיס משפיעים על תנועה דרך הפלט של הקורטקס המוטורי (דרך התלמוס), והקורטקס שולט בצד הנגדי. לכן נזק לגרעיני הבסיס מתבטא **בצד הנגדי**."
};

function Lesion() {
  const [level, setLevel] = useState("cord");
  const [side, setSide] = useState("R");
  const hit = (stop) => stop[1] === level && stop[2] === side;
  const rows = Object.entries(PATHS).map(([key, p]) => {
    const body = ["R", "L"].find(b => p.stops(b).some(hit));
    return { key, p, body, stops: p.stops(body || "R") };
  });
  const motorHit = rows.find(r => r.key === "motor").body;
  const reflex = !motorHit ? null : level === "nerve"
    ? "החולשה מלווה ב**היעדר רפלקס**: קשת הרפלקס (afferent ו־LMN) נקטעה."
    : "החולשה היא של upper motor neuron: **הרפלקסים תקינים או מוגברים**, כי קשת הרפלקס בחוט השדרה שלמה.";
  return (
    <>
      <div className="glab-controls">
        <Seg label="מיקום הנזק" options={LEVELS} value={level} onChange={setLevel} />
        <Seg label="צד הנזק" options={[{ value: "R", label: "ימין" }, { value: "L", label: "שמאל" }]} value={side} onChange={setSide} />
      </div>
      <div className="nlab-paths">
        {rows.map(({ key, p, body, stops }) => (
          <div key={key} className={`nlab-path${body ? " is-hit" : ""}`}>
            <div className="nlab-path-head">
              <b>{p.name}</b>
              <span className={body ? "nlab-tag nlab-tag--warn" : "nlab-tag"}>
                {body ? `נפגע בצד ${SIDE[body]} של הגוף` : "לא נפגע"}
              </span>
            </div>
            <ol className="nlab-stops" aria-label={`המסלול של ${p.name}`}>
              {stops.map((s, i) => (
                <li key={i} className={`${s[1] ? "" : "is-cross "}${body && hit(s) ? "is-cut" : ""}`}>
                  <Rich text={s[0]} />{s[2] && <small>{SIDE[s[2]]}</small>}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
      <Note><Rich text={WHY[level]} /></Note>
      {reflex && <Note tone="warn"><Rich text={reflex} /></Note>}
    </>
  );
}

/* ---------------------------------------------------------------- hematoma: epidural vs subdural */

const CX = 200, CY = 226;
const pt = (r, deg) => {
  const a = (deg * Math.PI) / 180;
  return [CX + r * Math.cos(a), CY - r * Math.sin(a)];
};
const ring = (r1, r2, a1 = 0, a2 = 180) => {
  const [x1, y1] = pt(r2, a1), [x2, y2] = pt(r2, a2), [x3, y3] = pt(r1, a2), [x4, y4] = pt(r1, a1);
  const big = a2 - a1 > 180 ? 1 : 0;
  return `M${x1},${y1} A${r2},${r2} 0 ${big} 0 ${x2},${y2} L${x3},${y3} A${r1},${r1} 0 ${big} 1 ${x4},${y4} Z`;
};
// Blood collection between radius rOut and an inner edge rOut - depth(t), t in 0..1 along the arc.
const blob = (rOut, a1, a2, depth) => {
  const outer = [], inner = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40, a = a1 + (a2 - a1) * t;
    outer.push(pt(rOut, a));
    inner.unshift(pt(rOut - depth(t), a));
  }
  return "M" + [...outer, ...inner].map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" L") + " Z";
};

// Biconvex collection: the skull on the outside, the dura pushed inward as an arc of radius rIn.
const lensInner = (rOut, a1, a2, rIn) => `M${pt(rOut, a2)} A${rIn},${rIn} 0 0 0 ${pt(rOut, a1)}`;
const lens = (rOut, a1, a2, rIn) => `M${pt(rOut, a1)} A${rOut},${rOut} 0 0 0 ${pt(rOut, a2)} A${rIn},${rIn} 0 0 0 ${pt(rOut, a1)} Z`;

const BLEEDS = {
  none: { label: "מצב תקין" },
  epi: {
    label: "Epidural hematoma",
    path: lens(172, 120, 160, 75), dura: lensInner(172, 120, 160, 75),
    facts: [
      ["מרחב", "epidural space: בין הגולגולת ל־dura (מרחב שנוצר רק בפתולוגיה)"],
      ["מקור", "**עורקי**: קרע בעורקי ה־dura (middle meningeal), בדרך כלל אחרי חבלה ושבר בגולגולת"],
      ["צורה ב־CT", "**עדשה** (lens-shaped, דו־קמורה)"],
      ["קו האמצע", "**יכול לחצות**: הדימום מחוץ ל־dura, ולכן ה־falx אינו מגביל אותו. (תוספת: לרוב הוא נעצר בתפרי הגולגולת, שבהם ה־dura מחוברת לעצם)"],
      ["קצב ותוצאות", "מתרחב מהר. אפקט מסה: לחץ על הקורטקס (היפר־רפלקסיה), והרניאציה עם לחץ על גזע המוח (פגיעה בהכרה, הרחבת אישונים)"]
    ]
  },
  sub: {
    label: "Subdural hematoma",
    path: blob(166, 96, 176, t => 11 * Math.pow(Math.sin(Math.PI * t), 0.55)),
    facts: [
      ["מרחב", "subdural space: בין ה־dura ל־arachnoid"],
      ["מקור", "**ורידי**: קרע בווריד שעובר בין ה־arachnoid לסינוס ב־dura (bridging vein). בתאוצה מהירה הוורידים זזים עם הגולגולת והמוח \"מפגר\" אחריהם (shaken-baby)"],
      ["צורה ב־CT", "**סהר** (crescent-shaped) שמתפרס לאורך ההמיספרה"],
      ["קו האמצע", "בדרך כלל **לא חוצה** (ה־falx עוצר אותו), חוץ מדימום מאסיבי"],
      ["קצב", "לעיתים מהיר, אך לרוב מתפתח **באיטיות**"]
    ]
  }
};

function Hematoma() {
  const [kind, setKind] = useState("epi");
  const b = BLEEDS[kind];
  const sutures = [120, 160, 60, 20];
  return (
    <>
      <Seg label="סוג הדימום" options={Object.entries(BLEEDS).map(([value, x]) => ({ value, label: x.label }))} value={kind} onChange={setKind} />
      <figure className="nlab-figure">
        <svg viewBox="0 0 400 236" role="img" aria-label={`חתך קורונלי סכמטי של קרומי המוח: ${b.label}`}>
          <path d={ring(188, 200)} fill="#f3d9c6" />
          <path d={ring(172, 188)} fill="#e7e1d6" stroke="#b9ae9c" strokeWidth="1" />
          {sutures.map(a => { const [x1, y1] = pt(172, a), [x2, y2] = pt(188, a); return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#7a6a55" strokeWidth="2" strokeDasharray="3 2" />; })}
          <path d={ring(166, 171)} fill="#8d7d6b" />
          <path d={ring(163, 166)} fill="#b7a6d9" />
          <path d={ring(155, 163)} fill="#d8ecf7" />
          <path d={ring(0.1, 155)} fill="#f2c9cf" />
          {[100, 115, 130, 145, 160, 170, 80, 65, 50, 35, 20, 10].map(a => { const [x1, y1] = pt(155, a), [x2, y2] = pt(138, a); return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#d99aa4" strokeWidth="2" />; })}
          <path d={`M${CX - 5},${CY - 171} L${CX + 5},${CY - 171} L${CX + 2},${CY - 40} L${CX - 2},${CY - 40} Z`} fill="#8d7d6b" />
          <path d={`M${CX - 9},${CY - 171} L${CX + 9},${CY - 171} L${CX},${CY - 158} Z`} fill="#3a6fb0" />
          {(() => { const [x1, y1] = pt(155, 104), [x2, y2] = pt(166, 97); return <path d={`M${x1},${y1} Q${x2},${y2} ${CX - 8},${CY - 166}`} stroke="#3a6fb0" strokeWidth="2.5" fill="none" />; })()}
          {(() => { const [x, y] = pt(175, 140); return <circle cx={x} cy={y} r="4" fill="#c92a2a" />; })()}
          {b.path && <path d={b.path} fill="#a51d24" opacity=".88" className="nlab-blood" />}
          {b.dura && <path d={b.dura} fill="none" stroke="#8d7d6b" strokeWidth="4" />}
        </svg>
        <figcaption>
          <ul className="nlab-key">
            <li><i style={{ background: "#e7e1d6" }} />גולגולת (קווים מקווקווים = תפרים)</li>
            <li><i style={{ background: "#8d7d6b" }} />dura mater ו־falx</li>
            <li><i style={{ background: "#b7a6d9" }} />arachnoid</li>
            <li><i style={{ background: "#d8ecf7" }} />subarachnoid space (CSF)</li>
            <li><i style={{ background: "#3a6fb0" }} />סינוס ו־bridging vein</li>
            <li><i style={{ background: "#c92a2a" }} />middle meningeal artery</li>
          </ul>
        </figcaption>
      </figure>
      {b.facts ? (
        <dl className="nlab-facts">
          {b.facts.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd><Rich text={v} /></dd></div>))}
        </dl>
      ) : <Note>בתנאים תקינים ה־dura צמודה לגולגולת וה־arachnoid צמוד ל־dura: ה־epidural וה־subdural הם מרחבים **פוטנציאליים** שנפתחים רק כשמצטבר ביניהם דם. בחרי סוג דימום.</Note>}
    </>
  );
}

/* ---------------------------------------------------------------- CSF circulation and hydrocephalus */

const CSF_NODES = [
  { id: "lat", name: "חדרים לטרליים", sub: "choroid plexus: רוב הייצור" },
  { id: "monro", gate: "interventricular foramen (Monro)" },
  { id: "third", name: "חדר שלישי" },
  { id: "aq", gate: "cerebral aqueduct" },
  { id: "fourth", name: "חדר רביעי" },
  { id: "outlets", gate: "Magendie + Luschka" },
  { id: "sas", name: "subarachnoid space", sub: "וציסטרנות" },
  { id: "villi", gate: "arachnoid villi / granulations" },
  { id: "sinus", name: "סינוס ורידי", sub: "חזרה לדם" }
];
const SCEN = {
  normal: { label: "זרימה תקינה" },
  monro: { label: "חסימה ב־Monro (גידול)", block: "monro", one: true },
  aq: { label: "היצרות ה־aqueduct", block: "aq" },
  outlets: { label: "חסימת יציאות החדר הרביעי", block: "outlets" },
  villi: { label: "ליקוי בספיגה (אחרי דימום)", block: "villi" },
  over: { label: "ייצור עודף (papilloma)", over: true }
};
const ORDER = CSF_NODES.map(n => n.id);
const RATE = 0.35; // ml per minute (350 µl/min)

function Csf() {
  const [scen, setScen] = useState("aq");
  const [hours, setHours] = useState(1);
  const s = SCEN[scen];
  const blockAt = s.block ? ORDER.indexOf(s.block) : -1;
  const dilated = (id) => {
    if (s.over) return id !== "sinus" && !CSF_NODES.find(n => n.id === id).gate;
    if (blockAt < 0) return false;
    const i = ORDER.indexOf(id);
    return i < blockAt && !CSF_NODES[i].gate;
  };
  const type = s.over || s.block === "villi" ? "communicating" : s.block ? "non-communicating" : null;
  const ml = Math.round(RATE * 60 * hours);
  return (
    <>
      <Seg label="מה קורה?" options={Object.entries(SCEN).map(([value, x]) => ({ value, label: x.label }))} value={scen} onChange={setScen} />
      <ol className="nlab-flow" aria-label="מסלול זרימת ה־CSF">
        {CSF_NODES.map((n, i) => n.gate ? (
          <li key={n.id} className={`nlab-gate${i === blockAt ? " is-blocked" : ""}`}>
            <span className="nlab-gate-mark" aria-hidden="true">{i === blockAt ? "✕" : "←"}</span><bdi dir="ltr">{n.gate}</bdi>
          </li>
        ) : (
          <li key={n.id} className={`nlab-room${dilated(n.id) ? " is-big" : ""}`}>
            {n.id === "lat" && s.one ? (
              <span className="nlab-twin"><b className="is-big">צד החסימה</b><b>הצד השני</b></span>
            ) : null}
            <b><Rich text={n.name} /></b>
            {n.sub && <small><Rich text={n.sub} /></small>}
            {dilated(n.id) && <em>מורחב</em>}
          </li>
        ))}
      </ol>
      {type ? (
        <>
          <Note tone="warn">
            <Rich text={type === "communicating"
              ? "**Communicating hydrocephalus**: אין חסימה בין החדרים ל־subarachnoid space. הבעיה היא בספיגה או בייצור, ולכן כל החדרים מורחבים."
              : `**Non-communicating hydrocephalus**: יש חסימה בזרימה, ורק החללים שלפני החסימה מתרחבים${s.one ? " (כאן רק החדר הלטרלי שבצד החסימה)" : ""}.`} />
          </Note>
          {!s.over && (
            <div className="nlab-timer">
              <label className="glab-slider">
                <span>זמן מאז החסימה: <b>{hours} {hours === 1 ? "שעה" : "שעות"}</b></span>
                <input type="range" min="1" max="24" value={hours} onChange={e => setHours(+e.target.value)} />
              </label>
              <p>
                הייצור ממשיך בקצב קבוע של כ־350 µl לדקה, והוא לא מושפע מהלחץ בחדרים. לכן כל שעה מצטברים כ־21 ml.
                אחרי {hours} {hours === 1 ? "שעה" : "שעות"}: <b>כ־{ml} ml</b>, כלומר פי {(ml / 25).toFixed(1)} מכל ה־CSF שבחדרים (כ־25 ml).
              </p>
            </div>
          )}
        </>
      ) : (
        <Note tone="good">CSF מיוצר בעיקר ב־choroid plexus של החדרים הלטרליים, זורם לחדר השלישי והרביעי, יוצא דרך שלושת הפתחים ל־subarachnoid space ונספג דרך ה־arachnoid villi לסינוס הוורידי. בחרי תקלה כדי לראות היכן הנוזל מצטבר.</Note>
      )}
    </>
  );
}

/* ---------------------------------------------------------------- neural tube closure */

const DAYS = [
  { day: 16, title: "neural plate", text: "סיגנלים מה־mesoderm (ה־notochord) משרים אזור ייחודי ב־ectoderm להפוך ל־**neural plate**." },
  { day: 18, title: "neural groove", text: "ה־neural plate מתקפל בהדרגה בשני קצותיו: נוצר **neural groove** בין שני neural folds." },
  { day: 22, title: "תחילת הסגירה", text: "ה־folds נפגשים ומתאחים ל־**neural tube**. הסגירה מתחילה ב**רמה הצווארית** ומתקדמת כמו רוכסן לשני הכיוונים. תאי ה־neural crest ניתקים מהקצוות." },
  { day: 24, title: "rostral neuropore נסגר", text: "הפתח הקדמי (**rostral neuropore**), העתיד להיות המוח, נסגר ביום ה־24." },
  { day: 27, title: "caudal neuropore נסגר", text: "הפתח האחורי (**caudal neuropore**), העתיד להיות חוט השדרה, נסגר ביום ה־27. החלל שבתוך הצינור יהפוך למערכת החדרים." }
];
const DEFECTS = {
  none: { label: "התפתחות תקינה" },
  rostral: { label: "אי סגירה קדמית", name: "Anencephaly", text: "החלק הקדמי של הצינור לא נסגר: ה־forebrain וחלקים מהגולגולת שסביבו חסרים, ושאר חלקי המוח (diencephalon, brainstem) חשופים." },
  caudal: { label: "אי סגירה אחורית", name: "Spina bifida", text: "החלק האחורי של הצינור לא נסגר: התפתחות לא שלמה של חוט השדרה או של עטיפותיו. הצורה החמורה היא **myelomeningocele** (cystic spina bifida), ויש צורות קלות יותר עם או בלי נזק לחוט השדרה. מחקרים רבים מראים קשר לחוסר ב**חומצה פולית**." },
  full: { label: "אי סגירה מוחלטת", name: "Craniorachischisis", text: "הצינור לא נסגר כלל: ה־CNS נראה כחריץ פתוח לאורך הראש והגוף, ויכולים להיות שיבושים נלווים בגולגולת ובחוליות." }
};

function Section({ day }) {
  // Cross-section of the dorsal embryo: ectoderm on top, neural tissue in purple, notochord below.
  if (day === 16) return (
    <svg viewBox="0 0 220 120" aria-hidden="true"><rect x="10" y="40" width="200" height="12" rx="6" fill="#f3d0a8" /><rect x="70" y="40" width="80" height="16" rx="7" fill="#9b8bd6" /><circle cx="110" cy="80" r="9" fill="#3fa96b" /></svg>
  );
  if (day === 18) return (
    <svg viewBox="0 0 220 120" aria-hidden="true"><path d="M10 40 H70 Q80 40 86 56 Q110 92 134 56 Q140 40 150 40 H210 V52 H152 Q146 52 142 64 Q110 108 78 64 Q74 52 68 52 H10 Z" fill="#f3d0a8" /><path d="M70 40 Q80 40 86 56 Q110 92 134 56 Q140 40 150 40 L150 54 Q143 54 140 64 Q110 104 80 64 Q77 54 70 54 Z" fill="#9b8bd6" /><circle cx="110" cy="104" r="8" fill="#3fa96b" /></svg>
  );
  return (
    <svg viewBox="0 0 220 120" aria-hidden="true"><rect x="10" y="22" width="200" height="12" rx="6" fill="#f3d0a8" /><circle cx="110" cy="66" r="24" fill="#9b8bd6" /><circle cx="110" cy="66" r="8" fill="#eef4ff" /><circle cx="82" cy="40" r="5" fill="#e8a33d" /><circle cx="138" cy="40" r="5" fill="#e8a33d" /><circle cx="110" cy="106" r="8" fill="#3fa96b" /></svg>
  );
}

function NeuralTube() {
  const [i, setI] = useState(2);
  const [defect, setDefect] = useState("none");
  const d = DAYS[i];
  // Closure front: share of the tube (0 = rostral end, 1 = caudal end) that is closed.
  const closed = (pos) => {
    if (d.day < 22) return false;
    if (defect === "full") return false;
    if (defect === "rostral" && pos < 0.2) return false;
    if (defect === "caudal" && pos > 0.8) return false;
    if (d.day === 22) return pos > 0.3 && pos < 0.55;
    if (d.day === 24) return pos < 0.8;
    return true;
  };
  const cells = Array.from({ length: 20 }, (_, k) => (k + 0.5) / 20);
  const df = DEFECTS[defect];
  return (
    <>
      <div className="glab-controls">
        <label className="glab-slider">
          <span>יום אחרי ההפריה: <b>{d.day}</b> · {d.title}</span>
          <input type="range" min="0" max={DAYS.length - 1} value={i} onChange={e => setI(+e.target.value)} />
        </label>
        <Seg label="תרחיש" options={Object.entries(DEFECTS).map(([value, x]) => ({ value, label: x.label }))} value={defect} onChange={setDefect} />
      </div>
      <div className="nlab-tube">
        <figure>
          <Section day={defect === "full" && d.day > 18 ? 18 : d.day} />
          <figcaption>חתך רוחב ברמת הצוואר: <span style={{ color: "#c77d12" }}>ectoderm</span>, <span style={{ color: "#6e5cc4" }}>רקמה עצבית</span>, <span style={{ color: "#2d8a55" }}>notochord</span></figcaption>
        </figure>
        <figure>
          <div className="nlab-zip" aria-label="מבט גבי על הצינור: חלקים סגורים ופתוחים">
            <span className="nlab-zip-end">ראש · rostral neuropore</span>
            {cells.map(p => (
              <i key={p} className={closed(p) ? "is-closed" : d.day >= 22 && (d.day === 27 || (d.day === 24 && p < 0.8)) ? "is-open-bad" : ""} />
            ))}
            <span className="nlab-zip-end">זנב · caudal neuropore</span>
          </div>
          <figcaption>מבט מלמעלה: סגול = צינור סגור</figcaption>
        </figure>
      </div>
      <Note><Rich text={d.text} /></Note>
      {df.name && (
        <Note tone="warn"><Rich text={`**${df.name}** (כ־1 ל־1000 לידות לכלל ליקויי הסגירה): ${df.text}`} />{d.day < 27 ? " (הזיזי את הסרגל ליום 27 כדי לראות את התוצאה.)" : ""}</Note>
      )}
    </>
  );
}

/* ---------------------------------------------------------------- brain vesicles */

const VES = {
  pros: { name: "Prosencephalon", he: "forebrain", color: "#4f8fd8" },
  mes: { name: "Mesencephalon", he: "midbrain", color: "#ef8a2c" },
  rhomb: { name: "Rhombencephalon", he: "hindbrain", color: "#8cbf3f" },
  tel: { name: "Telencephalon", from: "pros", color: "#2f6fc0", adult: "קורטקס צרברלי, גרעיני הבסיס, היפוקמפוס, אמיגדלה", vent: "החדרים הלטרליים" },
  di: { name: "Diencephalon", from: "pros", color: "#7fb3ea", adult: "תלמוס, היפותלמוס (וגם הרשתית)", vent: "החדר השלישי" },
  mes2: { name: "Mesencephalon", from: "mes", color: "#ef8a2c", adult: "midbrain", vent: "cerebral aqueduct" },
  met: { name: "Metencephalon", from: "rhomb", color: "#8cbf3f", adult: "pons וצרבלום", vent: "החלק העליון של החדר הרביעי" },
  myel: { name: "Myelencephalon", from: "rhomb", color: "#b9d77a", adult: "medulla", vent: "החלק התחתון של החדר הרביעי" }
};
const STAGES = {
  three: { label: "שבוע 4: 3 שלפוחיות", parts: ["pros", "mes", "rhomb"] },
  five: { label: "שבוע 5: 5 שלפוחיות", parts: ["tel", "di", "mes2", "met", "myel"] }
};

function Vesicles() {
  const [stage, setStage] = useState("five");
  const [pick, setPick] = useState("tel");
  const parts = STAGES[stage].parts;
  const cur = parts.includes(pick) ? pick : parts[0];
  const v = VES[cur];
  const kids = Object.entries(VES).filter(([, x]) => x.from === cur);
  return (
    <>
      <Seg label="שלב" options={Object.entries(STAGES).map(([value, x]) => ({ value, label: x.label }))} value={stage} onChange={(s) => { setStage(s); setPick(STAGES[s].parts[0]); }} />
      <div className="nlab-ves">
        <div className="nlab-ves-tube" role="group" aria-label="השלפוחיות מהראש לזנב">
          {parts.map(k => (
            <button key={k} type="button" aria-pressed={k === cur} className={k === cur ? "is-on" : ""}
              style={{ background: VES[k].color }} onClick={() => setPick(k)}>
              <span dir="ltr">{VES[k].name}</span>
            </button>
          ))}
          <span className="nlab-ves-cord">חוט השדרה</span>
        </div>
        <div className="nlab-ves-card">
          <h5 dir="ltr">{v.name}</h5>
          {v.he && <p>בשם הנפוץ: <b dir="ltr">{v.he}</b></p>}
          {v.from && <p>נוצר מ־<b dir="ltr">{VES[v.from].name}</b></p>}
          {v.adult && <p>במוח הבוגר: <b><Rich text={v.adult} /></b></p>}
          {v.vent && <p>החלל שבתוכו: <b><Rich text={v.vent} /></b></p>}
          {kids.length > 0 && <p>יתחלק בשבוע 5 ל־{kids.map(([k, x], j) => <React.Fragment key={k}>{j ? " ו־" : ""}<b dir="ltr">{x.name}</b></React.Fragment>)}.</p>}
        </div>
      </div>
      <Note><Rich text={stage === "three"
        ? "בשבוע הרביעי ה־neural tube יוצר **3 שלפוחיות ראשוניות** ו־2 כיפופים (flexures): ה־cephalic flexure נשאר, וה־cervical flexure נעלם בהמשך."
        : "בשבוע החמישי ה־prosencephalon וה־rhombencephalon מתחלקים, ונוצרות **5 שלפוחיות** ו־3 כיפופים. ה־pontine flexure נוצר בשלב הזה, והחלל שלידו יהיה החדר הרביעי."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- connectivity conservation (MSP) */

const N = 8;
const COMM_ORDER = [0, 1, 7, 2, 6, 3, 5, 4];
const CHORDS = [[0, 4], [2, 6], [1, 5], [3, 7], [1, 4], [3, 6]];

function msp(k, m) {
  const adj = Array.from({ length: 2 * N }, () => new Set());
  const link = (a, b) => { adj[a].add(b); adj[b].add(a); };
  for (let h = 0; h < 2; h++) {
    for (let i = 0; i < N; i++) link(h * N + i, h * N + ((i + 1) % N));
    for (let c = 0; c < m; c++) link(h * N + CHORDS[c][0], h * N + CHORDS[c][1]);
  }
  for (let c = 0; c < k; c++) link(COMM_ORDER[c], N + COMM_ORDER[c]);
  let sum = 0, pairs = 0, edges = 0;
  adj.forEach(s => { edges += s.size; });
  for (let s = 0; s < 2 * N; s++) {
    const dist = Array(2 * N).fill(-1); dist[s] = 0; const q = [s];
    while (q.length) { const u = q.shift(); adj[u].forEach(v => { if (dist[v] < 0) { dist[v] = dist[u] + 1; q.push(v); } }); }
    dist.forEach((d, t) => { if (t !== s) { sum += d; pairs++; } });
  }
  return { msp: sum / pairs, ratio: k / (edges / 2) };
}

function nodeXY(h, i) {
  const a = Math.PI + (2 * Math.PI * i) / N; // node 0 points to the midline
  const x = 290 + 62 * Math.cos(a), y = 92 + 62 * Math.sin(a);
  return h ? [x, y] : [400 - x, y];
}

function Msp() {
  const [k, setK] = useState(2);
  const [m, setM] = useState(0);
  const cur = useMemo(() => msp(k, m), [k, m]);
  const ref = useMemo(() => msp(6, 0), []);
  const diff = cur.msp - ref.msp;
  return (
    <>
      <div className="glab-controls">
        <label className="glab-slider">
          <span>קשרים בין־המיספריים (commissural): <b>{k}</b></span>
          <input type="range" min="1" max="8" value={k} onChange={e => setK(+e.target.value)} />
        </label>
        <label className="glab-slider">
          <span>קיצורי דרך בתוך כל המיספרה: <b>{m}</b></span>
          <input type="range" min="0" max={CHORDS.length} value={m} onChange={e => setM(+e.target.value)} />
        </label>
      </div>
      <figure className="nlab-figure nlab-net">
        <svg viewBox="0 0 400 184" role="img" aria-label={`רשת של שתי המיספרות עם ${k} קשרים בין־המיספריים ו־${m} קיצורי דרך`}>
          {[0, 1].map(h => Array.from({ length: N }, (_, i) => {
            const [x1, y1] = nodeXY(h, i), [x2, y2] = nodeXY(h, (i + 1) % N);
            return <line key={`r${h}${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={h ? "#3a6fb0" : "#c2410c"} strokeWidth="2" opacity=".55" />;
          }))}
          {[0, 1].map(h => CHORDS.slice(0, m).map(([a, b]) => {
            const [x1, y1] = nodeXY(h, a), [x2, y2] = nodeXY(h, b);
            return <line key={`c${h}${a}${b}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={h ? "#3a6fb0" : "#c2410c"} strokeWidth="2.5" />;
          }))}
          {COMM_ORDER.slice(0, k).map(i => {
            const [x1, y1] = nodeXY(0, i), [x2, y2] = nodeXY(1, i);
            return <path key={`k${i}`} d={`M${x1},${y1} Q200,${(y1 + y2) / 2 + (y1 < 92 ? -40 : y1 > 92 ? 40 : 0)} ${x2},${y2}`} stroke="#2f9e44" strokeWidth="2.5" fill="none" />;
          })}
          {[0, 1].map(h => Array.from({ length: N }, (_, i) => {
            const [x, y] = nodeXY(h, i);
            return <circle key={`n${h}${i}`} cx={x} cy={y} r="6" fill="#fff" stroke="#163c2b" strokeWidth="1.5" />;
          }))}
        </svg>
        <figcaption>
          <ul className="nlab-key">
            <li><i style={{ background: "#c2410c" }} />קשרים בהמיספרה שמאל</li>
            <li><i style={{ background: "#3a6fb0" }} />קשרים בהמיספרה ימין</li>
            <li><i style={{ background: "#2f9e44" }} />קשרים בין־המיספריים</li>
          </ul>
        </figcaption>
      </figure>
      <div className="nlab-stats">
        <div><small>MSP (מספר הצעדים הממוצע בין שני צמתים)</small><b>{cur.msp.toFixed(2)}</b></div>
        <div><small>שיעור הקשרים הבין־המיספריים</small><b>{Math.round(cur.ratio * 100)}%</b></div>
      </div>
      <Note tone={Math.abs(diff) < 0.08 ? "good" : diff > 0 ? "warn" : undefined}>
        <Rich text={Math.abs(diff) < 0.08
          ? "ה־MSP כמעט זהה לרשת הייחוס (6 קשרים בין־המיספריים, בלי קיצורי דרך). זה **עקרון שימור הקישוריות**: פחות קשרים בין ההמיספרות פוצו בקישוריות טובה יותר בתוך כל המיספרה."
          : diff > 0
            ? `ה־MSP גבוה ב־${diff.toFixed(2)} מרשת הייחוס, כלומר הקישוריות הכוללת **נמוכה** יותר. נסי להוסיף קיצורי דרך בתוך ההמיספרות ולראות אם אפשר לפצות.`
            : `ה־MSP נמוך ב־${(-diff).toFixed(2)} מרשת הייחוס: הקישוריות הכוללת **גבוהה** יותר. MSP נמוך = פחות צעדים = קישוריות טובה.`} />
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- quiz: identify (optionally from a picture) */

// Choices are shared by all items, unless an item brings its own.
function Quiz({ choices: shared = [], items = [] }) {
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState({});
  const item = items[i];
  if (!item) return null;
  const choices = item.choices || shared;
  const right = [].concat(item.answer);
  const picked = answers[i];
  const done = Object.keys(answers).length;
  const score = Object.entries(answers).filter(([j, a]) => [].concat(items[j].answer).includes(a)).length;
  return (
    <>
      <div className="nlab-quiz-top">
        <span>פריט {i + 1} מתוך {items.length}</span>
        <span>נכון: {score} / {done}</span>
      </div>
      {item.img && (
        <figure className="nlab-quiz-img">
          <img src={assetUrl(item.img)} alt={item.alt || "תמונה לזיהוי"} loading="lazy" />
        </figure>
      )}
      {item.q && <p className="nlab-quiz-q"><Rich text={item.q} /></p>}
      <div className="glab-seg-options nlab-quiz-choices" role="group" aria-label="תשובות">
        {choices.map((c, j) => {
          const state = picked == null ? "" : right.includes(j) ? " is-right" : j === picked ? " is-wrong" : "";
          return (
            <button key={j} type="button" className={state.trim()} disabled={picked != null}
              onClick={() => setAnswers(a => ({ ...a, [i]: j }))}>
              <Rich text={c} />
            </button>
          );
        })}
      </div>
      {picked != null && (
        <Note tone={right.includes(picked) ? "good" : "warn"}>
          <Rich text={`${right.includes(picked) ? "נכון. " : `התשובה: ${right.map(r => choices[r]).join(" / ")}. `}${item.why || ""}`} />
        </Note>
      )}
      <div className="glab-actions">
        <button type="button" disabled={i === 0} onClick={() => setI(i - 1)}>הקודם</button>
        <button type="button" disabled={i === items.length - 1} onClick={() => setI(i + 1)}>הבא</button>
        <button type="button" disabled={!done} onClick={() => { setAnswers({}); setI(0); }}>מההתחלה</button>
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- entry */

export const NEURO_WIDGETS = {
  lesion: Lesion, hematoma: Hematoma, csf: Csf, neuraltube: NeuralTube, vesicles: Vesicles, msp: Msp, quiz: Quiz,
  ...CORTEX_WIDGETS, ...AMP_WIDGETS, ...BASICS_WIDGETS, ...BRIDGE_WIDGETS, ...IMMUNE_WIDGETS,
  ...VASCULAR_WIDGETS
};

export default function NeuroLab({ block }) {
  const Widget = NEURO_WIDGETS[block?.widget];
  if (!Widget) return null;
  const { type, widget, title, lead, ...props } = block;
  return (
    <section className="glab nlab" dir="rtl" aria-label={title || "מודל אינטראקטיבי"}>
      <header className="glab-head">
        <span className="glab-kicker">{widget === "quiz" ? "תרגלי" : "נסי בעצמך"}</span>
        {title && <h4>{title}</h4>}
        {lead && <p><Rich text={lead} /></p>}
      </header>
      <Widget {...props} />
    </section>
  );
}
