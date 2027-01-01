import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Slider, Stats, C } from "./labKit";

/* Shared drawing helpers. Hebrew never goes in a bare <text>: it reverses.
   Every Hebrew label below sits inside a <foreignObject> with dir="rtl". */
export const Fig = ({ label, children, height = 240, w = 620 }) => (
  <div className="ilab-fig">
    <svg viewBox={`0 0 ${w} ${height}`} role="img" aria-label={label} direction="ltr" style={{ width: "100%", height: "auto" }}>
      {children}
    </svg>
  </div>
);
export const HeText = ({ x, y, w, h, children, size = 13, weight = 400, color = "#2a4338", align = "center" }) => (
  <foreignObject x={x} y={y} width={w} height={h}>
    <div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{
      width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: align,
      fontFamily: "inherit", fontSize: `${size}px`, fontWeight: weight, color, lineHeight: 1.35, textAlign: align === "center" ? "center" : "right"
    }}>{children}</div>
  </foreignObject>
);
export const Quote = ({ children, cite }) => (
  <blockquote className="bud-quote">{children}{cite && <cite>{cite}</cite>}</blockquote>
);
export const Picker = ({ options, value, onChange }) => (
  <div className="glab-actions">
    {options.map(o => (
      <button key={o.value} type="button" className={`glab-btn${value === o.value ? " bud-pick" : ""}`} onClick={() => onChange(o.value)}>
        {o.label}
      </button>
    ))}
  </div>
);

/* ================================================================ 1. The Indian thought-world timeline */
const ERAS = [
  {
    k: "veda", label: "הוודות", years: "1500–1000 לפנה״ס", x: 0.08,
    head: "הפלישות האריות והתרבות הוודית",
    body: "קבוצות דוברות סנסקריט נעות אל צפון הודו ומביאות איתן אוסף המנונות — הוודות. העולם הדתי מאורגן סביב ריטואל וקורבן: טקס שנערך כהלכה מחזיק את הסדר הקוסמי ומשיג טובין קונקרטיים — גשם, בנים, בקר, אריכות ימים.",
    key: ["ריטואל וקורבן כמנגנון המרכזי", "ריבוד חברתי, הברהמינים כמומחי הטקס", "אין עדיין שאלה על שחרור מן הקיום"]
  },
  {
    k: "brahmana", label: "הברהמנות", years: "1000–800 לפנה״ס", x: 0.3,
    head: "ספרות הפרשנות לטקס",
    body: "טקסטים שמסבירים את הטקס ומפרשים את משמעותו. כאן הקורבן עצמו הופך למושא עיון: לא רק מה עושים, אלא מה הטקס אומר על היחס בין האדם, הקוסמוס והאלים. שתפאתה ברהמנה 1.1.2 היא דוגמה לסוג הקריאה הזה.",
    key: ["הטקס הופך למושא של הסבר", "ראשית הפשטה: מבנה במקום פעולה בלבד"]
  },
  {
    k: "upanishad", label: "האופנישדות", years: "800–500 לפנה״ס", x: 0.54,
    head: "ה״מהפכה״ האופנישדית",
    body: "מרכז הכובד עובר מן הטקס החיצוני אל הידיעה הפנימית. אטמן (העצמי) וברהמן (יסוד היקום) מזוהים זה עם זה, והידיעה של הזהות הזו היא עצמה השחרור. כאן נכנסים לראשונה המושגים קארמה, סמסרה ומוקשה.",
    key: ["אטמן = ברהמן", "קארמה: מעשה שמוליד תוצאה", "סמסרה: מעגל הלידות", "מוקשה: שחרור מן המעגל"]
  },
  {
    k: "sramana", label: "תנועות השרמנה", years: "600–400 לפנה״ס", x: 0.78,
    head: "הפורשים (śramaṇa) והסגפנות",
    body: "אנשים שפורשים מן החיים החברתיים ומחפשים שחרור בדרכים של סגפנות (טאפס), מדיטציה ומשמעת. זו הסביבה שממנה יוצא סידהארתה גאוטמה, ובה גם הג׳יינים ואסכולות נוספות. הוויכוח כבר אינו על טקס נכון אלא על מהי דרך השחרור.",
    key: ["פרישה מן המסגרת החברתית", "טאפס — חום, מאמץ, סיגוף", "מדיטציה ככלי ידיעה", "ריבוי אסכולות מתחרות"]
  },
  {
    k: "buddha", label: "הבודהה", years: "563/480–483/400 לפנה״ס", x: 0.95,
    head: "סידהארתה גאוטמה, שאקיה־מוני",
    body: "יוצא מתוך עולם השרמנה, מנסה סגפנות קיצונית, דוחה אותה, ומציע דרך אמצע. הוא לוקח מן האופנישדות את קארמה, סמסרה ומוקשה — אבל דוחה במפורש את האטמן, ובכך הופך את כל המערכת לשאלה חדשה.",
    key: ["מקבל: קארמה, סמסרה, שחרור", "דוחה: אטמן כעצמי קבוע", "דוחה: סגפנות קיצונית", "מציע: דרך אמצע"]
  }
];

export function VedicTime() {
  const [k, setK] = useState("upanishad");
  const e = ERAS.find(x => x.k === k);
  const W = 620, y0 = 64;
  return (
    <>
      <p className="glab-lead">
        הבודהיזם לא נולד בחלל ריק. לחצי על תחנה בציר כדי לראות מה היה שם לפני הבודהה, ומה הוא קיבל וממה הוא נפרד.
      </p>
      <Fig label="ציר הזמן של עולם המחשבה ההודי" height={132}>
        <line x1="28" y1={y0} x2={W - 28} y2={y0} stroke="#d9cfc0" strokeWidth="4" strokeLinecap="round" />
        {ERAS.map(x => {
          const cx = 34 + x.x * (W - 72);
          const on = x.k === k;
          return (
            <g key={x.k} onClick={() => setK(x.k)} style={{ cursor: "pointer" }}>
              <circle cx={cx} cy={y0} r={on ? 12 : 8} fill={on ? "#b07d3a" : "#fff"} stroke="#b07d3a" strokeWidth="2.5" />
              <HeText x={cx - 56} y={on ? 14 : 20} w={112} h={34} size={on ? 13 : 12} weight={on ? 700 : 500} color={on ? "#8a5a1c" : "#6b6257"}>{x.label}</HeText>
              <HeText x={cx - 58} y={y0 + 16} w={116} h={30} size={11} color="#8a7a62">{x.years}</HeText>
            </g>
          );
        })}
      </Fig>
      <Note tone="good"><strong>{e.head}</strong> — {e.body}</Note>
      <ul className="bud-list">{e.key.map((s, i) => <li key={i}>{s}</li>)}</ul>
    </>
  );
}

/* ================================================================ 2. Atman / Brahman and what the Buddha kept */
const KEEP = [
  { k: "karma", label: "קארמה", up: "מעשה מוסרי טעון שמוליד תוצאה בעתיד, גם מעבר לחיים האלה.", bu: "נשמר, אבל מוגדר מחדש: מה שטעון מוסרית הוא הכוונה (cetanā), לא הטקס ולא המעמד.", keep: true },
  { k: "samsara", label: "סמסרה", up: "מעגל אינסופי של לידה, מוות ולידה מחדש, שאליו כפוף כל יצור.", bu: "נשמר כמצב הבעיה: הסמסרה היא ההקשר שבתוכו הסבל צריך הסבר ופתרון.", keep: true },
  { k: "moksha", label: "מוקשה / נירוונה", up: "שחרור מן המעגל, המושג כידיעה של זהות האטמן והברהמן.", bu: "נשמר כיעד, אבל מוגדר מחדש: כיבוי ההשתוקקות, השנאה והאשליה — לא איחוד עם יסוד קוסמי.", keep: true },
  { k: "atman", label: "אטמן", up: "עצמי יציב, נפרד וקבוע, שהוא למעשה זהה לברהמן — יסוד היקום. ״אתה הוא זה״ (tat tvam asi).", bu: "נדחה. אנאטמן: אין לאתר עצמי יציב, נפרד וקבוע — לא בתוך המצרפים ולא מחוצה להם.", keep: false },
  { k: "ritual", label: "טקס וקורבן", up: "הטקס שנערך כהלכה הוא המנגנון שמשיג תוצאות ומחזיק את הסדר.", bu: "נדחה כדרך לשחרור. ״היאחזות בכללים ובנדרים״ היא אחד מארבעת סוגי ההיאחזות.", keep: false }
];

export function AtmanKeep() {
  const [k, setK] = useState("atman");
  const it = KEEP.find(x => x.k === k);
  return (
    <>
      <p className="glab-lead">
        הבודהה לא המציא מערכת חדשה מאפס: הוא ירש אוצר מילים ושינה בו בדיוק נקודה אחת. לחצי על מושג כדי לראות מה הוא
        אומר באופנישדות, ומה קורה לו אצל הבודהה.
      </p>
      <Picker options={KEEP.map(x => ({ value: x.k, label: x.label }))} value={k} onChange={setK} />
      <table className="bud-table">
        <thead><tr><th>מקור</th><th>מה נאמר</th></tr></thead>
        <tbody>
          <tr><th>באופנישדות</th><td>{it.up}</td></tr>
          <tr><th>אצל הבודהה</th><td>{it.bu}</td></tr>
        </tbody>
      </table>
      <Note tone={it.keep ? "good" : "warn"}>
        {it.keep ? "נשמר ומוגדר מחדש." : "נדחה — וזו נקודת הפרידה."}{" "}
        {it.k === "atman" && "ההבדל הזה הוא מה שהופך את כל שאר המערכת לבעיה חדשה: אם אין אטמן, מי נולד מחדש, ומי משתחרר?"}
      </Note>
      <Quote cite="צ׳האנדוגיה אופנישד, משל עץ הבאניאן (מצגת שיעור 4)">
        אודאלקה מבקש מבנו לשבור פרי באניאן, ואז לשבור את הגרעין שבתוכו. ״מה אתה רואה שם?״ — ״כלום, אבא״.
        ״בני, יש מהות דקה שאינך תופס, ודרכה מתקיים עץ הבאניאן העצום. זו האמת, זה העצמי, ואתה, שווטקטו, הוא זה.״
      </Quote>
    </>
  );
}

/* ================================================================ 3. Transmission of Buddhism */
const ROUTES = [
  { k: "lanka", label: "סרי לנקה", when: "המאה ה-3 לפנה״ס", school: "תרוודה", path: "M 300 150 L 286 196", tip: [282, 200] },
  { k: "sea", label: "בורמה, תאילנד, קמבודיה", when: "המאות 1–6 לספירה", school: "תרוודה", path: "M 306 146 Q 360 176 402 178", tip: [406, 178] },
  { k: "centasia", label: "מרכז אסיה", when: "המאה ה-1 לספירה", school: "מהאיאנה", path: "M 292 128 Q 300 86 350 74", tip: [354, 74] },
  { k: "china", label: "סין", when: "המאות 1–2 לספירה", school: "מהאיאנה", path: "M 352 74 Q 420 62 458 86", tip: [462, 88] },
  { k: "tibet", label: "טיבט", when: "המאות 6–7 לספירה", school: "מהאיאנה / טנטרה", path: "M 318 112 Q 360 102 392 110", tip: [396, 110] },
  { k: "korea", label: "קוריאה", when: "המאות 4–5 לספירה", school: "מהאיאנה", path: "M 462 88 Q 500 70 520 66", tip: [524, 66] },
  { k: "japan", label: "יפן", when: "המאה ה-6 לספירה (בערך 520–550)", school: "מהאיאנה", path: "M 522 68 Q 552 76 566 92", tip: [570, 94] }
];

export function SpreadMap() {
  const [k, setK] = useState("lanka");
  const it = ROUTES.find(x => x.k === k);
  return (
    <>
      <p className="glab-lead">
        ״בודהיזם״ אינו דבר אחד. לחצי על יעד כדי לראות מתי הגיע לשם הבודהיזם ובאיזה ענף. המפה סכמטית — היא נועדה
        לסדר את הכיוונים והתאריכים, לא לשמש מפה גיאוגרפית מדויקת.
      </p>
      <Picker options={ROUTES.map(x => ({ value: x.k, label: x.label }))} value={k} onChange={setK} />
      <Fig label="התפשטות הבודהיזם מהודו אל אסיה" height={230}>
        <rect x="14" y="14" width="592" height="202" rx="12" fill="#f6f2ea" />
        <path d="M 250 96 L 268 76 L 330 72 L 372 96 L 392 120 L 360 160 L 318 186 L 286 174 L 262 140 Z" fill="#e3d9c6" stroke="#cfc2a8" strokeWidth="1.5" />
        <HeText x={282} y={118} w={70} h={20} size={12} weight={700} color="#7a6b4e">הודו</HeText>
        <circle cx="300" cy="148" r="5" fill="#b07d3a" />
        <HeText x={250} y={152} w={100} h={18} size={10.5} color="#8a7a62" align="flex-end">בודהה גאיה</HeText>
        {ROUTES.map(r => (
          <g key={r.k} onClick={() => setK(r.k)} style={{ cursor: "pointer" }}>
            <path d={r.path} fill="none" stroke={r.k === k ? "#b07d3a" : "#c9bda6"} strokeWidth={r.k === k ? 3.2 : 2} strokeLinecap="round" />
            <circle cx={r.tip[0]} cy={r.tip[1]} r={r.k === k ? 7 : 5} fill={r.school === "תרוודה" ? "#6aa84f" : "#8265ae"} opacity={r.k === k ? 1 : 0.55} />
          </g>
        ))}
        <circle cx="34" cy="198" r="5" fill="#6aa84f" /><HeText x={44} y={188} w={90} h={20} size={11} color="#4a5a44" align="flex-end">תרוודה</HeText>
        <circle cx="146" cy="198" r="5" fill="#8265ae" /><HeText x={156} y={188} w={90} h={20} size={11} color="#5b4580" align="flex-end">מהאיאנה</HeText>
      </Fig>
      <Note tone="good"><strong>{it.label}</strong> — {it.when}. הענף שהגיע לשם: {it.school}.</Note>
      <Note>
        המסקנה הלימודית: כשאומרים ״הבודהיזם גורס ש...״ כדאי לשאול מיד — איזה בודהיזם, של איזו תקופה, ובאיזו שפה.
        אותה מסורת מניבה בתרוודה הסרי־לנקאית ובזן היפני טקסטים, פרקטיקות ומושגים שונים מאוד זה מזה.
      </Note>
    </>
  );
}

/* ================================================================ 4. Eurocentrism: is this philosophy? */
const EURO = [
  {
    k: "sote", q: "״זו סוטריולוגיה, לא פילוסופיה — המטרה היא גאולה ולא אמת.״",
    a: "גם אצל אפלטון, אצל הסטואים ואצל שפינוזה הפילוסופיה נועדה לשנות את מי שעוסק בה. התכלית המעשית אינה פוסלת את הטיעון: השאלה היא אם מוצגים כאן מושגים, הנמקות והנחות שאפשר לבחון — והבודהיזם אכן מציע אותם."
  },
  {
    k: "faith", q: "״זו דת, והיא נשענת על אמונה ולא על נימוק.״",
    a: "סוטרת הקאלאמה אומרת במפורש לא ללכת אחר מסורת, כתב, היקש או סמכות המורה בלבד. ובכיוון ההפוך: גם במסורת הבודהיסטית יש שראדהא — אמון — אבל כעניין של לב, כתנאי שמאפשר לבחון, לא כתחליף לבחינה."
  },
  {
    k: "trans", q: "״זה מבוסס על חוויות מדיטטיביות שאי אפשר לבדוק מבחוץ.״",
    a: "גם כאן אפשר לשאול שאלה פילוסופית רגילה: מה בדיוק נטען, איזה תיאור ניתן לחוויה, ואילו מסקנות מוסקות ממנה. הפדגוגיה הקונטמפלטיבית מציעה לשלב גוף ראשון עם גוף שלישי — לא להחליף ביניהם."
  },
  {
    k: "euro", q: "״פילוסופיה התחילה ביוון.״",
    a: "זו הנחה היסטורית, לא מסקנה. היא מגדירה ״פילוסופיה״ דרך דוגמה אחת ואז מוצאת שרק היא מתאימה. הקורס מציע לבדוק את הטקסטים עצמם: אם יש בהם מושגים מוגדרים, טיעונים, חילוקי דעות והפרכות — זהו דיון פילוסופי."
  }
];

export function EuroCheck() {
  const [open, setOpen] = useState({});
  return (
    <>
      <p className="glab-lead">
        ארבע התנגדויות נפוצות לשאלה ״האם בודהיזם הוא פילוסופיה?״. לחצי על כל אחת כדי לראות את התשובה שהקורס מציע.
      </p>
      {EURO.map(e => (
        <div key={e.k} style={{ marginTop: 10 }}>
          <button type="button" className={`glab-btn${open[e.k] ? " bud-pick" : ""}`} style={{ width: "100%", textAlign: "right" }}
            onClick={() => setOpen(o => ({ ...o, [e.k]: !o[e.k] }))}>{e.q}</button>
          {open[e.k] && <Note tone="good">{e.a}</Note>}
        </div>
      ))}
      <Note>
        שימי לב שאף אחת מן התשובות אינה ״כן, זו פילוסופיה, סוף הדיון״. התשובה היא תמיד: הנה קריטריון שאפשר לבדוק לפיו,
        ובואי נבדוק את הטקסט.
      </Note>
    </>
  );
}

/* ================================================================ 5. The Buddha's life and the middle way */
const LIFE = [
  { t: 0, label: "הארמון", head: "חיי עושר מוגנים", body: "המסורת מתארת נסיך שגודל בבידוד מוחלט מכל מראה של סבל. זהו קצה אחד: חיי חולין והנאות חושים." },
  { t: 1, label: "ארבעת המראות", head: "זקן, חולה, מת, פורש", body: "ביציאה מן הארמון הוא רואה לראשונה זִקנה, מחלה ומוות — ואז פורש. שלושת הראשונים הם הבעיה; הרביעי הוא הרמז לכך שייתכן שיש דרך." },
  { t: 2, label: "הפרישה", head: "יציאה אל עולם השרמנה", body: "הוא עוזב בית, מעמד ומשפחה ולומד אצל מורי מדיטציה. הוא מגיע אצלם להישגים גבוהים — ומגלה שהם אינם פותרים את הבעיה." },
  { t: 3, label: "הסגפנות", head: "שש שנים של סיגוף קיצוני", body: "צום, עצירת נשימה, הכנעת הגוף. זהו הקצה השני. המסורת מתארת גוף שנשחק עד העצם — ותודעה שאינה מסוגלת עוד לעבוד." },
  { t: 4, label: "דרך האמצע", head: "לאכול, להתיישב, לחקור", body: "הוא מקבל מזון, יושב תחת העץ, ומתרגל מתוך גוף שמסוגל. דרך האמצע אינה פשרה נוחה: היא התנאי שמאפשר חקירה." },
  { t: 5, label: "ההתעוררות", head: "בודהה — ״מי שהתעורר״", body: "המסורת מתארת לילה של תובנה, ובו גם העימות עם מארה. התוצאה מנוסחת כארבע האמיתות, שיילמדו בפארק הצבאים." }
];

export function BuddhaLife() {
  const [i, setI] = useState(4);
  const s = LIFE[i];
  const extreme = i <= 1 ? "indulge" : i === 3 ? "ascetic" : "middle";
  return (
    <>
      <p className="glab-lead">
        הזיזי את הסמן לאורך הביוגרפיה. שימי לב לצורת הקשת: הסיפור נע מקצה אחד (הנאה) אל הקצה השני (סיגוף), ורק
        מהמרכז נפתחת ההתעוררות. זו אינה רק ביוגרפיה — זו הדגמה של <strong>דרך האמצע</strong> כטענה.
      </p>
      <Slider label="שלב בחיי הבודהה" value={i} min={0} max={5} onChange={setI} show={LIFE[i].label} />
      <Fig label="דרך האמצע בין סגפנות לחיי חולין" height={180}>
        <rect x="24" y="110" width="572" height="14" rx="7" fill="#efe7d8" />
        <rect x="24" y="110" width="150" height="14" rx="7" fill="#f3d6c0" />
        <rect x="446" y="110" width="150" height="14" rx="7" fill="#d8d3ea" />
        <rect x="248" y="106" width="124" height="22" rx="11" fill="#dcead3" />
        <HeText x={24} y={128} w={150} h={26} size={11.5} color="#9a6a45">חיי חולין והנאות</HeText>
        <HeText x={248} y={128} w={124} h={26} size={11.5} weight={700} color="#4a7a44">דרך האמצע</HeText>
        <HeText x={446} y={128} w={150} h={26} size={11.5} color="#5b4580">סגפנות קיצונית</HeText>
        {LIFE.map((p, j) => {
          const cx = 52 + (p.t / 5) * 516;
          const cy = 110 - Math.sin((p.t / 5) * Math.PI) * 0 - (j === i ? 0 : 0);
          return <circle key={j} cx={cx} cy={cy + 7} r={j === i ? 10 : 5} fill={j === i ? "#b07d3a" : "#cfc2a8"} stroke="#fff" strokeWidth="2" />;
        })}
        <HeText x={160} y={20} w={300} h={34} size={14} weight={700} color="#8a5a1c">{s.head}</HeText>
        <HeText x={60} y={52} w={500} h={52} size={12.5} color="#3a4a40">{s.body}</HeText>
      </Fig>
      <Stats items={[["שלב", s.label], ["מיקום על הציר", extreme === "middle" ? "אמצע" : extreme === "ascetic" ? "קצה הסיגוף" : "קצה ההנאה", extreme === "middle" ? "good" : "warn"]]} />
      <Note>
        הבודהה כמשל: הוא שיא הפוטנציאל האנושי ואינו ״על־אנושי״; הוא תוצר של תהליך ארוך ולא של נס; והוא חוקר שגילה
        אמיתות אוניברסליות — כלומר דברים שהיו נכונים גם לפניו, ושכל אדם יכול לגלות בעצמו.
      </Note>
    </>
  );
}

/* ================================================================ 6. Four noble truths: the medical model */
const MED = [
  { k: "dx", step: "1. אבחנה (דיאגנוזה)", truth: "האמת הראשונה: דוקהה", med: "הרופא מזהה שיש מחלה ומתאר את הסימפטומים.", bud: "יש דוקהה. לידה, זִקנה, מוות, צער, כאב, מצוקה; שהות במחיצת הבלתי נעים, פרידה מן הנעים, אי־קבלת מה שמשתוקקים לו. בקיצור: חמשת מצרפי ההיאחזות הם סבל." },
  { k: "etio", step: "2. סיבת המחלה (אטיולוגיה)", truth: "האמת השנייה: טרישנא", med: "הרופא מזהה את הגורם, לא רק את הסימפטום.", bud: "מקור הסבל הוא הצמא (tṛṣṇā): הצמא להתהוות חוזרת ונשנית, הכרוך בהנאה ובהשתוקקות. שלושה סוגים: צמא להנאות חושים, צמא לקיום, וצמא לאי־קיום." },
  { k: "prog", step: "3. הצפי למחלה (פרוגנוזה)", truth: "האמת השלישית: נירוונה", med: "אפשר להחלים. בלי הקביעה הזו אין טעם בטיפול.", bud: "דעיכתו והפסקתו המוחלטת של הצמא הזה, ויתור עליו, נטישה שלו, שחרור שלו. הטענה אינה שהסבל יפחת — אלא שסיבתו יכולה להיפסק." },
  { k: "rx", step: "4. דרכי הטיפול", truth: "האמת הרביעית: הדרך", med: "הרופא רושם טיפול מעשי, לא רק אבחנה.", bud: "הדרך האצילה בת שמונת האיברים: השקפה נכונה, כוונה נכונה, דיבור נכון, מעשה נכון, פרנסה נכונה, מאמץ נכון, תשומת לב נכונה וריכוז נכון." }
];

export function FourTruths() {
  const [k, setK] = useState("dx");
  const it = MED.find(x => x.k === k);
  return (
    <>
      <p className="glab-lead">
        ארבע האמיתות בנויות כמו אבחון רפואי, וזו אינה אנלוגיה מקרית: היא מסבירה למה זו ״תורה שבסיסה פרקטי״.
        לחצי על שלב כדי להשוות בין המהלך הרפואי למהלך הבודהיסטי.
      </p>
      <Picker options={MED.map(x => ({ value: x.k, label: x.step }))} value={k} onChange={setK} />
      <table className="bud-table">
        <thead><tr><th>ההקבלה</th><th>התוכן</th></tr></thead>
        <tbody>
          <tr><th>במודל הרפואי</th><td>{it.med}</td></tr>
          <tr><th>{it.truth}</th><td>{it.bud}</td></tr>
        </tbody>
      </table>
      <Note>
        שימי לב לסדר: אבחנה, סיבה, אפשרות ריפוי, טיפול. אם מדלגים על האמת השלישית, הראשונה נשמעת כפסימיות;
        אם מדלגים על הרביעית, השלישית נשמעת כהבטחה ריקה. ארבעתן הן מהלך אחד.
      </Note>
    </>
  );
}

/* ================================================================ 7. The three-round, twelve-permutation wheel */
const ROUNDS = [
  { k: "what", label: "סיבוב 1: מהי האמת", verb: "״זוהי האמת הנאצלה בדבר...״", note: "ידיעה שהאמת קיימת ומה תוכנה." },
  { k: "task", label: "סיבוב 2: מה יש לעשות בה", verb: "״יש ל...״", note: "ידיעה של המשימה שכל אמת מטילה." },
  { k: "done", label: "סיבוב 3: המשימה הושלמה", verb: "״כבר...״", note: "ידיעה שהמשימה בוצעה בפועל." }
];
const TASKS = {
  dukkha: ["זוהי האמת בדבר הסבל", "יש להבין את הסבל", "הסבל הובן"],
  origin: ["זוהי האמת בדבר מקור הסבל", "יש לנטוש את ההשתוקקות", "ההשתוקקות ננטשה"],
  cess: ["זוהי האמת בדבר הפסקת הסבל", "יש להגשים את ההפסקה", "ההפסקה הוגשמה"],
  path: ["זוהי האמת בדבר הדרך", "יש לפתח את הדרך", "הדרך פותחה"]
};
const TNAMES = [["dukkha", "דוקהה"], ["origin", "מקור"], ["cess", "הפסקה"], ["path", "דרך"]];

export function WheelTwelve() {
  const [cell, setCell] = useState(["dukkha", 0]);
  const [tk, ri] = cell;
  return (
    <>
      <p className="glab-lead">
        הסוטרה הראשונה אינה מונה ארבע אמיתות אלא <strong>שתים־עשרה</strong>: ארבע אמיתות כפול שלושה סיבובים של ידיעה.
        זה מה שנקרא ״גלגל הדהמה״. לחצי על תא בטבלה.
      </p>
      <table className="bud-table">
        <thead><tr><th>האמת</th>{ROUNDS.map(r => <th key={r.k}>{r.label}</th>)}</tr></thead>
        <tbody>
          {TNAMES.map(([key, name]) => (
            <tr key={key}>
              <th>{name}</th>
              {[0, 1, 2].map(j => (
                <td key={j} onClick={() => setCell([key, j])} style={{ cursor: "pointer", background: tk === key && ri === j ? "#faf0df" : undefined, fontWeight: tk === key && ri === j ? 700 : 400 }}>
                  {TASKS[key][j]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Note tone="good">
        <strong>{ROUNDS[ri].label}</strong> — {ROUNDS[ri].note} בתא שבחרת: ״{TASKS[tk][ri]}״.
      </Note>
      <Quote cite="דהמה־צ׳אקה־פאוואטנה סוטה, SN 56:11, תרגום תאניסארו בהיקהו">
        ״וכל עוד זה — הידע והראייה שלי בשלושה סיבובים ושתים־עשרה תמורות ביחס לארבע האמיתות הנאצלות כפי שהן —
        לא היה טהור, לא טענתי שהתעוררתי התעוררות שלמה... אבל ברגע שזה היה טהור באמת, אז טענתי זאת.״
      </Quote>
      <Note>
        המבנה הזה מסביר משהו חשוב: לדעת מהי האמת הראשונה אינו אותו דבר כמו להבין את הסבל, ולהבין אותו אינו אותו דבר
        כמו לסיים את המשימה. הידיעה הפילוסופית והתרגול אינם שני נושאים נפרדים — הם שלושה סיבובים של אותו גלגל.
      </Note>
    </>
  );
}

/* ================================================================ 8. Three kinds of dukkha */
const DUK = [
  { k: "pain", label: "כאב (dukkha-dukkha)", what: "הסבל הגלוי: כאב פיזי, צער, אובדן, מחלה.", ex: "כאב ראש; הודעה שמישהו קרוב חלה; פחד לפני בחינה.", easy: "קל לזהות, וגם מי שאינו בודהיסט מסכים שזה סבל." },
  { k: "change", label: "שינוי (viparināma)", what: "הסבל שבתוך הנעים עצמו: כל דבר שאנחנו נהנים ממנו חולף, ודווקא משום שהוא נעים החלוף שלו כואב.", ex: "חופשה שנגמרת; ארוחה טובה שמסתיימת; שיחה טובה שנקטעת.", easy: "כאן כבר צריך להסתכל: הסבל אינו בכאב אלא בתנועה מן הנעים אל מה שאחריו." },
  { k: "cond", label: "תלות בנסיבות (saṅkhāra)", what: "הסבל שבעצם היות הדברים מורכבים ומותנים: שום מצב אינו עומד בזכות עצמו, וכל מצב נשען על תנאים שאינם בשליטתנו.", ex: "הרגשה של ״הכול בסדר, ובכל זאת משהו לא מונח״; חוסר שקט כללי; הצורך המתמיד לתחזק.", easy: "זו הרמה שדורשת את רוב העבודה העיונית, וזו גם זו שמחברת את האמת הראשונה לאניצ׳ה ולאנאטמן." }
];

export function ThreeDukkha() {
  const [k, setK] = useState("change");
  const it = DUK.find(x => x.k === k);
  return (
    <>
      <p className="glab-lead">
        ״דוקהה״ אינה רק ״סבל״. גתין מתרגם גם ״אי־נחת״, והמסורת מונה שלוש רמות. לחצי על רמה.
      </p>
      <Picker options={DUK.map(x => ({ value: x.k, label: x.label }))} value={k} onChange={setK} />
      <Fig label="שלוש רמות של דוקהה" height={112}>
        {DUK.map((d, j) => {
          const x = 24 + j * 196, on = d.k === k;
          return (
            <g key={d.k} onClick={() => setK(d.k)} style={{ cursor: "pointer" }}>
              <rect x={x} y={20} width={180} height={70} rx={12} fill={on ? "#b07d3a" : "#f6f2ea"} stroke={on ? "#b07d3a" : "#e0d6c4"} strokeWidth="2" />
              <HeText x={x + 8} y={28} w={164} h={54} size={12.5} weight={on ? 700 : 500} color={on ? "#fff" : "#6b6257"}>{d.label}</HeText>
            </g>
          );
        })}
      </Fig>
      <Note tone="good">{it.what}</Note>
      <Note><strong>דוגמאות:</strong> {it.ex}</Note>
      <Note tone="warn">{it.easy}</Note>
    </>
  );
}

/* ================================================================ 9. Craving: four clingings, three poisons */
const CLING = [
  { k: "obj", label: "היאחזות באובייקטים", body: "היצמדות לדברים, לאנשים ולחוויות נעימות, ורצון שיישארו.", ex: "לרענן שוב ושוב מסך בציפייה להודעה." },
  { k: "view", label: "היאחזות בהשקפות", body: "היצמדות לדעות ולתפיסות עולם כאילו הן אני. ויכוח הופך לאיום.", ex: "להרגיש נעלבת כשמישהו חולק על דעה שלך." },
  { k: "rule", label: "היאחזות בכללים ובנדרים", body: "אמונה שקיום כלל או טקס כשלעצמו משחרר. זו בדיוק ההסתייגות מן הריטואל הוודי.", ex: "לדקדק בשגרת תרגול ולחוש כישלון מוסרי כשהיא מופרת." },
  { k: "self", label: "היאחזות בעצמי", body: "הנחת היסוד שיש כאן ״אני״ יציב שצריך להגן עליו, לבסס ולהאדיר.", ex: "לקרוא ביקורת על עבודה כביקורת על מי שאת." }
];
const POISON = [
  { k: "raga", label: "תשוקה (rāga)", body: "המשיכה אל הנעים: לקרב, להחזיק, לקבל עוד.", color: "#c0504d" },
  { k: "dvesa", label: "סלידה ושנאה (dveṣa)", body: "הדחייה של הלא־נעים: להרחיק, להיפטר, לתקוף.", color: "#4b7fb5" },
  { k: "moha", label: "בורות או אשלייה (moha)", body: "אי־ראייה של הדברים כפי שהם. זו השורש: היא זו שמייצרת את שני האחרים.", color: "#6aa84f" }
];

export function CravingLab() {
  const [v, setV] = useState("cling");
  return (
    <>
      <p className="glab-lead">
        האמת השנייה ממפה את מקור הסבל בשתי דרכים משלימות: לפי <strong>מה</strong> נאחזים (ארבעה סוגים) ולפי
        <strong> איזה כוח</strong> פועל (שלושה מזהמים).
      </p>
      <Seg label="תצוגה" options={[{ value: "cling", label: "ארבעה סוגי היאחזות" }, { value: "poison", label: "שלושת המזהמים" }]} value={v} onChange={setV} />
      {v === "cling" ? (
        <table className="bud-table">
          <thead><tr><th>סוג</th><th>מה זה</th><th>דוגמה יומיומית</th></tr></thead>
          <tbody>{CLING.map(c => <tr key={c.k}><th>{c.label}</th><td>{c.body}</td><td>{c.ex}</td></tr>)}</tbody>
        </table>
      ) : (
        <>
          <Fig label="שלושת המזהמים" height={150}>
            {POISON.map((p, j) => {
              const cx = 140 + j * 170;
              return (
                <g key={p.k}>
                  <circle cx={cx} cy={62} r={j === 2 ? 44 : 36} fill={p.color} opacity={j === 2 ? 0.28 : 0.2} stroke={p.color} strokeWidth="2.5" />
                  <HeText x={cx - 62} y={40} w={124} h={44} size={12} weight={700} color={p.color}>{p.label}</HeText>
                </g>
              );
            })}
            <HeText x={60} y={112} w={500} h={28} size={12} color="#6b6257">הבורות היא הגדולה: התשוקה והסלידה נשענות עליה</HeText>
          </Fig>
          <ul className="bud-list">{POISON.map(p => <li key={p.k}><strong>{p.label}:</strong> {p.body}</li>)}</ul>
        </>
      )}
      <Quote cite="שירת האמת השנייה, גתין 2014, עמ׳ 82 (מצגת שיעור 3)">
        ״זוהי האמת האצילה בדבר מקורו של הסבל: הצמא להתהוות חוזרת ונשנית, הכרוך בהנאה ובהשתוקקות, ומתענג פעם על
        דבר זה ופעם על דבר אחר, כלומר הצמא לאובייקטים של הנאות החושים, הצמא לקיום והצמא לאי־קיום.״
      </Quote>
    </>
  );
}

/* ================================================================ 10. Eightfold path grouped */
const PATH = [
  { k: "view", n: 1, label: "השקפה נכונה", group: "חוכמה", body: "להבין את ארבע האמיתות ואת ההתהוות המותנית — לא כאמונה אלא כהבנה שמכוונת את המבט." },
  { k: "intent", n: 2, label: "כוונה נכונה", group: "חוכמה", body: "כוונה של אי־היאחזות (alobha), של אי־פגיעה ושל אהבה חברית (mettā)." },
  { k: "speech", n: 3, label: "דיבור נכון", group: "מוסר", body: "להימנע משקר, מדיבור פוגעני, מרכילות ומפטפוט ריק." },
  { k: "action", n: 4, label: "מעשה נכון", group: "מוסר", body: "להימנע מנטילת חיים, מלקיחת מה שלא ניתן ומהתנהגות מינית פוגעת." },
  { k: "liv", n: 5, label: "פרנסה נכונה", group: "מוסר", body: "להתפרנס באופן שאינו מבוסס על פגיעה באחרים." },
  { k: "effort", n: 6, label: "מאמץ נכון", group: "ריכוז", body: "למנוע מצבים לא־מיטיבים שטרם עלו, לנטוש כאלה שעלו, לטפח מיטיבים ולשמר אותם." },
  { k: "mind", n: 7, label: "תשומת לב נכונה", group: "ריכוז", body: "ארבעת המוקדים: גוף, תחושות, תודעה ותהליכים מנטליים." },
  { k: "conc", n: 8, label: "ריכוז נכון", group: "ריכוז", body: "סמאדהי — יציבות תודעתית, ובמסורת גם ארבע הג׳האנות." }
];
const GCOLOR = { "חוכמה": "#8265ae", "מוסר": "#6aa84f", "ריכוז": "#b07d3a" };

export function EightPath() {
  const [k, setK] = useState("view");
  const it = PATH.find(x => x.k === k);
  const R = 72, cx = 310, cy = 96;
  return (
    <>
      <p className="glab-lead">
        שמונת האיברים אינם רשימת מטלות לפי הסדר: הם נחלקים לשלושה אימונים שמזינים זה את זה. לחצי על חישור בגלגל.
      </p>
      <Fig label="גלגל הדרך בת שמונת האיברים" height={200}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="#e0d6c4" strokeWidth="14" />
        <circle cx={cx} cy={cy} r={28} fill="#faf4ea" stroke="#d9cfc0" strokeWidth="2" />
        <HeText x={cx - 28} y={cy - 14} w={56} h={28} size={11.5} weight={700} color="#8a5a1c">הדרך</HeText>
        {PATH.map((p, j) => {
          const a = (j / 8) * Math.PI * 2 - Math.PI / 2;
          const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
          const on = p.k === k;
          return (
            <g key={p.k} onClick={() => setK(p.k)} style={{ cursor: "pointer" }}>
              <line x1={cx + Math.cos(a) * 28} y1={cy + Math.sin(a) * 28} x2={x} y2={y} stroke={GCOLOR[p.group]} strokeWidth={on ? 3.5 : 2} opacity={on ? 1 : 0.5} />
              <circle cx={x} cy={y} r={on ? 11 : 8} fill={on ? GCOLOR[p.group] : "#fff"} stroke={GCOLOR[p.group]} strokeWidth="2.5" />
              <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill={on ? "#fff" : GCOLOR[p.group]}>{p.n}</text>
            </g>
          );
        })}
        {Object.entries(GCOLOR).map(([g, col], j) => (
          <g key={g}>
            <circle cx={470} cy={52 + j * 30} r={6} fill={col} />
            <HeText x={480} y={40 + j * 30} w={120} h={24} size={12} color={col} align="flex-end">{g}</HeText>
          </g>
        ))}
      </Fig>
      <Note tone="good"><strong>{it.n}. {it.label}</strong> (קבוצת {it.group}) — {it.body}</Note>
      <Note>
        שלוש המילים שהמצגת מציבה לצד הדרך הן אי־היאחזות (alobha), אהבה חברית (mettā) וחוכמה (prajñā) — כלומר
        ההיפוך הישיר של שלושת המזהמים.
      </Note>
    </>
  );
}

/* ================================================================ 11. Nirvana: three senses */
const NIRV = [
  { k: "ext", label: "כיבוי המזהמים", body: "המובן הראשון והמעשי: דעיכתם של ההשתוקקות, הסלידה והאשלייה. זהו מצב שאפשר להגיע אליו בחיים, וזהו מה שהופך אדם לארהט.", tone: "good" },
  { k: "final", label: "המצב הסופי שלאחר המוות", body: "המצב שבו נמצאים הבודהה והארהטים לאחר מותם. כאן הבודהה מסרב לענות: האם הטאתאגטה קיים, אינו קיים, שניהם או אף אחד מהם — זו אחת משאלות מאלונקיהפוטה שהוא מניח בצד.", tone: "warn" },
  { k: "uncond", label: "האובייקט הבלתי מותנה", body: "מה שנחווה ברגע ההתעוררות. המסורת מתארת אותו רק בשלילה: לא אדמה, לא מים, לא אש, לא רוח, לא בוא ולא לכת, בלי משען ובלי אובייקט.", tone: "" }
];

export function NirvanaLab() {
  const [k, setK] = useState("ext");
  const it = NIRV.find(x => x.k === k);
  return (
    <>
      <p className="glab-lead">
        ״נירוונה״ משמשת במצגת בשלושה מובנים שונים. בלבול ביניהם הוא מקור נפוץ לטעויות. לחצי על מובן.
      </p>
      <Picker options={NIRV.map(x => ({ value: x.k, label: x.label }))} value={k} onChange={setK} />
      <Note tone={it.tone || undefined}>{it.body}</Note>
      {k === "uncond" && (
        <Quote cite="מצגת שיעור 3, שקופית 35">
          ״יש, נזירים, תחום שבו אין אדמה, אין מים, אין אש, אין רוח, אין ספֵרה של חלל אינסופי, אין ספֵרה של אַיִן,
          אין ספֵרה של הכרה אינסופית, אין ספֵרה של לא־מודעות ולא אי־מודעות; אין עולם זה, אין עולם אחר, אין שמש או ירח.
          איני קורא לזה בוא או לכת, ולא עמידה; לא מיתה, ולא לידה מחדש; זה בלי משען, בלי התרחשות, בלי אובייקט.
          בדיוק זה הוא סוף הסבל.״
        </Quote>
      )}
      <Note>
        שימי לב לצורת הניסוח: כולה שלילות. זו אינה התחמקות אלא עמדה — כל תיאור חיובי היה הופך את הנירוונה לעוד
        אובייקט בתוך העולם המותנה, ובכך סותר את עצמו.
      </Note>
    </>
  );
}

/* ================================================================ 12. Malunkyaputta: the unanswered questions */
const MAL = [
  { q: "האם העולם נצחי או שאינו נצחי?", why: "שאלה קוסמולוגית. לכל תשובה יש מחיר מטאפיזי, ולשתיהן אין תוצאה מעשית לגבי הסבל." },
  { q: "האם העולם סופי או אינסופי?", why: "גם כאן: אין הבדל בפועל לגבי מה יש לעשות עכשיו." },
  { q: "האם הנשמה והגוף הם אותו הדבר, או שהנשמה דבר אחד והגוף דבר אחר?", why: "תשובה ״אותו דבר״ מובילה לחומרנות ולניהיליזם; ״דבר אחר״ מובילה לנצחנות. שתיהן קצוות שדרך האמצע דוחה." },
  { q: "לאחר המוות, האם הטאתאגטה קיים, אינו קיים, גם וגם, או לא זה ולא זה?", why: "זהו כבר catuṣkoṭi — ארבע הפינות. נגרג׳ונה ישתמש במבנה הזה עצמו כמנוף פילוסופי." }
];

export function Malunkya() {
  const [i, setI] = useState(null);
  return (
    <>
      <p className="glab-lead">
        מאלונקיהפוטה דורש מהבודהה תשובות לארבע שאלות, ומאיים לעזוב אם לא יקבל אותן. לחצי על שאלה כדי לראות למה
        היא מונחת בצד.
      </p>
      {MAL.map((m, j) => (
        <div key={j} style={{ marginTop: 8 }}>
          <button type="button" className={`glab-btn${i === j ? " bud-pick" : ""}`} style={{ width: "100%", textAlign: "right" }} onClick={() => setI(i === j ? null : j)}>
            {j + 1}. {m.q}
          </button>
          {i === j && <Note tone="good">{m.why}</Note>}
        </div>
      ))}
      <Quote cite="תשובת הבודהה, מצגת שיעור 3, שקופית 28">״כל שאני מתאר הוא סבל והפסקת הסבל.״</Quote>
      <Note tone="warn">
        טעות נפוצה: לקרוא את השתיקה הזו כ״לבודהיזם אין מטאפיזיקה״. הקריאה המדויקת יותר היא שהשאלות האלה אינן
        נושאות פרי מעשי, ושהן מנוסחות מתוך הנחה — שיש ישות יציבה שעליה הן נשאלות — שהבודהיזם דוחה ממילא.
      </Note>
    </>
  );
}

/* ================================================================ 13. Karma, samsara, moksha */
const REALMS = [
  { k: "deva", label: "עולם האלים", body: "עונג ממושך. דווקא משום כך קשה מאוד להתעורר שם: אין לחץ שמניע לחקור.", good: true },
  { k: "asura", label: "עולם הטיטאנים", body: "כוח ותחרות. קנאה מתמדת במי שנמצא מעל.", good: true },
  { k: "human", label: "העולם האנושי", body: "התמהיל של עונג וסבל. המסורת רואה בו את המצב המיטבי לתרגול — מספיק סבל כדי להניע, מספיק שקט כדי לעבוד.", good: true },
  { k: "animal", label: "עולם החיות", body: "בורות ופחד. פעולה מתוך דחף בלבד.", good: false },
  { k: "preta", label: "רוחות רעבות", body: "תשוקה שאינה ניתנת להשבעה: פה זעיר, בטן עצומה. דימוי ישיר של טרישנא.", good: false },
  { k: "hell", label: "הגיהינומות", body: "כאב חריף ומתמשך, שנובע מכעס ומשנאה.", good: false }
];

export function SamsaraWheel() {
  const [k, setK] = useState("human");
  const it = REALMS.find(x => x.k === k);
  const cx = 310, cy = 124, R = 96;
  return (
    <>
      <p className="glab-lead">
        שלושת המושגים האופנישדיים שהבודהיזם יירש: <strong>קארמה</strong> — המעשה שמוליד תוצאה;
        <strong> סמסרה</strong> — המעגל שהמעשה מזין; <strong>מוקשה</strong> או נירוונה — היציאה ממנו.
        לחצי על תחום בגלגל.
      </p>
      <Fig label="גלגל הקיום ושישה תחומים" height={260}>
        <circle cx={cx} cy={cy} r={R + 14} fill="#f7f1e6" />
        {REALMS.map((r, j) => {
          const a0 = (j / 6) * Math.PI * 2 - Math.PI / 2, a1 = ((j + 1) / 6) * Math.PI * 2 - Math.PI / 2;
          const x0 = cx + Math.cos(a0) * R, y0 = cy + Math.sin(a0) * R;
          const x1 = cx + Math.cos(a1) * R, y1 = cy + Math.sin(a1) * R;
          const on = r.k === k;
          const am = (a0 + a1) / 2;
          return (
            <g key={r.k} onClick={() => setK(r.k)} style={{ cursor: "pointer" }}>
              <path d={`M ${cx} ${cy} L ${x0} ${y0} A ${R} ${R} 0 0 1 ${x1} ${y1} Z`}
                fill={on ? (r.good ? "#b07d3a" : "#9a5b5b") : "#efe6d6"} stroke="#fff" strokeWidth="2" />
              <HeText x={cx + Math.cos(am) * (R * 0.62) - 48} y={cy + Math.sin(am) * (R * 0.62) - 16} w={96} h={32}
                size={11} weight={on ? 700 : 500} color={on ? "#fff" : "#8a7a62"}>{r.label}</HeText>
            </g>
          );
        })}
        <circle cx={cx} cy={cy} r={26} fill="#fff" stroke="#d9cfc0" strokeWidth="2" />
        <HeText x={cx - 24} y={cy - 14} w={48} h={28} size={10.5} weight={700} color="#8a5a1c">קארמה</HeText>
      </Fig>
      <Note tone={it.good ? "good" : "warn"}><strong>{it.label}</strong> — {it.body}</Note>
      <Note>
        שימי לב למה שהגלגל אומר: אפילו עולם האלים אינו פתרון. לידה מחדש במקום טוב היא עדיין סמסרה, ולכן
        השאלה האופנישדית והבודהיסטית אינה ״איך להיוולד טוב יותר״ אלא ״איך לצאת״.
      </Note>
    </>
  );
}

/* ================================================================ 14. The Buddha as a parable */
const PARAB = [
  { k: "peak", claim: "הבודהה הוא שיא הפוטנציאל האנושי אך אינו ״אנושי״", mean: "הוא אינו אל ואינו שליח. ובכל זאת המסורת אינה מתארת אותו כאדם רגיל — היא מתארת מצב שאדם יכול להגיע אליו, ושהוא שונה מכל מה שהכרנו.", why: "זה מה שמאפשר לקרוא אותו כטענה פילוסופית ולא כדיווח על נס." },
  { k: "proc", claim: "הבודהה הוא תוצר של תהליך ארוך", mean: "לא התגלות פתאומית. שנים של לימוד, ניסוי, כישלון ותיקון — כולל הסגפנות שנזנחה.", why: "אם ההתעוררות היא תוצר של תהליך, אז היא ניתנת לשחזור, ולכן ניתנת ללימוד." },
  { k: "res", claim: "הבודהה הוא בבחינת חוקר שגילה אמיתות אוניברסליות", mean: "הוא לא המציא את ארבע האמיתות — הוא מצא אותן. הן היו נכונות גם לפניו, ויהיו נכונות גם בלעדיו.", why: "זו הנחה חזקה מאוד, ובדיוק היא שהופכת את הקורס לאפשרי: אם אלה אמיתות, אפשר לבדוק אותן." },
  { k: "mid", claim: "דרך ״אמצע״ בין סגפנות לחיי חולין", mean: "לא פשרה נוחה אלא התנאי המעשי לחקירה: גוף שמסוגל, תודעה שמסוגלת.", why: "המבנה הזה יחזור שוב ושוב — בהתהוות מותנית, אצל נגרג׳ונה, ובכל מקום שבו יש שני קצוות." }
];

export function BuddhaParable() {
  const [k, setK] = useState("res");
  const it = PARAB.find(x => x.k === k);
  return (
    <>
      <p className="glab-lead">
        המצגת מסכמת את חיי הבודהה בארבע טענות תחת הכותרת ״הבודהה כמשל״. כל אחת מהן היא כבר עמדה פילוסופית.
        לחצי על טענה.
      </p>
      <Picker options={PARAB.map(p => ({ value: p.k, label: p.claim.length > 34 ? p.claim.slice(0, 32) + "..." : p.claim }))} value={k} onChange={setK} />
      <table className="bud-table">
        <tbody>
          <tr><th>הטענה</th><td>{it.claim}</td></tr>
          <tr><th>מה זה אומר</th><td>{it.mean}</td></tr>
          <tr><th>למה זה חשוב</th><td>{it.why}</td></tr>
        </tbody>
      </table>
      <Note tone="warn">
        ״כמשל״ אינו ״לא היה״. השאלה ההיסטורית — מה קרה באמת — נפרדת מן השאלה מה הסיפור עושה. הקורס עוסק
        בעיקר בשנייה.
      </Note>
    </>
  );
}

export const BUDDH_EARLY_WIDGETS = {
  vedictime: VedicTime, atmankeep: AtmanKeep, spreadmap: SpreadMap, eurocheck: EuroCheck,
  buddhalife: BuddhaLife, fourtruths: FourTruths, wheeltwelve: WheelTwelve, threedukkha: ThreeDukkha,
  cravinglab: CravingLab, eightpath: EightPath, nirvanalab: NirvanaLab, malunkya: Malunkya,
  samsarawheel: SamsaraWheel, buddhaparable: BuddhaParable
};
