import React, { useState } from "react";
import { Rich, Seg, Note, Slider, Check, Stats, C } from "./labKit";

/*
 * Interactive models for the functional-neuroanatomy completion lesson.
 * Registered in NeuroLab.jsx; a section opts in with
 *   visual: { type: "lab", widget: "orient" | "planes" | "neglect" | "autonomic" | "roots" | "crossed", title, lead }
 */

const GRID = "#cfdcd6";
const FILL = "#f4f8f6";

/* ================================================================ orient: the neuraxis and the direction terms */

const TERMS = [
  { id: "rostral", he: "רוסטרלי / קדמי", en: "Rostral / Anterior", root: "rostrum — מקור של ציפור",
    brain: "לכיוון המצח והאף", cord: "לכיוון הראש", colour: "#257de0" },
  { id: "caudal", he: "קאודלי / אחורי", en: "Caudal / Posterior", root: "cauda — זנב",
    brain: "לכיוון העורף", cord: "לכיוון עצם הזנב", colour: "#f47230" },
  { id: "dorsal", he: "דורסלי", en: "Dorsal", root: "dorsum — גב",
    brain: "למעלה (superior)", cord: "לאחור (posterior)", colour: "#00b894" },
  { id: "ventral", he: "ונטרלי", en: "Ventral", root: "venter — בטן",
    brain: "למטה (inferior)", cord: "לפנים (anterior)", colour: "#f2a600" },
];

function Orient() {
  const [who, setWho] = useState("human");
  const [term, setTerm] = useState("dorsal");
  const t = TERMS.find(x => x.id === term);
  const bent = who === "human";

  /* arrow directions, in the schematic, for the brain and for the cord */
  const dirBrain = { rostral: [-1, 0], caudal: [1, 0], dorsal: [0, -1], ventral: [0, 1] }[term];
  const dirCord = bent
    ? { rostral: [0, -1], caudal: [0, 1], dorsal: [1, 0], ventral: [-1, 0] }[term]
    : { rostral: [-1, 0], caudal: [1, 0], dorsal: [0, -1], ventral: [0, 1] }[term];

  const Arrow = ({ x, y, d, len = 26 }) => (
    <g>
      <line x1={x} y1={y} x2={x + d[0] * len} y2={y + d[1] * len}
        stroke={t.colour} strokeWidth="3" strokeLinecap="round" markerEnd="url(#nb-ah)" />
    </g>
  );

  return (
    <>
      <Seg label="על מי מסתכלים" value={who} onChange={setWho} options={[
        { value: "animal", label: "בעל חיים על ארבע" },
        { value: "human", label: "אדם בעמידה זקופה" },
      ]} />
      <Seg label="מונח כיוון" value={term} onChange={setTerm}
        options={TERMS.map(x => ({ value: x.id, label: x.he.split(" / ")[0] }))} />

      <div className="ncx-two">
        <svg viewBox="0 0 300 210" role="img" aria-label="ציר העצבים ומונחי כיוון">
          <defs>
            <marker id="nb-ah" markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto">
              <path d="M0 0 L7 3.5 L0 7 Z" fill={t.colour} />
            </marker>
          </defs>

          {/* the body outline */}
          {bent ? (
            <>
              <ellipse cx="150" cy="52" rx="44" ry="34" fill={FILL} stroke={GRID} strokeWidth="1.5" />
              <rect x="136" y="84" width="28" height="104" rx="12" fill={FILL} stroke={GRID} strokeWidth="1.5" />
              <text x="150" y="203" textAnchor="middle" fontSize="9" fill={C.gray}>אדם — הציר מתכופף בכ־90°</text>
            </>
          ) : (
            <>
              <ellipse cx="64" cy="104" rx="34" ry="28" fill={FILL} stroke={GRID} strokeWidth="1.5" />
              <rect x="94" y="88" width="150" height="32" rx="14" fill={FILL} stroke={GRID} strokeWidth="1.5" />
              <text x="150" y="203" textAnchor="middle" fontSize="9" fill={C.gray}>בעל חיים על ארבע — הציר ישר</text>
            </>
          )}

          {/* the neuraxis itself */}
          {bent ? (
            <path d="M118 52 L150 52 L150 186" fill="none" stroke="#8a9a92" strokeWidth="2.5" strokeDasharray="5 4" />
          ) : (
            <path d="M40 104 L240 104" fill="none" stroke="#8a9a92" strokeWidth="2.5" strokeDasharray="5 4" />
          )}

          {/* where each arrow sits */}
          {bent ? (
            <>
              <Arrow x={150} y={48} d={dirBrain} />
              <Arrow x={150} y={140} d={dirCord} />
              <text x="56" y="34" textAnchor="middle" fontSize="9.5" fill={C.ink}>מוח</text>
              <text x="56" y="144" textAnchor="middle" fontSize="9.5" fill={C.ink}>חוט שדרה</text>
            </>
          ) : (
            <>
              <Arrow x={64} y={104} d={dirBrain} />
              <Arrow x={196} y={104} d={dirCord} />
              <text x="64" y="162" textAnchor="middle" fontSize="9.5" fill={C.ink}>מוח</text>
              <text x="196" y="162" textAnchor="middle" fontSize="9.5" fill={C.ink}>חוט שדרה</text>
            </>
          )}
        </svg>

        <div className="ncx-card">
          <h5 dir="ltr">{t.en}</h5>
          <p className="ncx-sub">{t.he}</p>
          <p>מקור המילה: {t.root}</p>
          <p>במוח: <b>{t.brain}</b></p>
          <p>בחוט השדרה: <b>{t.cord}</b></p>
        </div>
      </div>

      <Stats items={[
        ["הכיוון במוח", t.brain],
        ["הכיוון בחוט השדרה", t.cord],
        ["זווית הציר", bent ? "מתכופף בכ-90°" : "ישר", bent ? "warn" : "good"],
      ]} />

      <Note tone={bent && (term === "dorsal" || term === "ventral") ? "warn" : undefined}>
        <Rich text={bent
          ? (term === "dorsal" || term === "ventral"
            ? "**זאת בדיוק הנקודה**: אותו מונח, שני כיוונים שונים במרחב. ״דורסלי״ במוח האדם פירושו **עליון**, ובחוט השדרה פירושו **אחורי** — כי הציר מתכופף בגובה גזע המוח."
            : "אצל האדם הציר מתכופף בכ-90° בגובה גזע המוח, בין המוח התיכון לדיאנצפלון. מונחי הכיוון תמיד מוגדרים ביחס לציר — לא ביחס לרצפה.")
          : "אצל בעל חיים שהולך על ארבע הציר ישר, ולכן אין בלבול: ״דורסלי״ תמיד למעלה, ו״רוסטרלי״ תמיד לכיוון הראש. החליפי לאדם וראי מה משתנה."} />
      </Note>
    </>
  );
}

/* ================================================================ planes: which two axes survive the cut */

const PLANES = {
  coronal: {
    label: "קורונלי", en: "Coronal (frontal)", root: "corona — כתר, קשת מאוזן לאוזן",
    axes: ["עליון–תחתון", "ימין–שמאל (מדיאלי–לטרלי)"], gone: "קדמי–אחורי",
    splits: "בין קדמי לאחורי",
  },
  sagittal: {
    label: "סגיטלי", en: "Sagittal", root: "sagitta — חץ שננעץ במרכז המצח",
    axes: ["קדמי–אחורי", "עליון–תחתון"], gone: "ימין–שמאל",
    splits: "בין ימין לשמאל",
  },
  horizontal: {
    label: "הוריזונטלי", en: "Horizontal / Axial / Transverse", root: "מקביל לרצפה",
    axes: ["קדמי–אחורי", "ימין–שמאל"], gone: "עליון–תחתון",
    splits: "בין עליון לתחתון",
  },
};

function Planes() {
  const [p, setP] = useState("coronal");
  const [guess, setGuess] = useState(false);
  const x = PLANES[p];

  return (
    <>
      <Seg label="מישור החיתוך" value={p} onChange={v => { setP(v); setGuess(false); }}
        options={Object.entries(PLANES).map(([value, v]) => ({ value, label: v.label }))} />

      <div className="ncx-two">
        <svg viewBox="0 0 280 190" role="img" aria-label={`מישור ${x.label} על מוח סכמטי`}>
          {/* a schematic head seen from the left */}
          <path d="M44 96 C44 50 84 26 134 26 C190 26 232 54 236 96 C240 134 206 160 162 160 L96 160 C64 160 44 132 44 96 Z"
            fill={FILL} stroke={GRID} strokeWidth="1.5" />
          <path d="M150 150 C150 170 142 180 130 182" fill="none" stroke={GRID} strokeWidth="6" strokeLinecap="round" />
          <text x="44" y="180" textAnchor="middle" fontSize="9" fill={C.gray}>קדמי</text>
          <text x="236" y="180" textAnchor="middle" fontSize="9" fill={C.gray}>אחורי</text>

          {/* the cutting plane */}
          {p === "coronal" && (
            <g>
              <rect x="128" y="12" width="12" height="166" fill={C.blue} opacity="0.3" />
              <line x1="134" y1="12" x2="134" y2="178" stroke={C.blue} strokeWidth="2.5" />
            </g>
          )}
          {p === "sagittal" && (
            <g>
              <ellipse cx="140" cy="94" rx="96" ry="68" fill={C.aqua} opacity="0.22" />
              <ellipse cx="140" cy="94" rx="96" ry="68" fill="none" stroke={C.aqua} strokeWidth="2.5" />
            </g>
          )}
          {p === "horizontal" && (
            <g>
              <rect x="30" y="88" width="220" height="12" fill={C.yellow} opacity="0.35" />
              <line x1="30" y1="94" x2="250" y2="94" stroke={C.yellow} strokeWidth="2.5" />
            </g>
          )}
        </svg>

        <div className="ncx-card">
          <h5 dir="ltr">{x.en}</h5>
          <p className="ncx-sub">{x.root}</p>
          <p>מפריד <b>{x.splits}</b>.</p>
          <p>הצירים שנראים בתמונה:</p>
          <ul className="ncx-list">
            {x.axes.map(a => <li key={a}>{a}</li>)}
          </ul>
        </div>
      </div>

      <Check label="להציג את הציר שנעלם" checked={guess} onChange={setGuess} />
      {guess && (
        <Stats items={[
          ["הציר שחסר בתמונה", x.gone, "warn"],
          ["למה", "זה הכיוון שלאורכו חתכנו"],
        ]} />
      )}

      <Note><Rich text="**הטיפ**: הציר שחסר בתמונה הוא תמיד הציר שלאורכו פרסנו את המוח. בחתך קורונלי חסר קדמי–אחורי, כי זה בדיוק הכיוון שבו העברנו את הסכין." /></Note>
    </>
  );
}

/* ================================================================ neglect: three bedside tests */

function Neglect() {
  const [sev, setSev] = useState(70);
  const [test, setTest] = useState("line");
  const k = sev / 100;               /* 0 = intact, 1 = severe left neglect */

  /* line bisection: the mark drifts right as neglect deepens */
  const L = 30, R = 250, mid = (L + R) / 2;
  const mark = mid + k * (R - mid) * 0.82;
  const errPct = Math.round(((mark - mid) / ((R - L) / 2)) * 100);

  /* cancellation: 24 lines, those on the left get missed */
  const LINES = Array.from({ length: 24 }, (_, i) => ({
    x: 26 + (i % 8) * 31 + ((i % 3) - 1) * 5,
    y: 34 + Math.floor(i / 8) * 34 + ((i % 2) ? 6 : 0),
    rot: ((i * 37) % 70) - 35,
  }));
  const cut = L + (1 - k) * (R - L) * 0.1 + k * 150;   /* everything left of this is missed */
  const found = LINES.filter(l => l.x >= cut).length;

  return (
    <>
      <Seg label="המבחן" value={test} onChange={setTest} options={[
        { value: "line", label: "חציית קו" },
        { value: "cancel", label: "מבחן מחיקה" },
      ]} />
      <Slider label="חומרת ההזנחה השמאלית" value={sev} min={0} max={100} step={5}
        onChange={setSev} show={sev === 0 ? "ללא הזנחה" : sev < 40 ? "קלה" : sev < 75 ? "בינונית" : "קשה"} />

      <svg viewBox="0 0 280 150" role="img" className="nbas-svg"
        aria-label={test === "line" ? "מבחן חציית קו" : "מבחן מחיקת קווים"}>
        <text x="30" y="13" textAnchor="middle" fontSize="9" fill={C.gray}>שמאל</text>
        <text x="250" y="13" textAnchor="middle" fontSize="9" fill={C.gray}>ימין</text>

        {test === "line" ? (
          <>
            <line x1={L} y1="76" x2={R} y2="76" stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
            <line x1={mid} y1="62" x2={mid} y2="90" stroke={GRID} strokeWidth="1.5" strokeDasharray="3 3" />
            <text x={mid} y="56" textAnchor="middle" fontSize="8.5" fill={C.gray}>האמצע האמיתי</text>
            <line x1={mark} y1="60" x2={mark} y2="92" stroke={C.red} strokeWidth="2.5" />
            <text x={mark} y="108" textAnchor="middle" fontSize="9" fill={C.red}>הסימון</text>
          </>
        ) : (
          <>
            {LINES.map((l, i) => (
              <g key={i} transform={`rotate(${l.rot} ${l.x} ${l.y})`}>
                <line x1={l.x - 9} y1={l.y} x2={l.x + 9} y2={l.y} stroke={C.ink} strokeWidth="1.6" />
              </g>
            ))}
            {LINES.filter(l => l.x >= cut).map((l, i) => (
              <line key={`c${i}`} x1={l.x - 11} y1={l.y - 7} x2={l.x + 11} y2={l.y + 7}
                stroke={C.red} strokeWidth="1.8" strokeLinecap="round" />
            ))}
          </>
        )}
      </svg>

      {test === "line" ? (
        <Stats items={[
          ["הסטייה מהאמצע", `${errPct}% ימינה`, errPct > 12 ? "warn" : "good"],
          ["מה זה אומר", errPct > 12 ? "הזנחה שמאלית" : "בטווח התקין"],
        ]} />
      ) : (
        <Stats items={[
          ["קווים שנמחקו", `${found} מתוך 24`, found < 20 ? "warn" : "good"],
          ["איפה נשארו קווים", found < 24 ? "בצד שמאל" : "לא נשארו"],
        ]} />
      )}

      <Note tone={sev > 30 ? "warn" : "good"}>
        <Rich text={sev > 30
          ? "המטופל **אינו עיוור**: העיניים והידיים תקינות לגמרי. זו בעיה של **קשב ומודעות** — הוא פשוט לא פונה לצד שמאל ולא מחפש שם."
          : "ללא הזנחה הסימון נופל באמצע והמחיקה שלמה. הזיזי את הסליידר וראי מה קורה."} />
      </Note>
      <Note><Rich text="מבחן שלישי שלא מוצג כאן: **העתקת ציורים** — שעון שכל מספריו נדחסים לצד ימין, בית בלי הצד השמאלי, חתול עם חצי פנים." /></Note>
    </>
  );
}

/* ================================================================ autonomic: two branches, opposite jobs */

const ORGANS = [
  { id: "heart", he: "לב", symp: "האצה של קצב הלב", para: "האטה של קצב הלב" },
  { id: "pupil", he: "אישונים", symp: "הרחבה", para: "הצרה" },
  { id: "lung", he: "דרכי הנשימה", symp: "הרחבה", para: "הצרה" },
  { id: "gut", he: "מערכת העיכול", symp: "עיכוב של העיכול", para: "עידוד: ריור ותנועת מעיים" },
  { id: "blood", he: "זרימת הדם", symp: "אל שרירי השלד, ולא אל העיכול", para: "אל מערכת העיכול" },
];

function Autonomic() {
  const [org, setOrg] = useState("heart");
  const [branch, setBranch] = useState("symp");
  const o = ORGANS.find(x => x.id === org);
  const s = branch === "symp";
  const col = s ? C.red : C.aqua;

  return (
    <>
      <Seg label="הזרוע שפועלת" value={branch} onChange={setBranch} options={[
        { value: "symp", label: "סימפתטית — הילחם או ברח" },
        { value: "para", label: "פרה-סימפתטית — מנוחה ועיכול" },
      ]} />
      <Seg label="איבר המטרה" value={org} onChange={setOrg}
        options={ORGANS.map(x => ({ value: x.id, label: x.he }))} />

      <svg viewBox="0 0 300 120" role="img" className="nbas-svg"
        aria-label={`מסלול ${s ? "סימפתטי" : "פרה-סימפתטי"} בשני נוירונים`}>
        {/* CNS box on the right (RTL reading: start at the right) */}
        <rect x="222" y="40" width="64" height="38" rx="7" fill="#163c2b" />
        <text x="254" y="64" textAnchor="middle" fontSize="12" fill="#fff" fontWeight="700">CNS</text>

        {/* pre-ganglionic neuron */}
        <line x1="222" y1="59" x2={s ? 178 : 96} y2="59" stroke={col} strokeWidth="2.6" />
        {/* the ganglion */}
        <circle cx={s ? 168 : 86} cy="59" r="9" fill={col} />
        {/* post-ganglionic neuron */}
        <line x1={s ? 159 : 77} y1="59" x2="62" y2="59" stroke={col} strokeWidth="2.6" strokeDasharray="5 4" />
        {/* target organ */}
        <rect x="14" y="40" width="48" height="38" rx="7" fill={s ? "#fdeeec" : "#e6f6f1"} stroke={col} strokeWidth="1.5" />
        <text x="38" y="64" textAnchor="middle" fontSize="10" fill={C.ink}>{o.he}</text>

        <text x={s ? 168 : 86} y="84" textAnchor="middle" fontSize="8.5" fill={C.gray}>גנגליון</text>
        <text x={s ? 200 : 160} y="34" textAnchor="middle" fontSize="8.5" fill={C.gray}>פרה-גנגליוני</text>
        <text x={s ? 110 : 50} y="34" textAnchor="middle" fontSize="8.5" fill={C.gray}>פוסט-גנגליוני</text>
      </svg>

      <Stats items={[
        ["מה קורה לאיבר", s ? o.symp : o.para, s ? "warn" : "good"],
        ["המוליך הפוסט-גנגליוני", s ? "נוראדרנלין (NE)" : "אצטילכולין (ACh)"],
        ["מוצא מה-CNS", s ? "חזי ומותני" : "גזע המוח ועצה"],
      ]} />

      <Note><Rich text={s
        ? "בסימפתטית הגנגליון **קרוב לחוט השדרה**: הנוירון הפרה-גנגליוני קצר והפוסט-גנגליוני ארוך. כך תגובה אחת מתפשטת מהר להרבה איברים בבת אחת."
        : "בפרה-סימפתטית הגנגליון **קרוב לאיבר או בתוכו**: הנוירון הפרה-גנגליוני ארוך והפוסט-גנגליוני קצר. כך אפשר להפעיל איבר אחד בכל פעם."} />
      </Note>
      <Note><Rich text="**הנוירון הראשון משחרר תמיד אצטילכולין**, בשתי המערכות. ההבדל הוא רק בנוירון השני." /></Note>
    </>
  );
}

/* ================================================================ roots: SAME DAVE */

function Roots() {
  const [root, setRoot] = useState("dorsal");
  const d = root === "dorsal";

  return (
    <>
      <Seg label="איזה שורש נפגע" value={root} onChange={setRoot} options={[
        { value: "dorsal", label: "שורש דורסלי (אחורי)" },
        { value: "ventral", label: "שורש ונטרלי (קדמי)" },
      ]} />

      <svg viewBox="0 0 280 170" role="img" className="nbas-svg"
        aria-label="חתך רוחב בחוט השדרה עם השורש הדורסלי והוונטרלי">
        <text x="140" y="14" textAnchor="middle" fontSize="9" fill={C.gray}>דורסלי — אחורי</text>
        <text x="140" y="164" textAnchor="middle" fontSize="9" fill={C.gray}>ונטרלי — קדמי</text>

        {/* white matter ring */}
        <ellipse cx="140" cy="86" rx="56" ry="48" fill="#f7f9f8" stroke={GRID} strokeWidth="1.6" />
        {/* gray matter butterfly */}
        <path d="M140 52 C122 50 108 58 106 70 C104 82 116 86 124 86 C116 86 104 90 106 102 C108 114 122 122 140 120
                 C158 122 172 114 174 102 C176 90 164 86 156 86 C164 86 176 82 174 70 C172 58 158 50 140 52 Z"
          fill="#d9d2e4" stroke="#b6abc9" strokeWidth="1.4" />
        <text x="140" y="90" textAnchor="middle" fontSize="8" fill={C.gray}>חומר אפור</text>

        {/* dorsal root, up */}
        <path d="M140 38 C122 30 96 28 72 34" fill="none"
          stroke={d ? C.red : "#b9c7c1"} strokeWidth={d ? 3.4 : 2.4} />
        <circle cx="72" cy="34" r="8" fill={d ? C.red : "#b9c7c1"} />
        <text x="46" y="22" textAnchor="middle" fontSize="9" fill={d ? C.red : C.gray}>גנגליון</text>

        {/* ventral root, down */}
        <path d="M140 134 C122 142 96 144 72 138" fill="none"
          stroke={!d ? C.blue : "#b9c7c1"} strokeWidth={!d ? 3.4 : 2.4} />
        <text x="44" y="156" textAnchor="middle" fontSize="9" fill={!d ? C.blue : C.gray}>אל השריר</text>
      </svg>

      <Stats items={[
        ["סוג הסיבים", d ? "תחושתיים (sensory)" : "מוטוריים (motor)"],
        ["כיוון המידע", d ? "נכנס — afferent" : "יוצא — efferent"],
        ["מה נפגע", d ? "התחושה במקטע" : "התנועה במקטע", "warn"],
      ]} />

      <div className="nbas-mnemonic" dir="ltr">
        <p><b>S</b>ensory = <b>A</b>fferent · <b>M</b>otor = <b>E</b>fferent</p>
        <p><b>D</b>orsal = <b>A</b>fferent · <b>V</b>entral = <b>E</b>fferent</p>
        <p className="nbas-mn-name">SAME · DAVE</p>
      </div>

      <Note><Rich text={d
        ? "פגיעה בשורש הדורסלי פוגעת ב**תחושה** באותו מקטע של הגוף — אבל התנועה נשארת תקינה, כי השורש הוונטרלי שלם."
        : "פגיעה בשורש הוונטרלי פוגעת ב**תנועה** באותו מקטע — אבל התחושה נשארת תקינה, כי השורש הדורסלי שלם."} />
      </Note>
    </>
  );
}

/* ================================================================ crossed: which side of the body pays */

const SITES = [
  { id: "m1", he: "קורטקס מוטורי (M1)", side: "contra", sign: "חולשה או שיתוק" },
  { id: "s1", he: "קורטקס סומטוסנסורי (S1)", side: "contra", sign: "אובדן תחושה" },
  { id: "v1", he: "קורטקס ראייתי (V1)", side: "contra", sign: "עיוורון בחצי שדה הראייה" },
  { id: "par", he: "קורטקס פריאטלי ימני", side: "contra", sign: "הזנחת צד שמאל", fixed: "right" },
  { id: "cbl", he: "המוח הקטן", side: "ipsi", sign: "קושי בקואורדינציה ובשיווי משקל" },
];

function Crossed() {
  const [site, setSite] = useState("m1");
  const [hemi, setHemi] = useState("left");
  const s = SITES.find(x => x.id === site);
  const h = s.fixed || hemi;
  const ipsi = s.side === "ipsi";
  const body = ipsi ? h : (h === "left" ? "right" : "left");
  const bodyHe = body === "left" ? "שמאל" : "ימין";
  const hemiHe = h === "left" ? "שמאלית" : "ימנית";

  return (
    <>
      <Seg label="איפה הנזק" value={site} onChange={setSite}
        options={SITES.map(x => ({ value: x.id, label: x.he }))} />
      {!s.fixed && (
        <Seg label="באיזו המיספרה" value={hemi} onChange={setHemi} options={[
          { value: "left", label: "שמאלית" },
          { value: "right", label: "ימנית" },
        ]} />
      )}

      <svg viewBox="0 0 280 170" role="img" className="nbas-svg"
        aria-label={`נזק בהמיספרה ה${hemiHe} והתסמין בצד ${bodyHe} של הגוף`}>
        {/* two hemispheres, seen from the front: the patient's right is on our left */}
        <ellipse cx="94" cy="44" rx="40" ry="30" fill={h === "right" ? "#fdeeec" : FILL}
          stroke={h === "right" ? C.red : GRID} strokeWidth={h === "right" ? 2.4 : 1.5} />
        <ellipse cx="186" cy="44" rx="40" ry="30" fill={h === "left" ? "#fdeeec" : FILL}
          stroke={h === "left" ? C.red : GRID} strokeWidth={h === "left" ? 2.4 : 1.5} />
        <text x="94" y="42" textAnchor="middle" fontSize="9" fill={C.ink}>המיספרה</text>
        <text x="94" y="54" textAnchor="middle" fontSize="9" fill={C.ink}>ימין</text>
        <text x="186" y="42" textAnchor="middle" fontSize="9" fill={C.ink}>המיספרה</text>
        <text x="186" y="54" textAnchor="middle" fontSize="9" fill={C.ink}>שמאל</text>

        {/* the crossing (or not) */}
        <path d={ipsi
          ? (h === "left" ? "M186 76 L186 112" : "M94 76 L94 112")
          : (h === "left" ? "M186 76 C186 96 94 96 94 112" : "M94 76 C94 96 186 96 186 112")}
          fill="none" stroke={C.orange} strokeWidth="2.6" strokeDasharray={ipsi ? "0" : "6 4"} />
        <text x="44" y="97" textAnchor="middle" fontSize="8.5" fill={C.orange}>
          {ipsi ? "ללא הצלבה" : "חוצה את קו האמצע"}
        </text>

        {/* the body, same view */}
        <rect x="68" y="114" width="52" height="42" rx="8"
          fill={body === "right" ? "#fdeeec" : FILL} stroke={body === "right" ? C.red : GRID} strokeWidth={body === "right" ? 2.4 : 1.5} />
        <rect x="160" y="114" width="52" height="42" rx="8"
          fill={body === "left" ? "#fdeeec" : FILL} stroke={body === "left" ? C.red : GRID} strokeWidth={body === "left" ? 2.4 : 1.5} />
        <text x="94" y="139" textAnchor="middle" fontSize="9" fill={C.ink}>צד ימין</text>
        <text x="186" y="139" textAnchor="middle" fontSize="9" fill={C.ink}>צד שמאל</text>
      </svg>

      <Stats items={[
        ["הנזק", `המיספרה ${hemiHe}`],
        ["התסמין", s.sign, "warn"],
        ["הצד שנפגע בגוף", `צד ${bodyHe}`],
        ["היחס", ipsi ? "איפסילטרלי" : "קונטרלטרלי"],
      ]} />

      <Note tone={ipsi ? "warn" : undefined}>
        <Rich text={ipsi
          ? "**המוח הקטן הוא היוצא מן הכלל**: הוא שולט ב**אותו צד** של הגוף — איפסילטרלי. כל השאר במצגת הזאת קונטרלטרלי."
          : "רוב המסלולים המוטוריים והתחושתיים **חוצים את קו האמצע**, ולכן ההמיספרה השמאלית שולטת בצד ימין של הגוף ומקבלת ממנו תחושה — ולהפך."} />
      </Note>
    </>
  );
}

/* ================================================================ registry */

export const BASICS_WIDGETS = {
  orient: Orient,
  planes: Planes,
  neglect: Neglect,
  autonomic: Autonomic,
  roots: Roots,
  crossed: Crossed,
};
