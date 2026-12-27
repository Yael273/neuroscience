import React, { useState } from "react";
import { Rich, Seg, Note, Slider, Check, Stats, C } from "./labKit";

/*
 * Interactive models for the neuro-endocrine-immune lecture.
 * Registered in NeuroLab.jsx; a section opts in with
 *   visual: { type: "lab", widget: "hpa" | "fever" | "thelper" | "timeline" | "vagus", title, lead }
 */

const GRID = "#cfdcd6";
const FILL = "#f4f8f6";
const DIM = "#c3d2cb";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pct = (v) => `${Math.round(v)}%`;

/* a labelled box in a flow diagram */
function Box({ x, y, w, h, title, sub, on, colour }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="9"
        fill={on ? "#fff" : FILL} stroke={on ? colour : GRID} strokeWidth={on ? 2 : 1} />
      <text x={x + w / 2} y={y + (sub ? h / 2 - 2 : h / 2 + 4)} textAnchor="middle"
        fontSize="11" fontWeight="700" fill={C.ink}>{title}</text>
      {sub && (
        <text x={x + w / 2} y={y + h / 2 + 13} textAnchor="middle" fontSize="9.5" fill={C.gray}>{sub}</text>
      )}
    </g>
  );
}

/* an arrow whose thickness shows how strong the signal is */
function Flow({ d, strength, colour, dash }) {
  const w = 1 + 4 * clamp(strength, 0, 1);
  return (
    <path d={d} fill="none" stroke={strength > 0.04 ? colour : DIM} strokeWidth={w}
      strokeDasharray={dash ? "5 4" : ""} markerEnd="url(#nim-arrow)" opacity={strength > 0.04 ? 1 : 0.55} />
  );
}

const Defs = () => (
  <defs>
    <marker id="nim-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
      <path d="M0 1 L9 5 L0 9 z" fill="#5b7066" />
    </marker>
  </defs>
);

/* ===================================================== hpa: the stress axis and its brake */

function Hpa() {
  const [stress, setStress] = useState(55);
  const [feedback, setFeedback] = useState(true);
  const [drug, setDrug] = useState(false);
  const [chronic, setChronic] = useState(false);

  const s = stress / 100;
  /* the brake: cortisol shuts the hypothalamus and the pituitary down again */
  const brakeOn = feedback && !chronic;
  const crf = clamp(s * (brakeOn ? 0.72 : 1), 0, 1);
  const acth = clamp(crf * (brakeOn ? 0.8 : 1) + (drug ? -0.5 : 0), 0, 1);
  const cort = clamp(acth * 0.95 + (drug ? 0.85 : 0), 0, 1.3);
  /* steroids suppress cellular immunity; a short burst is different from a long one */
  const immune = clamp(1 - 0.75 * cort * (chronic ? 1.25 : 1), 0, 1);

  return (
    <div>
      <Slider label="עוצמת הסטרס" value={stress} min={0} max={100} step={5}
        onChange={setStress} show={pct(stress)} />
      <Check label="משוב שלילי פעיל (הקורטיזול בולם את הציר)" checked={feedback} onChange={setFeedback} />
      <Check label="סטרס כרוני — המשוב נשחק" checked={chronic} onChange={setChronic} />
      <Check label="נותנים סטרואידים מבחוץ (טיפול)" checked={drug} onChange={setDrug} />

      <svg className="nbas-svg" viewBox="0 0 340 300" role="img"
        aria-label="ציר ההיפותלמוס-היפופיזה-אדרנל: סטרס, CRF, ACTH, קורטיזול והשפעה על מערכת החיסון">
        <Defs />
        <Box x={118} y={10} w={104} h={30} title="סטרס" on={s > 0.04} colour={C.orange} />
        <Flow d="M170 40 L170 60" strength={s} colour={C.orange} />

        <Box x={96} y={62} w={148} h={38} title="היפותלמוס" sub="גרעין PVN" on={crf > 0.04} colour={C.red} />
        <Flow d="M170 100 L170 126" strength={crf} colour={C.red} />
        <text x={212} y={117} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={C.red}>CRF</text>

        <Box x={96} y={128} w={148} h={38} title="היפופיזה" sub="תאי corticotroph" on={acth > 0.04} colour={C.blue} />
        <Flow d="M170 166 L170 192" strength={acth} colour={C.blue} />
        <text x={212} y={183} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={C.blue}>ACTH</text>

        <Box x={96} y={194} w={148} h={38} title="קליפת האדרנל" sub="מעל הכליה" on={cort > 0.04} colour={C.yellow} />
        <Flow d="M170 232 L170 256" strength={clamp(cort, 0, 1)} colour={C.yellow} />
        <text x={226} y={248} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#b07c00">קורטיזול</text>

        <Box x={96} y={258} w={148} h={34} title="מערכת החיסון" on colour={immune < 0.6 ? C.red : C.aqua} />

        {/* the negative-feedback loop, drawn on the left */}
        {brakeOn && cort > 0.05 && (
          <>
            <path d="M96 275 C 44 275, 44 150, 60 90 C 66 72, 80 70, 94 74"
              fill="none" stroke={C.gray} strokeWidth="1.6" strokeDasharray="4 4" markerEnd="url(#nim-arrow)" />
            <text x={44} y={176} textAnchor="middle" fontSize="10" fontWeight="700" fill={C.gray}>משוב</text>
            <text x={44} y={189} textAnchor="middle" fontSize="10" fontWeight="700" fill={C.gray}>שלילי −</text>
          </>
        )}

        {/* the immune bar */}
        <rect x={262} y={258} width={16} height={34} rx="4" fill="#eef3f0" stroke={GRID} />
        <rect x={262} y={258 + 34 * (1 - immune)} width={16} height={34 * immune} rx="4"
          fill={immune < 0.5 ? C.red : C.aqua} />
        <text x={300} y={279} textAnchor="middle" fontSize="9.5" fill={C.gray}>חיסון תאי</text>
      </svg>

      <Stats items={[
        ["CRF", pct(crf * 100)],
        ["ACTH", pct(acth * 100)],
        ["קורטיזול", pct(cort * 100), cort > 0.85 ? "warn" : undefined],
        ["חיסון תאי", pct(immune * 100), immune < 0.5 ? "warn" : "good"],
      ]} />

      {drug && (
        <Note tone="warn">
          <Rich text="סטרואידים מבחוץ מעלים את הקורטיזול **ובולמים את הציר מלמעלה**: ה-ACTH יורד. זו בדיוק הסיבה שלא נותנים אותם לאורך זמן — החיסון התאי נופל." />
        </Note>
      )}
      {chronic && !drug && (
        <Note tone="warn">
          <Rich text="בסטרס כרוני המשוח השלילי נשחק, הקורטיזול נשאר גבוה לאורך זמן — והחיסון התאי מדוכא כל הזמן." />
        </Note>
      )}
      {!drug && !chronic && stress > 0 && (
        <Note tone="good">
          <Rich text="בסטרס חד-פעמי הקורטיזול עולה, בולם את עצמו דרך המשוב השלילי, והמערכת חוזרת לאיזון." />
        </Note>
      )}
    </div>
  );
}

/* ===================================================== fever: how a cytokine reaches the hypothalamus */

function Fever() {
  const [route, setRoute] = useState("windows");
  const [level, setLevel] = useState(60);
  const [block, setBlock] = useState(false);

  const c = level / 100;
  const eff = { windows: 1, carrier: 0.75, nerve: 0.85 }[route];
  const pge = clamp(c * eff * (block ? 0.12 : 1), 0, 1);
  const temp = 36.8 + 2.6 * pge;
  const routeName = { windows: "חלונות במחסום הדם-מוח", carrier: "הובלה פעילה בנשאים", nerve: "גירוי עצבים תחושתיים היקפיים" }[route];

  return (
    <div>
      <Seg label="באיזו דרך הציטוקין מגיע למוח"
        options={[
          { value: "windows", label: "חלונות ב-BBB" },
          { value: "carrier", label: "נשאים" },
          { value: "nerve", label: "עצב היקפי" },
        ]}
        value={route} onChange={setRoute} />
      <Slider label="רמת הציטוקינים בדם (IL-1, IL-6, TNF)" value={level} min={0} max={100} step={5}
        onChange={setLevel} show={pct(level)} />
      <Check label="חוסמים ייצור פרוסטגלנדינים (אספירין)" checked={block} onChange={setBlock} />

      <svg className="nbas-svg" viewBox="0 0 340 250" role="img"
        aria-label={`ציטוקינים בדם מגיעים להיפותלמוס דרך ${routeName}, מעלים PGE2 ואיתו את חום הגוף`}>
        <Defs />
        <Box x={16} y={100} w={92} h={44} title="זיהום" sub="ציטוקינים בדם" on={c > 0.04} colour={C.orange} />

        {/* the three routes */}
        {[
          { id: "windows", y: 46, label: "חלונות ב-BBB" },
          { id: "carrier", y: 122, label: "נשאים" },
          { id: "nerve", y: 198, label: "עצב היקפי" },
        ].map(r => (
          <g key={r.id}>
            <rect x={122} y={r.y - 15} width={92} height={30} rx="8"
              fill={route === r.id ? "#fff" : FILL} stroke={route === r.id ? C.blue : GRID}
              strokeWidth={route === r.id ? 2 : 1} />
            <text x={168} y={r.y + 4} textAnchor="middle" fontSize="10.5"
              fontWeight={route === r.id ? 700 : 400} fill={route === r.id ? C.ink : C.gray}>{r.label}</text>
            <path d={`M108 122 C 116 122, 114 ${r.y}, 120 ${r.y}`} fill="none"
              stroke={route === r.id && c > 0.04 ? C.orange : DIM} strokeWidth={route === r.id ? 2.4 : 1.2}
              markerEnd="url(#nim-arrow)" />
            <path d={`M214 ${r.y} C 224 ${r.y}, 222 122, 232 122`} fill="none"
              stroke={route === r.id && c > 0.04 ? C.orange : DIM} strokeWidth={route === r.id ? 2.4 : 1.2}
              markerEnd="url(#nim-arrow)" />
          </g>
        ))}

        <Box x={234} y={100} w={92} h={44} title="היפותלמוס" sub={block ? "PGE2 חסום" : "PGE2 ↑"}
          on={pge > 0.04} colour={block ? C.gray : C.red} />

        {/* the thermometer */}
        <rect x={282} y={158} width={18} height={74} rx="9" fill="#eef3f0" stroke={GRID} />
        <rect x={282} y={158 + 74 * (1 - clamp(pge, 0.05, 1))} width={18} height={74 * clamp(pge, 0.05, 1)}
          rx="9" fill={pge > 0.5 ? C.red : C.yellow} />
        <text x={236} y={196} textAnchor="middle" fontSize="11" fontWeight="700" fill={C.ink}>חום הגוף</text>
        <text x={236} y={212} textAnchor="middle" fontSize="12" fontWeight="700"
          fill={pge > 0.5 ? C.red : C.ink}>{temp.toFixed(1)}°</text>
      </svg>

      <Stats items={[
        ["PGE2 בהיפותלמוס", pct(pge * 100), block ? "good" : pge > 0.6 ? "warn" : undefined],
        ["חום הגוף", `${temp.toFixed(1)}°C`, temp > 38 ? "warn" : "good"],
        ["תיאבון", pge > 0.5 ? "יורד" : "תקין", pge > 0.5 ? "warn" : "good"],
        ["שינה ועייפות", pge > 0.4 ? "עולה" : "תקין", pge > 0.4 ? "warn" : "good"],
      ]} />

      <Note tone={block ? "good" : undefined}>
        <Rich text={block
          ? "זו הוכחת השערת הפרוסטגלנדינים: חוסמים את הסינתזה — והחום לא עולה, למרות שהציטוקינים בדם עדיין שם."
          : "הציטוקין עצמו לא מחמם. הוא מגיע להיפותלמוס, שם עולה **PGE2** — והוא זה שמזיז את נקודת הכוונון של חום הגוף."} />
      </Note>
    </div>
  );
}

/* ===================================================== thelper: who does what in the adaptive arm */

const TH = [
  {
    id: "th1", name: "Th1", colour: C.blue,
    cyto: "IFN-γ, IL-2, TNF-β",
    job: "חיסון תאי. מפעיל מאקרופאגים ותאי T ציטוטוקסיים.",
    against: "פתוגנים תוך-תאיים: וירוסים וחיידקים שחיים בתוך התא",
    note: "זו הזרוע שהורמוני הסטרס מדכאים הכי חזק.",
  },
  {
    id: "th2", name: "Th2", colour: C.aqua,
    cyto: "IL-4, IL-10, IL-13",
    job: "חיסון הומורלי. דוחף תאי B לייצר נוגדנים.",
    against: "טפילים ותולעים — וגם אלרגנים",
    note: "הזרוע שמאחורי אסטמה ואלרגיה. IL-10 הוא דווקא מרגיע דלקת.",
  },
  {
    id: "th17", name: "Th17", colour: C.orange,
    cyto: "IL-17",
    job: "גיוס נויטרופילים אל הרקמה.",
    against: "חיידקים חוץ-תאיים ופטריות",
    note: "מעורב בדלקת כרונית ובמחלות אוטואימוניות.",
  },
  {
    id: "treg", name: "T regulatory", colour: "#7c4dbe",
    cyto: "IL-10, TGF-β",
    job: "ויסות: מכבה את התגובה כשהיא כבר לא נחוצה.",
    against: "לא נלחם — שומר שהמערכת לא תתקוף אותנו",
    note: "בלעדיו התגובה לא נעצרת — וזה הבסיס למחלות אוטואימוניות.",
  },
];

function THelper() {
  const [id, setId] = useState("th1");
  const cell = TH.find(x => x.id === id);
  return (
    <div>
      <div className="ncx-ladder">
        {TH.map(x => (
          <button key={x.id} type="button" className={x.id === id ? "is-on" : ""}
            aria-pressed={x.id === id} onClick={() => setId(x.id)}>
            <svg viewBox="0 0 40 40" width="34" height="34" aria-hidden="true">
              <circle cx="20" cy="20" r="15" fill={x.id === id ? x.colour : "#eef3f0"}
                stroke={x.id === id ? x.colour : GRID} strokeWidth="1.5" opacity={x.id === id ? 0.3 : 1} />
              <circle cx="20" cy="20" r="7" fill={x.id === id ? x.colour : DIM} />
            </svg>
            <span dir="ltr">{x.name}</span>
            <small>{x.cyto.split(",")[0]}</small>
          </button>
        ))}
      </div>

      <div className="ncx-card" style={{ marginTop: 12 }}>
        <h5 dir="ltr">{cell.name}</h5>
        <p className="ncx-sub">כל תאי העזר האלה הם תאי T — החלק הנרכש והספציפי של המערכת.</p>
        <ul className="ncx-list">
          <li><b>הציטוקינים שלו:</b> <bdi dir="ltr">{cell.cyto}</bdi></li>
          <li><b>התפקיד:</b> {cell.job}</li>
          <li><b>נגד מה:</b> {cell.against}</li>
        </ul>
        <p className="ncx-lesion" style={{ marginTop: 10, paddingTop: 8 }}>
          <Rich text={cell.note} />
        </p>
      </div>
    </div>
  );
}

/* ===================================================== timeline: innate first, adaptive after */

function Timeline() {
  const [day, setDay] = useState(2);

  /* innate is immediate and short; adaptive is slow, big and remembered */
  const innate = clamp(day < 0.4 ? day / 0.4 : Math.exp(-(day - 0.4) / 4.5), 0, 1);
  const adaptive = clamp(day < 3 ? 0.04 * day : 1 - Math.exp(-(day - 3) / 2.6), 0, 1);
  const label = day < 1 ? "שעות ראשונות" : day < 4 ? "הימים הראשונים" : day < 9 ? "סוף השבוע הראשון" : "אחרי שבוע ויותר";

  const Bar = ({ name, v, colour, sub }) => (
    <div className="ncx-aph-row">
      <span>{name}</span>
      <span className="ncx-aph-bar"><i style={{ width: `${Math.max(2, v * 100)}%`, background: colour }} /></span>
      <span>{pct(v * 100)}</span>
      <span className="ncx-sub" style={{ gridColumn: "1 / -1", marginTop: -4 }}>{sub}</span>
    </div>
  );

  return (
    <div>
      <Slider label="ימים מאז שהפתוגן נכנס" value={day} min={0} max={14} step={0.5}
        onChange={setDay} show={`${day} ימים — ${label}`} />
      <div className="ncx-aph" style={{ marginTop: 10 }}>
        <Bar name="תגובה מולדת (innate)" v={innate} colour={C.orange}
          sub="מיידית, לא ספציפית, זהה בכל פעם: מאקרופאגים, מונוציטים, נויטרופילים." />
        <Bar name="תגובה נרכשת (adaptive)" v={adaptive} colour={C.blue}
          sub="איטית, ספציפית, ועם זיכרון: תאי T ותאי B." />
      </div>
      <Note tone={day >= 4 ? "good" : "warn"}>
        <Rich text={day < 1
          ? "בשעות הראשונות רק המולדת עובדת. היא מזהה דפוסים כלליים — ולכן גם פוגעת ברקמה שלנו בדרך."
          : day < 4
            ? "המולדת כבר בשיא, והנרכשת רק מתחילה: התאים הדנדריטיים נודדים לבלוטות הלימפה ומציגים את האנטיגן."
            : "עכשיו הנרכשת לוקחת פיקוד — ספציפית לפתוגן הזה, ומשאירה זיכרון לפעם הבאה."} />
      </Note>
    </div>
  );
}

/* ===================================================== vagus: the cholinergic anti-inflammatory path */

function Vagus() {
  const [vagus, setVagus] = useState(true);
  const [symp, setSymp] = useState(false);

  const base = 1;
  const tnf = clamp(base - (vagus ? 0.55 : 0) - (symp ? 0.3 : 0), 0.05, 1);
  const swell = clamp(base - (vagus ? 0.5 : 0) - (symp ? 0.2 : 0), 0.05, 1);

  return (
    <div>
      <Check label="מגרים את עצב הוואגוס (פרה-סימפתטי, אצטילכולין)" checked={vagus} onChange={setVagus} />
      <Check label="נוראדרנלין סימפתטי משוחרר לרקמה" checked={symp} onChange={setSymp} />

      <svg className="nbas-svg" viewBox="0 0 340 210" role="img"
        aria-label="המוח שולח ואגוס ואצטילכולין אל איברי הלימפה ומוריד את הציטוקינים הדלקתיים">
        <Defs />
        <Box x={14} y={78} w={86} h={44} title="המוח" sub="CNS" on colour={C.blue} />
        <Flow d="M100 90 L162 90" strength={vagus ? 1 : 0} colour={C.aqua} dash={!vagus} />
        <text x={131} y={82} textAnchor="middle" fontSize="9.5" fontWeight="700"
          fill={vagus ? C.aqua : C.gray}>ואגוס · ACh</text>
        <Flow d="M100 112 L162 112" strength={symp ? 1 : 0} colour={C.orange} dash={!symp} />
        <text x={131} y={128} textAnchor="middle" fontSize="9.5" fontWeight="700"
          fill={symp ? C.orange : C.gray}>סימפתטי · NA</text>

        <Box x={164} y={66} w={100} h={68} title="מאקרופאג" sub="ברקמה הלימפתית" on colour={C.ink} />

        {/* the cytokine output */}
        <rect x={286} y={56} width={20} height={88} rx="6" fill="#eef3f0" stroke={GRID} />
        <rect x={286} y={56 + 88 * (1 - tnf)} width={20} height={88 * tnf} rx="6"
          fill={tnf < 0.5 ? C.aqua : C.red} />
        <text x={296} y={44} textAnchor="middle" fontSize="10" fontWeight="700" fill={C.ink}>TNF, IL-6</text>
        <path d="M264 100 L282 100" fill="none" stroke={C.gray} strokeWidth="1.6" markerEnd="url(#nim-arrow)" />
        <text x={170} y={176} textAnchor="middle" fontSize="10" fill={C.gray}>תימוס · מח עצם · טחול · בלוטות לימפה</text>
      </svg>

      <Stats items={[
        ["ציטוקינים דלקתיים", pct(tnf * 100), tnf < 0.5 ? "good" : "warn"],
        ["נפיחות ברקמה", pct(swell * 100), swell < 0.6 ? "good" : "warn"],
      ]} />

      <Note tone={vagus ? "good" : "warn"}>
        <Rich text={vagus
          ? "זה הניסוי בחיות: גירוי של עצב הוואגוס **הוריד את הנפיחות** אחרי הזרקת קרגינן. אצטילכולין מרגיע את המאקרופאג."
          : "בלי הוואגוס אין בלם כולינרגי — הציטוקינים הדלקתיים נשארים גבוהים."} />
      </Note>
    </div>
  );
}

export const IMMUNE_WIDGETS = {
  hpa: Hpa,
  fever: Fever,
  thelper: THelper,
  timeline: Timeline,
  vagus: Vagus,
};

export default IMMUNE_WIDGETS;
