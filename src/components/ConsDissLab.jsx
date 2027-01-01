import React, { useState } from "react";
import { Rich, Seg, Note, Slider, Check, Stats, C } from "./labKit";

const Fig = ({ label, children, height = 230, w = 620 }) => (
  <div className="ilab-fig">
    <svg viewBox={`0 0 ${w} ${height}`} role="img" aria-label={label} direction="ltr" style={{ width: "100%", height: "auto" }}>
      {children}
    </svg>
  </div>
);
const Tbl = ({ head, rows, label }) => (
  <div className="v2-table-scroll" role="region" tabIndex={0} aria-label={label}>
    <table className="cons-table">
      <thead><tr>{head.map((h, i) => <th key={i}><Rich text={h} /></th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => j === 0
        ? <th key={j} scope="row"><Rich text={c} /></th>
        : <td key={j}><Rich text={c} /></td>)}</tr>)}</tbody>
    </table>
  </div>
);

/* ---------------------------------------------------------------- 1. Detachment vs compartmentalization */
const CASES = [
  { t: "באדם עם DID, אישיות אחת אינה זוכרת את טראומות הילדות בעוד אחרת כן", c: true, why: "החומר קיים במערכת במלואו — אישיות אחרת מגיעה אליו. מה שנפגע הוא הנגישות, ולכן זו קומפרטמנטליזציה." },
  { t: "אדם עם סכיזופרניה שחש את עצמו כ\"זומבי מת-חי\"", c: false, why: "זו תחושת ניכור מהעצמי ומהחיות שלו — בדיוק ההגדרה של ניתוק (דה-פרסונליזציה)." },
  { t: "אישה עם סכיזופרניה עם פגיעה במודעות אוטונואטית", c: true, why: "הזיכרון עצמו קיים, אבל חסרה הגישה אל החוויה של \"אני שהייתי שם\". זו הפרעה לאינטגרציה בין פונקציות — קומפרטמנטליזציה." },
  { t: "נבדקת של בלאנק שחשה את רגלה מתארכת", c: false, why: "שינוי בחוויית הגוף ובתחושת ה-embodiment, בלי שמשהו נחסם מהזיכרון. זה ניתוק." },
  { t: "בעל אלים מכה את אשתו ואחר כך חש שהוא אוהב אותה מעל הכול ולעולם לא יפגע בה", c: true, why: "שני מצבי-עצמי שאינם מחוברים ב-here and now: כל אחד אמיתי ברגעו, ואין מודעות אינטגרטיבית שמחזיקה את שניהם. זו קומפרטמנטליזציה." },
  { t: "נפגעת תקיפה שמתארת שעמדה ליד המיטה וצפתה במה שקורה לגופה", c: false, why: "חוויה מחוץ לגוף בזמן האירוע — דיסוציאציה פרי-טראומטית מסוג ניתוק." },
  { t: "שיתוק בזרוע ללא כל ממצא נוירולוגי (הפרעת המרה)", c: true, why: "האיבר תקין והמסלולים תקינים; מה שאבד הוא הגישה לשליטה בו. ICD-11 אף קורא לזה \"הפרעה נוירולוגית דיסוציאטיבית\"." },
  { t: "תחושה שהעולם נראה דרך ערפל ושאנשים אינם אמיתיים", c: false, why: "דה-ריאליזציה — ניכור מהסביבה, כלומר ניתוק." },
  { t: "פוגה: נסיעה למקום אחר ואימוץ זהות חדשה בלי זיכרון של העבר", c: true, why: "ההיסטוריה האישית קיימת אך אינה זמינה. אמנזיה ופוגה הן הדוגמאות המובהקות לקומפרטמנטליזציה." }
];

export function DetachComp() {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null);
  const [score, setScore] = useState({ n: 0, ok: 0 });
  const c = CASES[i];
  const done = pick !== null;
  const right = done && pick === c.c;
  const answer = (v) => { if (done) return; setPick(v); setScore(s => ({ n: s.n + 1, ok: s.ok + (v === c.c ? 1 : 0) })); };
  return (
    <>
      <p className="glab-lead">
        לפי <strong>Holmes ועמיתיו (2005)</strong> יש שני סוגי דיסוציאציה שונים במהותם.
        ב<strong>ניתוק</strong> משתנה מצב התודעה ונוצרת תחושת ניכור מהגוף, מהעצמי או מהעולם.
        ב<strong>קומפרטמנטליזציה</strong> התודעה מחולקת: החומר עדיין קיים במערכת — אבל לא זמין, כמו קופסה סגורה בתוך הראש.
      </p>
      <Fig label="המקרה הנוכחי ושתי הקטגוריות" height={168}>
        <rect x="20" y="14" width="580" height="66" rx="12" fill="#f3f0fa" stroke="#8265ae" strokeWidth="1.5" />
        <foreignObject x="30" y="20" width="560" height="56"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: "600 14px system-ui", color: "#2b2340", lineHeight: 1.35, textAlign: "center", padding: "2px 6px" }}>{c.t}</div></foreignObject>
        <g opacity={done ? 1 : 0.45}>
          <rect x="40" y="98" width="250" height="44" rx="10" fill={!c.c ? "#e7f6f0" : "#f4f6f5"} stroke={!c.c ? "#0b8a63" : "#c9d4cf"} strokeWidth={!c.c ? 2.5 : 1} />
          <text x="165" y="119" textAnchor="middle" style={{ font: "600 13px system-ui", fill: "#163c2b" }}>Detachment</text>
          <text x="165" y="135" textAnchor="middle" style={{ font: "11px system-ui", fill: "#8a9a92" }}>ניתוק · ניכור · שינוי מצב תודעה</text>
          <rect x="330" y="98" width="250" height="44" rx="10" fill={c.c ? "#e7f6f0" : "#f4f6f5"} stroke={c.c ? "#0b8a63" : "#c9d4cf"} strokeWidth={c.c ? 2.5 : 1} />
          <text x="455" y="119" textAnchor="middle" style={{ font: "600 13px system-ui", fill: "#163c2b" }}>Compartmentalization</text>
          <text x="455" y="135" textAnchor="middle" style={{ font: "11px system-ui", fill: "#8a9a92" }}>מידור · קיים אך לא זמין</text>
        </g>
      </Fig>
      <div className="glab-actions">
        <button type="button" className="glab-btn" disabled={done} onClick={() => answer(false)}>ניתוק</button>
        <button type="button" className="glab-btn" disabled={done} onClick={() => answer(true)}>קומפרטמנטליזציה</button>
        <button type="button" className="glab-btn" onClick={() => { setI((i + 1) % CASES.length); setPick(null); }}>מקרה הבא</button>
      </div>
      {done && <Note tone={right ? "good" : "warn"}>{right ? "נכון. " : "לא. "}{c.why}</Note>}
      <Stats items={[["נענו", score.n], ["נכונות", score.ok, score.n && score.ok === score.n ? "good" : undefined]]} />
      <Note tone="warn">
        <strong>ההבדל המעשי החשוב ביותר: </strong>בזכירה מקוטעת של טראומה.
        בקומפרטמנטליזציה הזיכרון השלם קיים איפשהו במערכת וצריך לחלץ אותו.
        בניתוק האדם היה מנותק בזמן האירוע ולכן <strong>כלל לא קידד אותו כמו שצריך</strong> — הזיכרון השלם אינו קיים.
        זה שינוי מהותי במה שאפשר לצפות לו בטיפול.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 2. DES three factors */
const DES = {
  amnesia: {
    n: "אמנזיה פסיכוגנית", col: C.blue,
    d: "אובדן זיכרון אוטוביוגרפי שבדרך כלל היה זמין לשליפה מודעת — ולאו דווקא סביב טראומה.",
    items: ["להגיע למקום בלי לזכור איך הגעת לשם", "אנשים שאינך מכיר מתעקשים שנפגשתם", "לגלות דברים שעשית ואינך זוכר שעשית"]
  },
  dpdr: {
    n: "דה-פרסונליזציה / דה-ריאליזציה", col: "#8265ae",
    d: "תחושת ניתוק או זרות מעצמך, מגופך או מהסביבה. שכיח מאוד — האבחנה היא רק כשזה מתמיד ופוגע בתפקוד.",
    items: ["להסתכל במראה ולא לזהות את עצמך", "לחוש שאתה מסתכל על עצמך מבחוץ", "לחוות את העולם כאילו נצפה דרך ערפל", "מקום מוכר נדמה פתאום לא מוכר"]
  },
  absorption: {
    n: "השתקעות ומעורבות דמיונית", col: C.orange,
    d: "צמצום הקשב ושקיעה לתוך אירועים פנימיים. לגורם הזה אין מקבילה פתולוגית ישירה, והוא מדווח בכ-80% מהמדגמים הלא-קליניים.",
    items: ["להיסחף בחלום בהקיץ עד שזה מרגיש שקורה באמת", "לא להיות בטוח אם משהו קרה או שרק חלמת", "לבהות בחלל בלי תחושת זמן", "להיות שקוע בספר עד שלא שומעים שקוראים לך"]
  }
};

export function DesScale() {
  const [f, setF] = useState("dpdr");
  const [a, setA] = useState(10), [b, setB] = useState(14), [cI, setCI] = useState(38);
  const x = DES[f];
  const total = Math.round((a + b + cI) / 3);
  const level = total >= 30 ? "גבוה — מצדיק הערכה קלינית" : total >= 15 ? "בינוני" : "נמוך, בטווח השכיח";
  return (
    <>
      <p className="glab-lead">
        <strong>ה-DES</strong> (Bernstein & Putnam) הוא שאלון הדיווח העצמי הנפוץ ביותר לדיסוציאציה. כל פריט נענה באחוזים —
        "באיזה אחוז מהזמן זה קורה לך" — והוא נחלק לשלושה גורמים.
      </p>
      <div className="glab-controls">
        <Seg label="גורם" options={Object.entries(DES).map(([k, v]) => ({ value: k, label: v.n }))} value={f} onChange={setF} />
        <Slider label="ציון אמנזיה" value={a} min={0} max={100} step={2} onChange={setA} show={`${a}%`} />
        <Slider label="ציון דה-פרסונליזציה" value={b} min={0} max={100} step={2} onChange={setB} show={`${b}%`} />
        <Slider label="ציון השתקעות" value={cI} min={0} max={100} step={2} onChange={setCI} show={`${cI}%`} />
      </div>
      <Fig label="שלושת גורמי ה-DES" height={190}>
        {[["amnesia", a], ["dpdr", b], ["absorption", cI]].map(([k, v], i) => {
          const on = k === f, X = 70 + i * 180, h = (v / 100) * 112;
          return (
            <g key={k} opacity={on ? 1 : 0.5}>
              <rect x={X} y="26" width="112" height="112" rx="6" fill="#f4f6f5" stroke="#dfe6e3" />
              <rect x={X} y={138 - h} width="112" height={h} rx="6" fill={DES[k].col} opacity={on ? 0.9 : 0.5} />
              <text x={X + 56} y={132 - h} textAnchor="middle" style={{ font: "600 13px system-ui", fill: "#455650" }}>{v}%</text>
              <foreignObject x={X - 16} y="146" width="144" height="38"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: `${on ? "600 " : ""}12px system-ui`, color: "#455650", textAlign: "center", lineHeight: 1.25 }}>{DES[k].n}</div></foreignObject>
            </g>
          );
        })}
      </Fig>
      <Stats items={[["ציון DES ממוצע", total], ["פירוש", level, total >= 30 ? "warn" : "good"]]} />
      <Note>{x.d}</Note>
      <ul className="cons-list" dir="rtl">{x.items.map((s, i) => <li key={i}>{s}</li>)}</ul>
      <Note tone="warn">
        <strong>שימו לב להיגיון שמאחורי הגורם השלישי: </strong>השתקעות (absorption) נפוצה מאוד, מתפלגת נורמלית ואין לה
        מקבילה פתולוגית — ולכן רבים קוראים לה <strong>דיסוציאציה לא-פתולוגית</strong>. ובכל זאת היא במתאם משמעותי עם שני
        הגורמים האחרים ועם סימפטומים פסיכוטיים, ולכן הטענה היא שכנראה קיים <strong>רצף</strong>.
        דיסוציאציה הופכת להפרעה רק כשהיא מערבת מצוקה ופגיעה בתפקוד.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 3. The three DSM-5 dissociative disorders */
const DX = [
  { k: "dpdr", n: "הפרעת דה-פרסונליזציה / דה-ריאליזציה", core: "ניתוק", prev: "2.4%", onset: "~16", sex: "1:1",
    crit: ["A — חוויות חוזרות של ניתוק מהתהליכים המנטליים או מהגוף, כאילו צופים מבחוץ", "B — בוחן המציאות נשאר תקין", "C — מצוקה או פגיעה משמעותית בתפקוד", "D — אינו מוסבר טוב יותר על ידי הפרעה אחרת, חומר, או מצב רפואי כמו אפילפסיה של האונה הטמפורלית"],
    note: "הקריטריון B הוא המפריד הקריטי: ברגע שבוחן המציאות נשבר זה כבר לא דה-פרסונליזציה אלא פסיכוזה." },
  { k: "amn", n: "אמנזיה דיסוציאטיבית (עם או בלי פוגה)", core: "קומפרטמנטליזציה", prev: "משתנה בין תרבויות", onset: "משתנה", sex: "—",
    crit: ["A — אי-יכולת לשלוף מידע אישי חשוב, בדרך כלל טראומטי, בהיקף שחורג משכחה רגילה", "B — אינה מופיעה רק במהלך DID, PTSD או הפרעה אחרת, ואינה נובעת מחומר או מפגיעת ראש", "C — מצוקה או פגיעה בתפקוד", "פוגה: נסיעה פתאומית מהבית, בלבול לגבי הזהות או אימוץ זהות חדשה"],
    note: "כמעט תמיד אמנזיה רטרוגרדית לאירועים אוטוביוגרפיים-אפיזודיים, ולא אנטרוגרדית. הפגיעה פונקציונלית, ורואים שינוי פונקציונלי ברשת הזיכרון האוטוביוגרפי. סיכון אובדני גבוה." },
  { k: "did", n: "הפרעת זהות דיסוציאטיבית (DID)", core: "קומפרטמנטליזציה", prev: "נדירה (?)", onset: "התפתחותי — ילדות", sex: "—",
    crit: ["A — שיבוש זהות: שני מצבי אישיות נבדלים או יותר, עם חוסר המשכיות בולט בתחושת העצמי ובתחושת הסוכנות", "B — פערים חוזרים בזכירה של אירועי יומיום ומידע אישי, שאינם עולים בקנה אחד עם שכחה רגילה", "C — מצוקה או פגיעה בתפקוד", "D — אינו חלק מפרקטיקה תרבותית או דתית מקובלת; בילדים — לא חברים דמיוניים", "E — אינו נובע מחומר או ממצב רפואי"],
    note: "שימו לב ש-B כולל אמנזיה דיסוציאטיבית כקריטריון בתוך ההפרעה — ולא נדרש שהתוכן שנשכח יהיה טראומטי או חשוב." }
];

export function DsmDx() {
  const [k, setK] = useState("dpdr");
  const d = DX.find(x => x.k === k);
  return (
    <>
      <p className="glab-lead">שלוש ההפרעות הדיסוציאטיביות ב-DSM-5. שימו לב איזה סוג דיסוציאציה עומד בבסיס כל אחת.</p>
      <div className="glab-controls">
        <Seg label="ההפרעה" options={DX.map(x => ({ value: x.k, label: x.n }))} value={k} onChange={setK} />
      </div>
      <Stats items={[["הסוג הדומיננטי", d.core, d.core === "ניתוק" ? "good" : undefined], ["שכיחות", d.prev], ["גיל התחלה", d.onset], ["יחס מינים", d.sex]]} />
      <ol className="cons-list" dir="rtl">{d.crit.map((s, i) => <li key={i}>{s}</li>)}</ol>
      <Note tone="warn">{d.note}</Note>
    </>
  );
}

/* ---------------------------------------------------------------- 4. Sierra four groups of depersonalization */
const SIERRA = [
  { k: "body", n: "תחושת גוף לא-רגילה", en: "anomalous body experience", d: "אובדן תחושת סוכנות, תחושה שאינך ממוקם בתוך גופך, או שינויים בתחושה הסובייקטיבית — למשל להרגיש קל כנוצה." },
  { k: "num", n: "קהות רגשית", en: "emotional numbing", d: "ירידה בחוויה הרגשית: הנאה, פחד, גועל. חשוב להבדיל מדיכאון ומסכיזופרניה — כאן הבעיה היא חוסר אינטגרציה, לא היעדר הרגש עצמו." },
  { k: "rec", n: "היזכרות סובייקטיבית לא-רגילה", en: "anomalous subjective recall", d: "הזיכרונות לא מרגישים \"שלי\", או מרגישים לא אמיתיים, או כאילו קרו לפני זמן רב — עד כדי דה-ז'ה-וו." },
  { k: "alien", n: "ניכור מהסביבה", en: "alienation from surroundings", d: "תחושה שהסביבה אינה מציאותית, שאתה מסתכל דרך מצלמה או מסך עשן — כלומר דה-ריאליזציה." }
];

export function Sierra4() {
  const [k, setK] = useState("body");
  const s = SIERRA.find(x => x.k === k);
  return (
    <>
      <p className="glab-lead">Sierra ועמיתיו (2005) מיפו את הסימפטומים של דה-פרסונליזציה לארבע קבוצות. לחצו על כל רבע.</p>
      <Fig label="ארבע קבוצות הסימפטומים" height={240}>
        {SIERRA.map((x, i) => {
          const on = x.k === k, X = 60 + (i % 2) * 262, Y = 20 + Math.floor(i / 2) * 106;
          return (
            <g key={x.k} style={{ cursor: "pointer" }} onClick={() => setK(x.k)}>
              <rect x={X} y={Y} width="240" height="92" rx="12" fill={on ? "#e4dcf3" : "#f7f5fb"} stroke={on ? "#8265ae" : "#ded6ec"} strokeWidth={on ? 2.5 : 1.2} />
              <foreignObject x={X + 8} y={Y + 14} width="224" height="64"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: `${on ? "700" : "600"} 14px system-ui`, color: "#5b4580", textAlign: "center", lineHeight: 1.3 }}>
                {x.n}<div style={{ font: "11px system-ui", color: "#8a9a92", direction: "ltr", marginTop: 4 }}>{x.en}</div>
              </div></foreignObject>
            </g>
          );
        })}
      </Fig>
      <Note>{s.d}</Note>
      <Note tone="warn">
        <strong>מה המוח עושה בזמן זה: </strong>Phillips ועמיתיו (2001) מצאו <strong>פחות</strong> אקטיבציה באזורים של חוויה רגשית
        (אינסולה, קורטקס טמפורלי-אוקסיפיטלי) ו<strong>יותר</strong> אקטיבציה ב-right ventral PFC שקשור לוויסות רגשי.
        מכאן המודל של Sierra ו-Berrios: <strong>אינהיביציה top-down</strong> שבה מערכות פרונטליות מדכאות תגובתיות לימבית.
        מתלווים לכך תגובת מוליכות עורית מופחתת ומעוכבת ורמות מופחתות של נוראדרנלין.
        התוצאה: עירנות דרוכה לצד היעדר רגש — אדפטיבי במצב חירום, מל-אדפטיבי כשהוא מתמשך.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 5. Rubber hand / TPJ */
export function RubberHand() {
  const [sync, setSync] = useState(true);
  const [t, setT] = useState(60);
  const own = sync ? Math.min(100, Math.round(t * 1.1)) : Math.round(t * 0.18);
  return (
    <>
      <p className="glab-lead">
        תחושת ה<strong>embodiment</strong> — "הגוף הזה הוא שלי" — אינה נתון קבוע. אפשר לשנות אותה במעבדה בכמה דקות.
        ביד הגומי היד האמיתית מוסתרת, יד גומי מונחת לפני הנבדק, ושתיהן מלוטפות במכחול.
      </p>
      <div className="glab-controls">
        <Check label="הליטוף מסונכרן בין יד הגומי ליד האמיתית" checked={sync} onChange={setSync} />
        <Slider label="משך הגירוי (שניות)" value={t} min={0} max={90} step={5} onChange={setT} show={`${t}s`} />
      </div>
      <Fig label="אשליית יד הגומי" height={200}>
        <rect x="40" y="110" width="200" height="40" rx="14" fill="#f0ded0" stroke="#c9b09c" strokeWidth="1.5" opacity="0.45" />
        <text x="140" y="172" textAnchor="middle" style={{ font: "11px system-ui", fill: "#8a9a92" }}>היד האמיתית, מוסתרת</text>
        <rect x="340" y="60" width="200" height="40" rx="14" fill="#f6e7da" stroke="#c9b09c" strokeWidth="2" />
        <text x="440" y="122" textAnchor="middle" style={{ font: "11px system-ui", fill: "#8a9a92" }}>יד הגומי, נראית</text>
        <circle cx={150 + (t % 30) * 2} cy="104" r="6" fill={C.orange} />
        <circle cx={sync ? 450 + (t % 30) * 2 : 400 - (t % 30) * 2} cy="54" r="6" fill={sync ? C.orange : "#8a9a92"} />
        <rect x="40" y="18" width="520" height="22" rx="8" fill="#f4f6f5" />
        <rect x="40" y="18" width={Math.max(4, (own / 100) * 520)} height="22" rx="8" fill={own > 60 ? "#8265ae" : "#c3b8d8"} />
        <text x="300" y="34" textAnchor="middle" style={{ font: "600 12px system-ui", fill: own > 55 ? "#fff" : "#5b4580" }}>תחושת בעלות על יד הגומי: {own}%</text>
      </Fig>
      <Note tone={sync && own > 60 ? "warn" : "good"}>
        {sync && own > 60
          ? "עם ליטוף מסונכרן תחושת הבעלות עוברת ליד הגומי: הנבדק נרתע כשמאיימים עליה, ומצביע שגוי על מיקום ידו האמיתית."
          : "בלי סנכרון זמני האשליה כמעט לא נוצרת. ההתאמה בזמן בין הראייה למגע היא מה שבונה את הבעלות."}
      </Note>
      <Note>
        <strong>הקשר לקליניקה: </strong>גם אשליית יד הגומי וגם חוויות מחוץ לגוף (OBEs) נקשרו ל-<strong>TPJ</strong>,
        צומת הטמפורו-פריאטלית. נבדקים עם דה-פרסונליזציה מראים <strong>פעילות-יתר ב-TPJ</strong> (Simeon ועמיתיו, 2000),
        ויש עדויות ראשוניות לשיפור בסימפטומים אחרי <strong>TMS</strong> לאזור זה (Mantovani ועמיתיו, 2011).
        זו דוגמה טובה ל-NCC של חוויה דיסוציאטיבית — ושימו לב שעבור DID דווקא קשה הרבה יותר למצוא NCC כזה.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 6. Psychogenic vs organic */
const SYMPTOMS = [
  { s: "התקף פרכוסי", psy: "PNES — התקפים פסיכוגניים לא-אפילפטיים, היום מכונים גם \"התקפים דיסוציאטיביים\"", org: "אפילפסיה, הניתנת לאבחון בווידאו-EEG", both: true },
  { s: "שיתוק בגפה", psy: "הפרעת המרה: הרעיון של המטופל לגבי האיבר הוא שמשבש את התפקוד", org: "פגיעה במסלול המוטורי — שבץ, חבלה", both: true },
  { s: "עיוורון", psy: "עיוורון היסטרי", org: "פגיעה ברשתית או ב-V1", both: true },
  { s: "אובדן תחושה בכף היד בלבד (\"אלחוש כפפה\")", psy: "קיים ושכיח: הגבול תואם את המושג של היד, לא את מהלך העצבים", org: "אין מקבילה — עצבי כף היד נמשכים אל הזרוע, ולכן פגיעה עצבית לעולם לא תעצור בדיוק בפרק כף היד", both: false },
  { s: "ליקוי שדה ראייה בצורת רבע מדויק (קוודרנטנופסיה)", psy: "אין מקבילה פסיכוגנית — הצורה נגזרת מהאנטומיה של מסלול הראייה", org: "פגיעה בקרינה האופטית", both: false },
  { s: "אמנזיה", psy: "אמנזיה דיסוציאטיבית — בעיקר רטרוגרדית, אוטוביוגרפית, הפיכה", org: "אמנזיה אחרי חבלת ראש — לרוב גם אנטרוגרדית, עם פגיעה בלמידת עובדות חדשות", both: true }
];

export function PsyOrg() {
  const [i, setI] = useState(0);
  const s = SYMPTOMS[i];
  return (
    <>
      <p className="glab-lead">
        הקריטריון D של דה-פרסונליזציה דורש לשלול מצב רפואי — למשל אפילפסיה של האונה הטמפורלית.
        כלומר <strong>אותו סימפטום בדיוק</strong> יכול לנבוע מסיבה "גופנית" או מסיבה "נפשית", וצריך לטפל בהתאם.
        שארקו כבר הבחין בעזרת היפנוזה בין התקפים אמיתיים לפסאודו-אפילפטיים; היום יש וידאו-EEG.
      </p>
      <div className="glab-controls">
        <Seg label="הסימפטום" options={SYMPTOMS.map((x, j) => ({ value: String(j), label: x.s }))} value={String(i)} onChange={(v) => setI(+v)} />
      </div>
      <Fig label="מקור פסיכוגני מול מקור אורגני" height={160}>
        <rect x="30" y="24" width="250" height="110" rx="12" fill="#f3f0fa" stroke="#8265ae" strokeWidth="1.5" />
        <text x="155" y="48" textAnchor="middle" style={{ font: "600 13px system-ui", fill: "#5b4580" }}>פסיכוגני (נפש)</text>
        <foreignObject x="38" y="56" width="234" height="74"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: "12px system-ui", color: "#455650", textAlign: "center", lineHeight: 1.35 }}>{s.psy}</div></foreignObject>
        <rect x="340" y="24" width="250" height="110" rx="12" fill="#eaf2fd" stroke={C.blue} strokeWidth="1.5" />
        <text x="465" y="48" textAnchor="middle" style={{ font: "600 13px system-ui", fill: "#17568f" }}>אורגני (גוף)</text>
        <foreignObject x="348" y="56" width="234" height="74"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: "12px system-ui", color: "#455650", textAlign: "center", lineHeight: 1.35 }}>{s.org}</div></foreignObject>
      </Fig>
      <Stats items={[["יש מקבילה בשני הצדדים", s.both ? "כן" : "לא — ייחודי לצד אחד", s.both ? undefined : "warn"]]} />
      <Note tone="warn">
        <strong>למה זה שאלת מבחן: </strong>העובדה שאותו סימפטום נוצר משתי סיבות שונות לגמרי טוענת ישירות בתוך הוויכוח
        מטריאליזם מול דואליזם. מצד אחד — אם "רעיון" יכול לייצר שיתוק, הרי שהמנטלי פועל על הגוף.
        מצד שני — המטריאליסט יענה שגם ה"רעיון" הוא מצב מוחי, ולכן מדובר בשתי דרכים מוחיות אל אותה תוצאה.
        מה שכן יוצא מזה בוודאות: <strong>רמת התיאור קובעת את הטיפול</strong>.
      </Note>
    </>
  );
}

export const CONS_DISS_WIDGETS = {
  detachcomp: DetachComp, desscale: DesScale, dsmdx: DsmDx,
  sierra4: Sierra4, rubberhand: RubberHand, psyorg: PsyOrg
};
