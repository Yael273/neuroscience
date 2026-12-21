import React, { useState } from "react";
import { Rich, Seg, Note, Stats, C } from "./labKit";

/*
 * Interactive models for functional-neuroanatomy lesson 6 (cortex and white matter).
 * Registered in NeuroLab.jsx; a section opts in with
 *   visual: { type: "lab", widget: "layers" | "fibers" | "cortextypes" | "cortexmap" | "aphasia", title, lead }
 */

/* ---------------------------------------------------------------- layers: the six cortical layers */

const LAYERS = [
  {
    id: "I", name: "I. Molecular", he: "מולקולרית",
    color: "#f6c9c0",
    what: "כמעט ללא גופי תאים: בעיקר אקסונים ודנדריטים שמגיעים מהשכבות שמתחת.",
    role: "אזור המפגש של הדנדריטים האפיקליים עם סיבים שמגיעים מרחוק.",
    band: "supra"
  },
  {
    id: "II", name: "II. External granular", he: "גרנולרית חיצונית",
    color: "#d6e8b8",
    what: "תאים קטנים, רבים מהם אינטרנוירונים.",
    role: "מעגלים מקומיים ששולחים לעמודות ולשכבות הסמוכות.",
    band: "supra"
  },
  {
    id: "III", name: "III. External pyramidal", he: "פירמידלית חיצונית",
    color: "#c3d2f0",
    what: "נוירונים פירמידליים בינוניים וגדולים.",
    role: "**המקור העיקרי לסיבים קורטיקו־קורטיקליים ארוכים** — association ו־commissural.",
    band: "supra"
  },
  {
    id: "IV", name: "IV. Internal granular", he: "גרנולרית פנימית",
    color: "#f3e3a8",
    what: "תאים גרנולריים קטנים, צפופים מאוד.",
    role: "**שכבת הקלט מהתלמוס.** מכאן המידע עולה לשכבות שמעליה ולעמודות הסמוכות.",
    band: "gran"
  },
  {
    id: "V", name: "V. Internal pyramidal", he: "פירמידלית פנימית",
    color: "#cfc2e8",
    what: "הנוירונים הפירמידליים הגדולים ביותר. ב־M1 אלו תאי Betz.",
    role: "**הפלט הארוך:** corticospinal, corticostriate וסיבים לגזע המוח.",
    band: "infra"
  },
  {
    id: "VI", name: "VI. Polymorphic", he: "פולימורפית",
    color: "#f0cda0",
    what: "תאים בצורות מגוונות, רבים מהם fusiform.",
    role: "**סיבים corticothalamic** חזרה לתלמוס, ומעגלים מקומיים. מקבלת קלט מגזע המוח.",
    band: "infra"
  }
];

const CORTEX_KINDS = {
  motor: {
    label: "מוטורי (agranular)",
    mm: 4.5,
    w: [0.09, 0.12, 0.26, 0.05, 0.31, 0.17],
    note: "בקורטקס המוטורי שכבה IV כמעט נעלמת, והשכבות הפירמידליות III ו־V תופסות כמעט את הכול. זה **הקורטקס העבה ביותר** — עד 4.5 מ\"מ — כי הוא מלא באקסונים ארוכים שיוצאים ממנו.",
    tone: "warn"
  },
  assoc: {
    label: "אסוציאטיבי (homotypical)",
    mm: 2.8,
    w: [0.1, 0.16, 0.22, 0.16, 0.2, 0.16],
    note: "בקורטקס האסוציאטיבי **כל שש השכבות נראות בבירור** ומאוזנות למדי. זהו ה־homotypical cortex, ורוב הקורטקס האנושי הוא כזה.",
    tone: null
  },
  sensory: {
    label: "סנסורי ראשוני (granular)",
    mm: 1.5,
    w: [0.1, 0.17, 0.14, 0.33, 0.13, 0.13],
    note: "באזורים הסנסוריים הראשוניים שכבה IV **מתרחבת מאוד** — זה הקורטקס שמקבל קלט ישיר מהתלמוס. השכבות הפירמידליות דקות, והקורטקס כולו דק: כ־1.5 מ\"מ.",
    tone: "good"
  }
};

function Layers() {
  const [kind, setKind] = useState("assoc");
  const [pick, setPick] = useState("IV");
  const k = CORTEX_KINDS[kind];
  const cur = LAYERS.find(l => l.id === pick);
  const H = 330;
  let y = 0;
  const rows = LAYERS.map((l, i) => {
    const h = k.w[i] * H;
    const row = { ...l, y, h };
    y += h;
    return row;
  });
  const bandOf = (b) => (b === "supra" ? "supragranular" : b === "gran" ? "inner granular" : "infragranular");

  return (
    <>
      <Seg label="סוג הקורטקס" value={kind} onChange={setKind}
        options={Object.entries(CORTEX_KINDS).map(([value, x]) => ({ value, label: x.label }))} />
      <div className="ncx-col">
        <svg viewBox="0 0 250 360" role="img" aria-label={`עמודת קורטקס ${k.label}: שש שכבות, עובי ${k.mm} מילימטר`}>
          <text x="125" y="12" textAnchor="middle" fontSize="11" fill={C.gray}>pia (פני השטח)</text>
          {rows.map(r => (
            <g key={r.id} onClick={() => setPick(r.id)} style={{ cursor: "pointer" }}>
              <rect x="40" y={r.y + 18} width="170" height={Math.max(r.h - 1.5, 2)} fill={r.color}
                stroke={r.id === pick ? C.ink : "#ffffff"} strokeWidth={r.id === pick ? 2.5 : 1} />
              <text x="125" y={r.y + 18 + r.h / 2 + 4} textAnchor="middle" fontSize={r.h > 22 ? 13 : 10}
                fontWeight={r.id === pick ? 700 : 500} fill={C.ink}>{r.id}</text>
            </g>
          ))}
          <text x="125" y="356" textAnchor="middle" fontSize="11" fill={C.gray}>white matter (חומר לבן)</text>
        </svg>
        <div className="ncx-card">
          <h5 dir="ltr">{cur.name}</h5>
          <p className="ncx-sub">{cur.he} · <span dir="ltr">{bandOf(cur.band)}</span></p>
          <p>{cur.what}</p>
          <p><Rich text={cur.role} /></p>
        </div>
      </div>
      <Stats items={[
        ["עובי הקורטקס", `${k.mm} מ"מ`],
        ["חלק השכבה הנבחרת", `${Math.round(k.w[LAYERS.findIndex(l => l.id === pick)] * 100)}%`],
        ["שכבה IV", `${Math.round(k.w[3] * 100)}%`, kind === "sensory" ? "good" : kind === "motor" ? "warn" : null]
      ]} />
      <Note tone={k.tone}><Rich text={k.note} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- fibers: three ways to connect */

const FIBERS = {
  comm: {
    label: "Commissural",
    he: "בין שתי ההמיספרות",
    color: C.orange,
    bundles: ["corpus callosum", "anterior commissure", "posterior commissure", "hippocampal commissure"],
    from: "בעיקר שכבות III-I",
    note: "סיבים **קומיסורליים** חוצים את קו האמצע ומקשרים אזור בהמיספרה אחת לאזור המקביל בשנייה. ה־corpus callosum הוא הגדול שבהם, ולקצוות שלו שמות משלהם: genu, rostrum, splenium, ומהם יוצאים ה־forceps minor וה־forceps major.",
    paths: [
      "M118 96 C100 70 70 72 56 96 C44 118 62 136 82 128",
      "M132 96 C150 70 180 72 194 96 C206 118 188 136 168 128",
      "M118 104 C104 124 108 142 126 146 C144 142 148 124 132 104"
    ]
  },
  assoc: {
    label: "Association",
    he: "בתוך אותה המיספרה",
    color: C.blue,
    bundles: ["superior longitudinal (arcuate) fasciculus", "superior & inferior occipitofrontal fasciculi", "cingulum", "uncinate fasciculus", "short arcuate fibers"],
    from: "בעיקר שכבות III-I",
    note: "סיבים **אסוציאטיביים** נשארים באותה המיספרה ומחברים אונה לאונה. יש קצרים (short arcuate fibers, שמדלגים מעל חריץ אחד) וארוכים. ה־arcuate fasciculus מחבר את Wernicke ל־Broca — פגיעה בו גורמת ל־conduction aphasia.",
    paths: [
      "M72 112 C92 72 158 70 182 104",
      "M70 126 C100 142 150 146 186 122",
      "M80 100 C84 86 96 80 108 84",
      "M140 82 C152 78 164 82 170 92"
    ]
  },
  proj: {
    label: "Projection",
    he: "אל מחוץ לקורטקס וממנו",
    color: C.aqua,
    bundles: ["corona radiata", "internal capsule (capsula interna)", "corticospinal / corticobulbar", "corticothalamic"],
    from: "שכבות VI-V",
    note: "סיבים **פרויקציוניים** עוזבים את הקורטקס אל מבנים תת־קורטיקליים (ולהפך). הם מתכנסים מכל הקורטקס ל־**corona radiata** ומשם לצוואר הבקבוק הצר — ה־**internal capsule**. לכן נזק קטן שם פוגע בהרבה מאוד תפקודים בבת אחת.",
    paths: [
      "M66 94 C86 112 110 124 124 150",
      "M96 80 C106 104 116 126 124 150",
      "M128 78 C128 104 126 128 126 150",
      "M162 84 C150 108 136 128 128 150",
      "M190 100 C170 116 140 128 128 150",
      "M126 152 L126 196"
    ]
  }
};

function Fibers() {
  const [kind, setKind] = useState("comm");
  const f = FIBERS[kind];
  return (
    <>
      <Seg label="סוג הסיבים" value={kind} onChange={setKind}
        options={Object.entries(FIBERS).map(([value, x]) => ({ value, label: x.label }))} />
      <div className="ncx-two">
        <svg viewBox="0 0 250 215" role="img" aria-label={`מוח סכמטי מלמעלה עם סיבי ${f.label}`}>
          <ellipse cx="125" cy="112" rx="104" ry="78" fill="#f2f6f4" stroke="#cfdcd6" strokeWidth="1.5" />
          <path d="M125 34 L125 190" stroke="#cfdcd6" strokeWidth="1.5" strokeDasharray="4 4" />
          <text x="125" y="28" textAnchor="middle" fontSize="10" fill={C.gray}>קדמי</text>
          <text x="125" y="208" textAnchor="middle" fontSize="10" fill={C.gray}>אחורי</text>
          {kind === "proj" && <ellipse cx="126" cy="150" rx="22" ry="13" fill="#e4efe9" stroke="#bcd0c7" />}
          {f.paths.map((d, i) => (
            <path key={i} d={d} fill="none" stroke={f.color} strokeWidth="3" strokeLinecap="round" opacity="0.92" />
          ))}
          {kind === "proj" && <text x="126" y="153" textAnchor="middle" fontSize="9" fill={C.ink}>תת־קורטיקלי</text>}
        </svg>
        <div className="ncx-card">
          <h5 dir="ltr">{f.label} fibers</h5>
          <p className="ncx-sub">{f.he}</p>
          <p>יוצאים מ־<b>{f.from}</b> של הקורטקס.</p>
          <ul className="ncx-list" dir="ltr">
            {f.bundles.map(b => <li key={b}>{b}</li>)}
          </ul>
        </div>
      </div>
      <Note><Rich text={f.note} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- cortextypes: the evolutionary ladder */

const TYPES = [
  {
    id: "archi", name: "Archicortex", layers: 3, color: "#e8a9a0", group: "allo",
    where: "hippocampus",
    note: "**המוקדם ביותר** באבולוציה, ובעל מספר השכבות הקטן ביותר: עד 3."
  },
  {
    id: "paleo", name: "Paleocortex", layers: 5, color: "#e8c89a", group: "allo",
    where: "uncus, olfactory cortex",
    note: "מוקדם, עד 5 שכבות. קשור ל**ריח** — החוש הוותיק ביותר."
  },
  {
    id: "meso", name: "Mesocortex", layers: 5, color: "#d8d79a", group: "allo",
    where: "cingulate cortex, parahippocampal gyrus, insular cortex, orbitofrontal cortex",
    note: "אזור המעבר — ה־**paralimbic region**. יושב בין האלוקורטקס לניאוקורטקס גם במבנה וגם במיקום."
  },
  {
    id: "neo", name: "Neocortex", layers: 6, color: "#a9c6e8", group: "iso",
    where: "רוב הקורטקס בבני אדם",
    note: "**המאוחר ביותר**, ובעל 6 שכבות בשלב ההתפתחות. זהו ה־homogenetic cortex, או isocortex — ועליו נסוב רוב השיעור."
  }
];

function CortexTypes() {
  const [pick, setPick] = useState("neo");
  const cur = TYPES.find(t => t.id === pick);
  return (
    <>
      <div className="ncx-ladder" role="group" aria-label="סוגי קורטקס לפי סדר אבולוציוני">
        {TYPES.map(t => (
          <button key={t.id} type="button" aria-pressed={t.id === pick} className={t.id === pick ? "is-on" : ""}
            onClick={() => setPick(t.id)}>
            <span className="ncx-stack" aria-hidden="true">
              {Array.from({ length: 6 }, (_, i) => (
                <i key={i} style={{ background: i < t.layers ? t.color : "transparent", borderStyle: i < t.layers ? "solid" : "dashed" }} />
              ))}
            </span>
            <span dir="ltr">{t.name}</span>
            <small>{t.layers} שכבות</small>
          </button>
        ))}
      </div>
      <div className="ncx-card">
        <h5 dir="ltr">{cur.name}</h5>
        <p className="ncx-sub">
          {cur.group === "allo"
            ? <span dir="ltr">heterogenetic / allocortex</span>
            : <span dir="ltr">homogenetic / isocortex</span>}
        </p>
        <p>היכן: <b dir={cur.where.match(/[א-ת]/) ? "rtl" : "ltr"}>{cur.where}</b></p>
        <p><Rich text={cur.note} /></p>
      </div>
      <Stats items={[
        ["מספר שכבות", cur.layers],
        ["קבוצה", cur.group === "allo" ? "allocortex" : "isocortex", cur.group === "iso" ? "good" : null]
      ]} />
      <Note><Rich text="שלושת הראשונים מקובצים יחד כ־**allocortex** (heterogenetic) — קורטקס שלא עבר את מלוא ששת השכבות. הניאוקורטקס לבדו הוא ה־**isocortex** (homogenetic)." /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- cortexmap: functional areas on a lateral view */

const AREAS = [
  {
    id: "m1", name: "Primary motor cortex (M1)", he: "קורטקס מוטורי ראשוני",
    ba: "BA 4", gyrus: "precentral gyrus", color: C.red,
    x: 118, y: 58, w: 26, h: 58,
    fn: "ביצוע התנועה והוצאתה לפועל. מכיל את תאי Betz, הנוירונים הפירמידליים הגדולים ביותר, ובו הומונקולוס מוטורי.",
    lesion: "חולשה או שיתוק בצד הנגדי."
  },
  {
    id: "pm", name: "Premotor & supplementary motor (SMA)", he: "אזורים מוטוריים משניים",
    ba: "BA 6", gyrus: "frontal lobe, לפני M1", color: "#f08a7a",
    x: 84, y: 54, w: 32, h: 62,
    fn: "תכנון תנועה, למידה של תנועות מורכבות ורצפים שנלמדו. ב־SMA יש מפה סומטוטופית משלה.",
    lesion: "קושי ברצפי תנועה מורכבים, ולא שיתוק."
  },
  {
    id: "s1", name: "Primary somatosensory cortex (S1)", he: "קורטקס סומטוסנסורי ראשוני",
    ba: "BA 3, 1, 2", gyrus: "postcentral gyrus", color: C.blue,
    x: 146, y: 58, w: 26, h: 58,
    fn: "שלוש רצועות מקבילות: אזור 3 מקבל רצפטורים איטיים (מגע, כאב, טמפרטורה), אזור 1 רצפטורים מהירים, אזור 2 תחושה מהמפרקים. בו ההומונקולוס התחושתי.",
    lesion: "אובדן תחושה בצד הנגדי."
  },
  {
    id: "spl", name: "Somatosensory association cortex", he: "קורטקס אסוציאטיבי תחושתי",
    ba: "BA 5, 7", gyrus: "superior parietal lobule", color: "#7fb0ea",
    x: 174, y: 48, w: 36, h: 40,
    fn: "אינטגרציה תחושתית — למשל זיהוי עצם תלת־ממדי במגע בלבד.",
    lesion: "**Astereognosis** (tactile agnosia): אי־יכולת לזהות עצם במגע, אף שהתחושה עצמה תקינה."
  },
  {
    id: "v1", name: "Primary visual cortex (V1)", he: "קורטקס ראייתי ראשוני",
    ba: "BA 17", gyrus: "calcarine sulcus", color: C.aqua,
    x: 232, y: 96, w: 26, h: 34,
    fn: "מקבל קלט מה־LGN בתלמוס. מיפוי רטינוטופי קונטרלטרלי, עם ייצוג נרחב למרכז שדה הראייה.",
    lesion: "עיוורון קורטיקלי — החלק שנפגע בשדה הראייה תלוי במיקום הנזק."
  },
  {
    id: "v2", name: "Visual association areas", he: "אזורי אסוציאציה ראייתיים",
    ba: "BA 18, 19", gyrus: "occipito-temporal", color: "#5fd3b8",
    x: 206, y: 100, w: 28, h: 48,
    fn: "גירויים מורכבים: עצמים, פרצופים, מילים, בתים.",
    lesion: "**Visual agnosia** — אי־זיהוי עצמים; **prosopagnosia** — אי־זיהוי פרצופים."
  },
  {
    id: "a1", name: "Primary auditory cortex (A1)", he: "קורטקס שמיעתי ראשוני",
    ba: "BA 41", gyrus: "Heschl's convolutions", color: C.yellow,
    x: 150, y: 128, w: 26, h: 24,
    fn: "מקבל מה־medial geniculate body בתלמוס. ייצוג טונוטופי של תדרים, ולכל אוזן ייצוג בשתי ההמיספרות.",
    lesion: "נזק חד־צדדי כמעט אינו גורם לחירשות, בגלל הייצוג הדו־צדדי."
  },
  {
    id: "wer", name: "Wernicke's area", he: "אזור ורניקה",
    ba: "BA 22", gyrus: "posterior superior temporal gyrus", color: "#e8b43a",
    x: 176, y: 126, w: 32, h: 28,
    fn: "הבנת שפה. בהמיספרה הדומיננטית — שמאל אצל 95% מהימניים.",
    lesion: "**אפאזיית Wernicke** (fluent): הדיבור שוטף אך חסר משמעות, וההבנה פגועה."
  },
  {
    id: "bro", name: "Broca's area", he: "אזור ברוקה",
    ba: "BA 44, 45", gyrus: "inferior frontal gyrus", color: C.orange,
    x: 62, y: 110, w: 30, h: 28,
    fn: "הפקת שפה.",
    lesion: "**אפאזיית Broca** (non-fluent): ההבנה יחסית שמורה, אך הדיבור קטוע וחסר מבנה דקדוקי."
  },
  {
    id: "dlpfc", name: "Dorsolateral prefrontal cortex", he: "קורטקס פרה־פרונטלי דורסולטרלי",
    ba: "BA 9, 46", gyrus: "prefrontal", color: "#9b8bd6",
    x: 36, y: 58, w: 44, h: 44,
    fn: "**תפקודים ניהוליים** וזיכרון עבודה. מקבל קלט מקורטקס אסוציאטיבי תחושתי, ראייתי ושמיעתי.",
    lesion: "קושי בתכנון, בהחזקת מידע בראש ובמעבר בין משימות."
  },
  {
    id: "ofc", name: "Orbital & medial prefrontal cortex", he: "קורטקס פרה־פרונטלי אורביטלי",
    ba: "BA 10, 11", gyrus: "orbitofrontal", color: "#bdb0e8",
    x: 36, y: 106, w: 26, h: 32,
    fn: "מקבל קלט ממבנים לימביים. מעורב בוויסות התנהגות חברתית ובשליטה בדחפים.",
    lesion: "אימפולסיביות ודיסאינהיביציה — המקרה של Phineas Gage (1848)."
  },
  {
    id: "pto", name: "Parietal-temporal-occipital association", he: "אסוציאציה מולטי־מודלית",
    ba: "BA 39, 40", gyrus: "angular & supramarginal gyri", color: "#8fd0a8",
    x: 192, y: 84, w: 34, h: 34,
    fn: "אינטגרציה בין מספר modalities, והתמצאות מרחבית.",
    lesion: "**Neglect** — הזנחת צד, בדרך כלל אחרי פגיעה פריאטלית **ימנית**."
  }
];

function CortexMap() {
  const [pick, setPick] = useState("m1");
  const a = AREAS.find(x => x.id === pick);
  return (
    <>
      <div className="ncx-two">
        <svg viewBox="0 0 290 200" role="img" aria-label="מבט לטרלי על ההמיספרה השמאלית עם אזורים תפקודיים">
          <path d="M28 104 C28 52 74 24 134 24 C204 24 262 56 266 104 C270 148 230 176 176 176 L92 176 C52 176 28 146 28 104 Z"
            fill="#f6f8f7" stroke="#cfdcd6" strokeWidth="1.5" />
          {AREAS.map(x => (
            <g key={x.id} onClick={() => setPick(x.id)} style={{ cursor: "pointer" }}>
              <rect x={x.x} y={x.y} width={x.w} height={x.h} rx="6" fill={x.color}
                opacity={x.id === pick ? 0.95 : 0.4}
                stroke={x.id === pick ? C.ink : "#ffffff"} strokeWidth={x.id === pick ? 2 : 1} />
            </g>
          ))}
          <path d="M134 26 L146 118" stroke="#9fb2aa" strokeWidth="2" fill="none" />
          <path d="M60 134 C100 150 150 150 186 134" stroke="#9fb2aa" strokeWidth="2" fill="none" />
          <text x="46" y="192" fontSize="10" fill={C.gray}>קדמי</text>
          <text x="244" y="192" fontSize="10" fill={C.gray}>אחורי</text>
        </svg>
        <div className="ncx-card">
          <h5 dir="ltr">{a.name}</h5>
          <p className="ncx-sub">{a.he} · <span dir="ltr">{a.ba}</span></p>
          <p>מיקום: <b dir={a.gyrus.match(/[א-ת]/) ? "rtl" : "ltr"}>{a.gyrus}</b></p>
          <p><Rich text={a.fn} /></p>
          <p className="ncx-lesion">בפגיעה: <Rich text={a.lesion} /></p>
        </div>
      </div>
      <Note><Rich text="שימי לב שלאותו אזור יש כמה שמות, לפי שיטת הסיווג: הקורטקס הראייתי הראשוני הוא **striate cortex** לפי הציטוארכיטקטורה, **BA 17** לפי Brodmann, **V1** לפי התפקוד ו־**calcarine sulcus** לפי המיקום. ההגדרות לא תמיד חופפות — למשל V2 אינו חופף ל־BA 18." /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- aphasia: lesion in, syndrome out */

const APH = [
  {
    id: "broca", name: "Broca's aphasia", he: "אפאזיית ברוקה",
    site: "inferior frontal gyrus (BA 44, 45)",
    fluency: "down", repetition: "down", comprehension: "up",
    note: "**non-fluent**: ההפקה פגועה. הדיבור קטוע, בעיקר שמות עצם ומעט פעלים, אך בדרך כלל מובן. ההבנה שמורה יחסית."
  },
  {
    id: "wernicke", name: "Wernicke's aphasia", he: "אפאזיית ורניקה",
    site: "posterior superior temporal gyrus (BA 22)",
    fluency: "up", repetition: "down", comprehension: "down",
    note: "**fluent**: הדיבור שוטף ובעל מבנה תקין, אבל **ההבנה פגועה** והתוכן מתרוקן. מופיעים paraphasia, neologisms ולעיתים jargon aphasia."
  },
  {
    id: "conduction", name: "Conduction aphasia", he: "אפאזיית הולכה",
    site: "arcuate fasciculus",
    fluency: "up", repetition: "down", comprehension: "up",
    note: "הנזק הוא ל**חיבור** בין ורניקה לברוקה. הדיבור שוטף וההבנה סבירה, אבל **החזרה על מילים נפגעת במיוחד** — הסימן המבחין."
  },
  {
    id: "tcm", name: "Transcortical motor aphasia", he: "טרנסקורטיקלית מוטורית",
    site: "מול Broca, בלי לפגוע בו",
    fluency: "down", repetition: "up", comprehension: "up",
    note: "דומה לברוקה, אבל **החזרה נשמרת** — כי המעגל ורניקה–ארקואט–ברוקה עצמו שלם. הנזק מסביבו."
  },
  {
    id: "tcs", name: "Transcortical sensory aphasia", he: "טרנסקורטיקלית סנסורית",
    site: "מאחורי Wernicke, בלי לפגוע בו",
    fluency: "up", repetition: "up", comprehension: "down",
    note: "דומה לורניקה, אבל שוב **החזרה נשמרת**. אפשר לחזור על משפט בלי להבין אותו."
  },
  {
    id: "global", name: "Global aphasia", he: "אפאזיה גלובלית",
    site: "נזק נרחב הכולל גם Broca וגם Wernicke",
    fluency: "down", repetition: "down", comprehension: "down",
    note: "**הכול פגוע.** בדרך כלל אחרי חסימה נרחבת של ה־middle cerebral artery השמאלי."
  }
];

const MARK = { down: { t: "פגוע", c: C.red }, mid: { t: "חלקי", c: C.yellow }, up: { t: "תקין", c: C.aqua } };

function Aphasia() {
  const [pick, setPick] = useState("broca");
  const a = APH.find(x => x.id === pick);
  const rows = [["שטף (fluency)", a.fluency], ["חזרה (repetition)", a.repetition], ["הבנה (comprehension)", a.comprehension]];
  return (
    <>
      <Seg label="סוג האפאזיה" value={pick} onChange={setPick}
        options={APH.map(x => ({ value: x.id, label: x.he }))} />
      <div className="ncx-aph">
        {rows.map(([label, v]) => (
          <div key={label} className="ncx-aph-row">
            <span>{label}</span>
            <span className="ncx-aph-bar" aria-hidden="true">
              <i style={{ background: MARK[v].c, width: v === "down" ? "22%" : v === "mid" ? "58%" : "95%" }} />
            </span>
            <b style={{ color: MARK[v].c }}>{MARK[v].t}</b>
          </div>
        ))}
      </div>
      <div className="ncx-card">
        <h5 dir="ltr">{a.name}</h5>
        <p className="ncx-sub">מיקום הנזק האופייני: <b dir={a.site.match(/[א-ת]/) ? "rtl" : "ltr"}>{a.site}</b></p>
        <p><Rich text={a.note} /></p>
      </div>
      <Note tone={a.repetition === "mid" && a.id.startsWith("tc") ? "good" : null}>
        <Rich text="השאלה שמפרידה הכי מהר בין הסוגים היא **החזרה**: אם היא נשמרת, מדובר באחת הטרנסקורטיקליות. אם היא הדבר הפגוע ביותר בזמן שהשטף וההבנה סבירים — זו conduction aphasia." />
      </Note>
    </>
  );
}

export const CORTEX_WIDGETS = { layers: Layers, fibers: Fibers, cortextypes: CortexTypes, cortexmap: CortexMap, aphasia: Aphasia };
