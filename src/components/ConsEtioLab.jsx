import React, { useState } from "react";
import { Rich, Seg, Note, Slider, Check, Stats, C } from "./labKit";

const Fig = ({ label, children, height = 230, w = 620 }) => (
  <div className="ilab-fig">
    <svg viewBox={`0 0 ${w} ${height}`} role="img" aria-label={label} direction="ltr" style={{ width: "100%", height: "auto" }}>{children}</svg>
  </div>
);

/* ---------------------------------------------------------------- 1. Effect sizes */
const EFFECTS = [
  { k: "dt", n: "טראומה ← דיסוציאציה (מטה-אנליזה)", r: 0.32, src: "Dalenberg et al., 2012", d: "קשר עקבי שמשתחזר, אך בינוני בגודלו. בעשרה מחקרים שנשענו על טראומה מאומתת ולא על דיווח עצמי גודל האפקט כמעט זהה: 0.30." },
  { k: "sex", n: "התעללות מינית ← הפרעה דיסוציאטיבית", r: 0.54, src: "Dalenberg et al., 2012", d: "ממוצע משוקלל על פני חמישה מדגמים של דיסוציאציה פתולוגית כקטגוריה נפרדת ולא כרצף. כשמתייחסים אליה כך — הקשר מתחזק." },
  { k: "phys", n: "התעללות פיזית ← הפרעה דיסוציאטיבית", r: 0.52, src: "Dalenberg et al., 2012", d: "כמעט זהה לגודל האפקט של התעללות מינית." },
  { k: "peri", n: "דיסוציאציה פרי-טראומטית ← PTSD", r: 0.35, src: "Ozer et al., 2003", d: "המנבא החזק ביותר מבין שבעת המנבאים שנסקרו על פני 68 מחקרי אורך — חזק יותר מטראומה קודמת או מהיסטוריה משפחתית." },
  { k: "lens", n: "דיסוציאציה פרי-טראומטית ← PTSD", r: 0.40, src: "Lensvelt-Mulders et al., 2008", d: "גודל אפקט גבוה יותר, ובמיוחד: הוא גדול יותר במחקרים פרוספקטיביים מאשר ברטרוספקטיביים — כלומר הקשר לא נובע רק מהטיית היזכרות." }
];

export function EffectSize() {
  const [k, setK] = useState("dt");
  const e = EFFECTS.find(x => x.k === k);
  const r2 = Math.round(e.r * e.r * 100);
  return (
    <>
      <p className="glab-lead">
        הקשר בין טראומה לדיסוציאציה אינו שנוי במחלוקת — השאלה היא <strong>כמה חזק הוא</strong> ומה אפשר להסיק ממנו.
        גררו בין הממצאים וראו מה כל גודל אפקט באמת אומר.
      </p>
      <div className="glab-controls">
        <Seg label="הממצא" options={EFFECTS.map(x => ({ value: x.k, label: `${x.n} (r=${x.r})` }))} value={k} onChange={setK} />
      </div>
      <Fig label="גודל האפקט על סרגל" height={170}>
        <line x1="60" y1="92" x2="570" y2="92" stroke="#dfe6e3" strokeWidth="10" strokeLinecap="round" />
        {[[0.1, "קטן"], [0.3, "בינוני"], [0.5, "גדול"]].map(([v, lab]) => (
          <g key={v}>
            <line x1={60 + v * 850} y1="78" x2={60 + v * 850} y2="106" stroke="#c9d4cf" strokeWidth="1.5" />
            <text x={60 + v * 850} y="126" textAnchor="middle" style={{ font: "11px system-ui", fill: "#8a9a92" }}>{lab} ({v})</text>
          </g>
        ))}
        <line x1="60" y1="92" x2={60 + e.r * 850} y2="92" stroke="#8265ae" strokeWidth="10" strokeLinecap="round" />
        <circle cx={60 + e.r * 850} cy="92" r="12" fill="#8265ae" />
        <text x={60 + e.r * 850} y="60" textAnchor="middle" style={{ font: "700 15px system-ui", fill: "#5b4580" }}>r = {e.r}</text>
        <text x="315" y="152" textAnchor="middle" style={{ font: "11px system-ui", fill: "#8a9a92" }}>{e.src}</text>
      </Fig>
      <Stats items={[["שונות מוסברת", `${r2}%`], ["שונות לא מוסברת", `${100 - r2}%`, "warn"]]} />
      <Note>{e.d}</Note>
      <Note tone="warn">
        <strong>המסקנה שחייבים לדעת: </strong>גם r=0.54 משאיר כ-{100 - Math.round(0.54 * 0.54 * 100)}% מהשונות בלתי מוסברת.
        טראומה היא גורם סיכון מרכזי ועקבי — אבל היא <strong>לא תנאי הכרחי ולא תנאי מספיק</strong> לדיסוציאציה.
        זה בדיוק הפתח שדרכו נכנסים המודלים המתחרים.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 2. Ozer predictors */
const OZER = [
  { n: "דיסוציאציה פרי-טראומטית", r: 0.35 },
  { n: "תגובות רגשיות פרי-טראומטיות", r: 0.26 },
  { n: "תפיסת איום על החיים בזמן האירוע", r: 0.26 },
  { n: "טראומה קודמת", r: 0.17 },
  { n: "הסתגלות פסיכולוגית קודמת", r: 0.17 },
  { n: "היסטוריה משפחתית של פסיכופתולוגיה", r: 0.17 },
  { n: "תמיכה חברתית אחרי הטראומה", r: -0.28 }
];

export function Ozer() {
  const [hi, setHi] = useState(0);
  return (
    <>
      <p className="glab-lead">
        מטה-אנליזה של <strong>Ozer ועמיתיו (2003)</strong> על 68 מחקרי אורך סרקה שבעה מנבאים של PTSD אחרי טראומה.
        שימו לב מי במקום הראשון — ומי היחיד עם סימן שלילי.
      </p>
      <Fig label="מנבאים של PTSD לפי גודל אפקט" height={230}>
        {OZER.map((o, i) => {
          const y = 18 + i * 29, w = Math.abs(o.r) * 620, on = i === hi;
          const neg = o.r < 0;
          return (
            <g key={o.n} style={{ cursor: "pointer" }} onClick={() => setHi(i)}>
              <rect x="300" y={y} width={w} height="20" rx="5" fill={neg ? "#0b8a63" : on ? "#8265ae" : "#c3b8d8"} transform={neg ? `translate(${-w * 2},0)` : undefined} />
              <foreignObject x="300" y={y - 2} width="0" height="0" />
              <text x={neg ? 300 - w - 8 : 300 + w + 8} y={y + 15} textAnchor={neg ? "end" : "start"} style={{ font: `${on ? "700" : "600"} 12px system-ui`, fill: neg ? "#0b6b4d" : "#5b4580" }}>{o.r}</text>
              <foreignObject x="4" y={y - 1} width="292" height="22"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: `${on ? "600 " : ""}12px system-ui`, color: "#455650", textAlign: "left", paddingLeft: 4 }}>{o.n}</div></foreignObject>
            </g>
          );
        })}
        <line x1="300" y1="12" x2="300" y2="222" stroke="#c9d4cf" strokeWidth="1.5" />
      </Fig>
      <Note tone="good">
        <strong>תמיכה חברתית אחרי הטראומה</strong> (r = −0.28) היא גורם <strong>מגן</strong>: ככל שהיא גבוהה יותר, פחות PTSD.
        זה גם המנבא היחיד שקל יחסית להתערב בו.
      </Note>
      <Note tone="warn">
        <strong>המלכודת: </strong>דיסוציאציה פרי-טראומטית היא המנבא החזק ביותר — אבל זה עדיין מתאם.
        אי אפשר לטעון ש-PTSD גרם לדיסוציאציה (סדר הזמנים שולל זאת), אבל כן ייתכן <strong>קונפאונד</strong>:
        מי שחווה את האירוע כקשה יותר, או שיש לו פחות חוסן, יפתח גם את זה וגם את זה.
        ובנוסף — קשה לדבר על סיבה ותוצאה כששני המבנים אינם באמת נפרדים זה מזה.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 3. Janet's continuum */
const JANET = [
  { k: "fixed", n: "רעיון מקובע בודד", en: "a single fixed idea", d: "בקצה הפשוט: דימוי, מחשבה או היגד אחד שמלווה ברגשות חזקים ואינו מתאחד עם שאר התודעה. ז'נה קרא לו fixed idea — ו\"מקובע\" הוא בדיוק התכונה: הוא אינו משתנה ואינו גמיש." },
  { k: "sec", n: "רעיון ראשוני ורעיון משני", en: "primary / secondary", d: "ראשוני — הזיכרון או הרעיון הטראומטי עם הרגשות הנלווים. משני — מחשבה נוספת שהתפצלה ממנו או נקשרה אליו אסוציאטיבית. האדם עשוי להיות מודע לחלק מה-fixed idea בלבד." },
  { k: "conv", n: "המרה והשראה היפנוטית", en: "conversion / hypnosis", d: "לפי ז'נה אלו אותו דבר בדיוק: קומפרטמנטליזציה. הגרעין המופרד שולט באיבר או בתחושה, והמודעות הרגילה אינה מגיעה אליו. מכאן גם העדויות הקליניות וההדמייתיות שקושרות המרה להיפנוזה." },
  { k: "did", n: "ריבוי אישיויות", en: "MPD / DID", d: "בקצה המורכב: הגרעין המופרד כולל היסטוריית חיים משלו, ודפוסים ייחודיים של תפיסה, התקשרות וחשיבה על העולם ועל העצמי." }
];

export function JanetLine() {
  const [k, setK] = useState("fixed");
  const [field, setField] = useState(70);
  const j = JANET.find(x => x.k === k);
  const sugg = Math.round(100 - field * 0.85);
  return (
    <>
      <p className="glab-lead">
        <strong>פייר ז'נה</strong> היה הראשון שבנה תיאוריה אטיולוגית שלמה לדיסוציאציה. שני מאפיינים מרכזיים בהיסטריה לדבריו:
        <strong> צמצום שדה התודעה</strong>, ו<strong>דיסוציאציה</strong> — הצטרפות של עוד "גרעין תודעה" לתודעה העיקרית.
        הגרעינים המופרדים יכולים לנוע על רצף שלם של מורכבות.
      </p>
      <div className="glab-controls">
        <Seg label="מקום על הרצף" options={JANET.map(x => ({ value: x.k, label: x.n }))} value={k} onChange={setK} />
        <Slider label="רוחב שדה התודעה" value={field} min={10} max={100} step={5} onChange={setField} show={`${field}%`} />
      </div>
      <Fig label="רצף המורכבות של הגרעין המופרד" height={210}>
        <line x1="60" y1="60" x2="570" y2="60" stroke="#dfe6e3" strokeWidth="8" strokeLinecap="round" />
        {JANET.map((x, i) => {
          const cx = 70 + i * 165, on = x.k === k;
          return (
            <g key={x.k} style={{ cursor: "pointer" }} onClick={() => setK(x.k)}>
              <circle cx={cx} cy="60" r={on ? 15 : 9} fill={on ? "#8265ae" : "#c3b8d8"} />
              <foreignObject x={cx - 76} y="80" width="152" height="34"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: `${on ? "600 " : ""}11px system-ui`, color: "#5b4580", textAlign: "center", lineHeight: 1.25 }}>{x.n}</div></foreignObject>
            </g>
          );
        })}
        <text x="70" y="36" textAnchor="middle" style={{ font: "11px system-ui", fill: "#8a9a92" }}>פשוט</text>
        <text x="565" y="36" textAnchor="end" style={{ font: "11px system-ui", fill: "#8a9a92" }}>מורכב</text>
        <rect x="60" y="138" width="510" height="26" rx="8" fill="#f4f6f5" stroke="#dfe6e3" />
        <rect x="60" y="138" width={Math.max(8, (field / 100) * 510)} height="26" rx="8" fill="#cfe4f7" />
        <text x="315" y="156" textAnchor="middle" style={{ font: "600 12px system-ui", fill: "#17568f" }}>שדה התודעה: {field}%</text>
        <text x="315" y="186" textAnchor="middle" style={{ font: "600 12px system-ui", fill: sugg > 55 ? "#b32f30" : "#8a9a92" }}>סוגסטביליות נגזרת: {sugg}%</text>
      </Fig>
      <Note>{j.d}</Note>
      <Note tone="warn">
        <strong>ההיפוך שז'נה עשה, והוא קריטי למבחן: </strong>בזמנו חשבו שנשים היסטריות סוגסטביליות ולכן מפתחות דיסוציאציה.
        ז'נה הפך את כיוון הסיבתיות: <strong>צמצום שדה התודעה</strong> הוא שמייצר מוסחות ולכן סוגסטביליות — ולא להפך.
        הוא גם חלק על עמיתיו (כולל פרויד) בנקודה עקרונית: אין תפיסה ללא מודעות, אבל <strong>המודעות אינה חייבת להיות מאוחדת</strong>.
        התנהגות של אורגניזם אחד יכולה להיות מכוונת בידי שתי מערכות מודעות נפרדות — רעיון שמהדהד בוויכוח בין ספרי לגזניגה על המוח החצוי.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 4. Traumatic vs narrative memory */
const MEMROWS = [
  ["אופי הייצוג", "דימויים, תחושות, מצבים רגשיים והתנהגותיים", "נרטיב: סמנטי וסמלי"],
  ["שינוי לאורך זמן", "קבוע — אינו משתנה", "חברתי ומסתגל, משתנה עם הסיפור"],
  ["שליפה", "תלוי-מצב מאוד; לא ניתן לזמן אותו מרצון", "מזומן מרצון על ידי המספר"],
  ["התנאים לשליפה", "מופעל אוטומטית בנסיבות מסוימות", "ניתן לכיווץ או להרחבה לפי הדרישה החברתית"],
  ["דחיסה בזמן", "אין דחיסה — האירוע נפרש באורכו המלא", "ניתן לספר אותו בדקה או בשעה"]
];

export function MemTypes() {
  const [i, setI] = useState(0);
  return (
    <>
      <p className="glab-lead">
        למה ז'נה קרא לזיכרון הטראומטי <strong>fixed idea</strong> — ומה בו "מקובע"? לדבריו זיכרונות טראומטיים נוקשים ופחות
        גמישים מזיכרונות רגילים, וזה בדיוק ההפך מהאינטואיציה שאומרת שהם "מתעוותים". לחצו על כל שורה.
      </p>
      <div className="v2-table-scroll" role="region" tabIndex={0} aria-label="זיכרון טראומטי מול זיכרון נרטיבי">
        <table className="cons-table">
          <thead><tr><th>מאפיין</th><th>זיכרון טראומטי</th><th>זיכרון נרטיבי רגיל</th></tr></thead>
          <tbody>
            {MEMROWS.map((r, j) => (
              <tr key={j} onClick={() => setI(j)} style={{ cursor: "pointer", background: i === j ? "#f4f1fa" : undefined }}>
                <th scope="row">{r[0]}</th><td>{r[1]}</td><td>{r[2]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Note tone="warn">
        <strong>שאלת נכון/לא-נכון קלאסית: </strong>"לפי ז'נה, זיכרון טראומטי הוא גמיש יותר מזיכרון רגיל" — <strong>לא נכון</strong>.
        בדיוק להפך: הוא נוקשה, קבוע, אינו משתנה עם הזמן, אינו נדחס ואינו נשלף מרצון.
        הגמישות היא תכונה של הזיכרון הנרטיבי, ואחת ממטרות הטיפול היא להפוך את הטראומטי לנרטיבי.
      </Note>
      <Note>
        <strong>מכאן גם התיאוריה המבנית: </strong>בעקבות חשיפה לאירוע פוטנציאלית-טראומטי האישיות כמערכת שלמה מתחלקת
        ל-<strong>ANP</strong> — החלק שנראה נורמלי ומוקדש לתפקוד היומיומי, ול-<strong>EP</strong> — החלק הרגשי שמוקדש להגנה.
        "הגנה" כאן היא במובן הפסיכוביולוגי של הישרדות מול איום (fight/flight), ולא במובן הפסיכודינמי.
        יש תיאורטיקנים שטוענים בעקבות זה ש-PTSD עצמו צריך להיות מסווג כהפרעה דיסוציאטיבית.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 5. Competing models */
const MODELS = [
  { k: "trauma", n: "המודל הטראומטי", who: "ז'נה, Herman, van der Kolk", col: "#8265ae",
    claim: "דיסוציאציה היא אמצעי לבריחה פסיכולוגית כשאין אפשרות לבריחה פיזית: ניתוק וקהות רגשית מגינים מפני כאב בלתי נסבל.",
    ev: "מתאם עקבי עם טראומה (r≈0.32, וגבוה יותר בטראומה מאומתת); שכיחות גבוהה של דיסוציאציה פרי-טראומטית; קשר חזק יותר במחקרים פרוספקטיביים.",
    weak: "רוב המחקרים רטרוספקטיביים ונשענים על דיווח עצמי; הקשר בינוני בגודלו; ההגנה לטווח הארוך דווקא מזיקה כי היא מונעת עיבוד רגשי." },
  { k: "socio", n: "המודל הסוציו-קוגניטיבי", who: "Giesbrecht, Lynn, Lilienfeld", col: C.orange,
    claim: "דיסוציאציה אינה תוצאה של טראומה אלא שילוב של נטיות קוגניטיביות — נטייה לפנטזיה, מוסחות, וטעויות זיכרון מסוג commission — עם השפעות תרבותיות וחברתיות.",
    ev: "fantasy proneness מנבאת ציוני דיסוציאציה; נבדקים דיסוציאטיביים עושים יותר טעויות של 'זכירת דברים שלא היו'; השפעה מוכחת של מדיה ושל מטפלים סוגסטיביים.",
    weak: "אינו מסביר את גודל האפקט בטראומה מאומתת, ולא את הממצאים הפרוספקטיביים בילדים. ראו Bremner (2010) ו-Dalenberg ועמיתיה (2012)." },
  { k: "sleep", n: "מודל השינה", who: "Van der Kloet et al., 2012", col: C.blue,
    claim: "דיסוציאציה נובעת ממעגל שינה-עירות נזיל או רעוע: נטייה ל\"מצבי ביניים\" שבהם שינה נכנסת לתוך העירות.",
    ev: "דפוסי שינה וחלימה ייחודיים נקשרו לדיסוציאציה — למשל הזיות היפנוגוגיות; מניפולציה של שינה משנה ציוני דיסוציאציה.",
    weak: "אינו מחליף את מודל הטראומה אלא ממקם אותו אחרת: השינה היא הגורם הפרוקסימלי, והטראומה גורם דיסטלי אפשרי." },
  { k: "distress", n: "מודל המצוקה", who: "Buchnick-Daniely, Vannikov-Lugassi & Soffer-Dudek, 2021", col: "#0b8a63",
    claim: "הושרה ממודל הטראומה אך אינו תלוי בטראומה: גם לחץ יומיומי רגיל, לא טראומטי, מייצר דיסוציאציה.",
    ev: "עדויות ממגוון שיטות — שאלונים, קורטיזול במעבדה, ובעיקר מחקרי דגימת חוויה ומחקרי יומנים שהם המתודולוגיה החזקה כאן.",
    weak: "טוען פחות: הוא לא מסביר את ההפרעות הקשות, אבל הוא פרסימוני יותר מההנחה שמי שלמד להגיב ללחץ טראומטי בדיסוציאציה יעשה זאת גם מול סטרסורים קטנים." }
];

export function DissModels() {
  const [k, setK] = useState("trauma");
  const m = MODELS.find(x => x.k === k);
  return (
    <>
      <p className="glab-lead">
        אחרי שהשתכנענו שיש קשר בין טראומה לדיסוציאציה, נשאלת השאלה אם זו כל התמונה. ארבעה מודלים מתחרים — או משלימים.
      </p>
      <div className="glab-controls">
        <Seg label="המודל" options={MODELS.map(x => ({ value: x.k, label: x.n }))} value={k} onChange={setK} />
      </div>
      <Fig label="הטענה המרכזית של המודל" height={150}>
        {MODELS.map((x, i) => {
          const on = x.k === k, X = 24 + i * 146;
          return (
            <g key={x.k} style={{ cursor: "pointer" }} onClick={() => setK(x.k)}>
              <rect x={X} y="16" width="134" height="52" rx="10" fill={on ? x.col : "#f4f6f5"} stroke={on ? x.col : "#dfe6e3"} strokeWidth={on ? 2 : 1} />
              <foreignObject x={X + 4} y="24" width="126" height="40"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: "600 12px system-ui", color: on ? "#fff" : "#8a9a92", textAlign: "center", lineHeight: 1.25 }}>{x.n}</div></foreignObject>
            </g>
          );
        })}
        <foreignObject x="24" y="80" width="572" height="62"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: "14px system-ui", color: "#2a4338", lineHeight: 1.5, textAlign: "center" }}>{m.claim}</div></foreignObject>
      </Fig>
      <Stats items={[["הוצע על ידי", m.who]]} />
      <Note tone="good"><strong>מה תומך: </strong>{m.ev}</Note>
      <Note tone="warn"><strong>מה חלש או שנוי במחלוקת: </strong>{m.weak}</Note>
    </>
  );
}

/* ---------------------------------------------------------------- 6. Cognitive profile of dissociation */
export function DissCog() {
  const tasks = [
    { n: "שמירה על קשב מתמשך", dir: -1, src: "Guralnik et al., 2000" },
    { n: "מיקוד קשב בנוכחות הסחה", dir: -1, src: "Freyd et al., 1998" },
    { n: "תפקודי עיכוב (inhibition)", dir: -1, src: "Dorahy et al.; Giesbrecht et al." },
    { n: "חלוקת קשב בין משימות", dir: 1, src: "DePrince & Freyd, 1999" },
    { n: "ניתוק ממשימה ומעבר מהיר לאחרת", dir: 1, src: "Chiu et al., 2009" }
  ];
  const [i, setI] = useState(0);
  return (
    <>
      <p className="glab-lead">
        הפרופיל הקוגניטיבי של דיסוציאציה כתכונה אינו "גרוע בכול". מול רגש שלילי יש <strong>ירידה</strong> בחלק מהתפקודים —
        אבל דווקא <strong>יתרון</strong> באחרים. זה בדיוק מה שהיית מצפה ממערכת שלמדה לפצל קשב כאסטרטגיה.
      </p>
      <Fig label="פרופיל קוגניטיבי" height={210}>
        <line x1="310" y1="14" x2="310" y2="196" stroke="#c9d4cf" strokeWidth="1.5" />
        <text x="170" y="206" textAnchor="middle" style={{ font: "11px system-ui", fill: "#b32f30" }}>← פגיעה</text>
        <text x="450" y="206" textAnchor="middle" style={{ font: "11px system-ui", fill: "#0b6b4d" }}>יתרון →</text>
        {tasks.map((t, j) => {
          const y = 22 + j * 34, on = j === i, w = 110;
          return (
            <g key={t.n} style={{ cursor: "pointer" }} onClick={() => setI(j)}>
              <rect x={t.dir < 0 ? 310 - w : 310} y={y} width={w} height="20" rx="5" fill={t.dir < 0 ? (on ? "#ec4647" : "#f5aeae") : (on ? "#0b8a63" : "#9bd2bd")} />
              <foreignObject x={t.dir < 0 ? 310 : 100} y={y - 2} width="200" height="24"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: `${on ? "600 " : ""}12px system-ui`, color: "#455650", textAlign: t.dir < 0 ? "left" : "right", padding: "2px 10px" }}>{t.n}</div></foreignObject>
            </g>
          );
        })}
      </Fig>
      <Stats items={[["המקור", tasks[i].src], ["הכיוון", tasks[i].dir < 0 ? "פגיעה" : "יתרון", tasks[i].dir < 0 ? "warn" : "good"]]} />
      <Note>
        <strong>למה זה חשוב לוויכוח האטיולוגי: </strong>המודל הסוציו-קוגניטיבי נשען בדיוק על חצי התמונה השמאלי —
        קשיי קשב וזיכרון שמייצרים נטייה לדווח על טראומה שלא בהכרח התרחשה.
        הצד הימני מראה שאין כאן פשוט "תפקוד ירוד", אלא דפוס מובחן של חלוקת קשב.
      </Note>
    </>
  );
}

export const CONS_ETIO_WIDGETS = {
  effectsize: EffectSize, ozer: Ozer, janetline: JanetLine,
  memtypes: MemTypes, dissmodels: DissModels, disscog: DissCog
};
