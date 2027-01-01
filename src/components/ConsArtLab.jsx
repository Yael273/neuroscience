import React, { useState } from "react";
import { Rich, Seg, Note, Slider, Check, Stats, C } from "./labKit";

const Fig = ({ label, children, height = 230, w = 620 }) => (
  <div className="ilab-fig">
    <svg viewBox={`0 0 ${w} ${height}`} role="img" aria-label={label} direction="ltr" style={{ width: "100%", height: "auto" }}>{children}</svg>
  </div>
);

/* ---------------------------------------------------------------- 1. 250 years of hypnosis */
const HIST = [
  { y: "1775", n: "מסמר", d: "מגנטיזם בעלי-חיים. מסמר ראה בו כוח פיזיקלי, לא נפשי.", tag: "פרוטו-היפנוזה" },
  { y: "1784", n: "ועדות פריז", d: "פרנקלין ועמיתיו קובעים שהתופעות נובעות מ\"the imagination called into action\" — ולא מהמגנטיזם. זהו הטיעון הראשון בהיסטוריה שהדמיון מספיק.", tag: "נקודת מפנה" },
  { y: "1800-1848", n: "סומנמבוליזם רומנטי", d: "שלינג ורייל. הלא-מודע מקבל משמעות, וההמשגה של בעיית גוף-נפש מתגבשת. הסימפטומים נתפסים כ\"כישרונות\".", tag: "הלא-מודע" },
  { y: "1843", n: "בריד", d: "Neurypnology — שינה נוירולוגית. מכאן המילה \"היפנוזה\" (hypnos = שינה ביוונית).", tag: "המונח" },
  { y: "1889-1895", n: "ז'נה, שרקו וברנהיים", d: "תור הזהב. ז'נה עם מארי: רגרסיה היפנוטית ושחזור העבר. ברויאר ופרויד עם אנה או: הטיפול הקתרטי.", tag: "תור הזהב" },
  { y: "1900", n: "פרויד נוטש", d: "מ-1900 ההיפנוזה אינה ממלאת תפקיד בפסיכואנליזה, פרט לנוירוטיקים של מלחמת העולם הראשונה.", tag: "הנטישה" },
  { y: "1950-1980", n: "אריקסון", d: "מחזיר את המילה \"לא-מודע\" במשמעותה הרומנטית: מטאפורה למשאבים חיוביים. דגש על מטופל-מרכז ועל משאבים.", tag: "המהפך הקליני" },
  { y: "1960-1990", n: "בארבר והגישה הסוציו-קוגניטיבית", d: "בארבר כותב \"hypnosis\" במרכאות. ה-CIS מודד סוגסטביליות בלי אינדוקציה כלל. אין צורך במצב מיוחד.", tag: "ה-non-state" },
  { y: "1977", n: "הילגרד", d: "תיאוריית הניאו-דיסוציאציה: פיצול של תפקודי אגו. היפנוזה כמצב תודעה לא-רגיל.", tag: "ה-state" },
  { y: "2013", n: "מאצוני ועמיתיו", d: "דה-אקטיבציה של ה-DMN אצל היפנוטיזבילים גבוהים. קירש, ה-non-state theorist המובהק, נאלץ לשקול מחדש את עמדתו.", tag: "ההכרעה החלקית" }
];

export function HypHist() {
  const [i, setI] = useState(1);
  const s = HIST[i];
  return (
    <>
      <p className="glab-lead">
        פיטר (2024) מציב את ההיפנוזה בתוך <strong>250 שנות היסטוריה</strong>, והטענה המבנית שלו היא
        שכל ויכוח עכשווי כבר התרחש פעם אחת. לחצי על כל תחנה.
      </p>
      <Fig label="ציר הזמן של ההיפנוזה" height={118} w={620}>
        <line x1="24" y1="62" x2="596" y2="62" stroke="#dfe6e3" strokeWidth="2" />
        {HIST.map((h, j) => {
          const x = 30 + j * (556 / (HIST.length - 1));
          const on = j === i;
          return (
            <g key={h.y} onClick={() => setI(j)} style={{ cursor: "pointer" }}>
              <circle cx={x} cy="62" r={on ? 9 : 5.5} fill={on ? "#8265ae" : "#c9bfdd"} stroke="#fff" strokeWidth="2" />
              <text x={x} y={on ? 36 : 40} textAnchor="middle" style={{ font: on ? "600 11.5px system-ui" : "10.5px system-ui", fill: on ? "#5b4580" : "#8a9a92" }}>{h.y}</text>
            </g>
          );
        })}
      </Fig>
      <table className="cons-table">
        <tbody>
          <tr><th style={{ width: "24%" }}>{s.y} · {s.n}</th><td>{s.d}</td></tr>
          <tr><th>מה זה היה</th><td>{s.tag}</td></tr>
        </tbody>
      </table>
    </>
  );
}

/* ---------------------------------------------------------------- 2. Four groups of hypnotic phenomena */
const PHEN = [
  { k: "mot", n: "מוטורי-קינסתטי", pct: 85, crit: "סוכנות (SoA) — אי-רצוניות",
    ex: "הורדת הראש או הזרוע המושטת (קל, כמעט כולם); לויטציה של הזרוע, הדורשת עלייה אי-רצונית בטונוס השריר (קשה יותר); ותופעות \"challenge\" — שהזרוע כבר אינה ניתנת לכיפוף (הקשה ביותר בקבוצה).",
    note: "הקריטריון הוא אי-רצוניות: בעלות על הפעולה פירושה בין היתר היכולת להפעיל את שרירי השלד מרצון." },
  { k: "sens", n: "סנסורי-אפקטיבי", pct: 45, crit: "מובהקוּת (evidence)",
    ex: "הלוצינציות או אילוזיות חיוביות ושליליות בכל חמשת החושים — ראייה, שמיעה, קינסתזיה (פרופריו- ואינטרו-צפטיבית), ריח וטעם. אנלגזיה היא סוג של הלוצינציה קינסתטית שלילית.",
    note: "כאן הקריטריון אינו אי-רצוניות אלא עד כמה החוויה נחווית כממשית." },
  { k: "cog", n: "קוגניטיבי טהור", pct: 15, crit: "מובהקוּת ואי-רצוניות",
    ex: "תופעות אמנסטיות וסוגסטיות פוסט-היפנוטיות. רק 10 עד 20 אחוז מהמדגם מסוגלים להדגים אותן.",
    note: "בדרך כלל נבדקות יחד עם הסנסורי-אפקטיבי כקבוצה אחת." },
  { k: "id", n: "דלוזיות זהות", pct: 4, crit: "סוכנות, אי-רצוניות ומובהקוּת יחד",
    ex: "שינויים חמורים בזהות ה\"אגו\" — מידול של הפרעות פסיכוטיות או נוירולוגיות. מודגם בהיפנוזת במה, ולעיתים עם בעיות חמורות.",
    note: "אינן נכללות בסולמות ההיפנוטיזביליות המוכרים — כנראה משום שרק מעטים מאוד, hypnotic virtuosi, מסוגלים להן, וכי הן עלולות להיות מסוכנות לאנשים פגיעים." }
];

export function HypPhen() {
  const [k, setK] = useState("mot");
  const p = PHEN.find(x => x.k === k);
  return (
    <>
      <p className="glab-lead">
        פיטר ממיין את התופעות ההיפנוטיות ל<strong>ארבע קבוצות לפי קושי</strong>. העמודה החשובה
        היא כמה אנשים מסוגלים לכל קבוצה — וזה בדיוק מה שהופך את ההיפנוטיזביליות למשתנה הכרחי.
      </p>
      <div className="glab-controls">
        <Seg label="הקבוצה" options={PHEN.map(x => ({ value: x.k, label: x.n }))} value={k} onChange={setK} />
      </div>
      <Fig label="שיעור המסוגלים לכל קבוצת תופעות" height={178} w={620}>
        {PHEN.map((x, j) => {
          const y = 22 + j * 38;
          const w = Math.max(10, x.pct * 3.9);
          const on = x.k === k;
          return (
            <g key={x.k} opacity={on ? 1 : 0.4}>
              <rect x="150" y={y} width={w} height="22" rx="4" fill={on ? "#8265ae" : "#c9bfdd"} />
              <foreignObject x="4" y={y - 1} width="140" height="26">
                <div dir="rtl" style={{ font: on ? "600 11.5px system-ui" : "11.5px system-ui", color: "#163c2b", textAlign: "left" }}>{x.n}</div>
              </foreignObject>
              <text x={150 + w + 8} y={y + 16} style={{ font: "600 11.5px system-ui", fill: "#5b4580" }}>{`~${x.pct}%`}</text>
            </g>
          );
        })}
      </Fig>
      <table className="cons-table">
        <tbody>
          <tr><th style={{ width: "22%" }}>הקריטריון</th><td>{p.crit}</td></tr>
          <tr><th>דוגמאות</th><td>{p.ex}</td></tr>
          <tr><th>להערה</th><td>{p.note}</td></tr>
        </tbody>
      </table>
    </>
  );
}

/* ---------------------------------------------------------------- 3. DMN signature */
export function HypDmn() {
  const [high, setHigh] = useState(true);
  return (
    <>
      <p className="glab-lead">
        הממצא של <strong>מאצוני ועמיתיו (2013)</strong> הוא העדות החזקה ביותר במאמר לכך שיש מצב
        תודעה היפנוטי מיוחד. החליפי בין שתי קבוצות הנבדקים וראי מה בדיוק נמצא.
      </p>
      <div className="glab-controls">
        <Seg label="הנבדקים" options={[{ value: "h", label: "היפנוטיזבילים גבוהים" }, { value: "l", label: "היפנוטיזבילים נמוכים" }]}
          value={high ? "h" : "l"} onChange={(v) => setHigh(v === "h")} />
      </div>
      <Fig label="דה-אקטיבציה אחרי אינדוקציה היפנוטית" height={210} w={620}>
        <ellipse cx="310" cy="105" rx="150" ry="88" fill="#f7f8f8" stroke="#dfe6e3" strokeWidth="1.5" />
        <ellipse cx="238" cy="78" rx="46" ry="30" fill={high ? "#8265ae" : "#eceaf3"} stroke={high ? "#5b4580" : "#ded6ec"} strokeWidth="1.6" opacity={high ? 0.85 : 1} />
        <ellipse cx="386" cy="86" rx="40" ry="26" fill={high ? "#a890cc" : "#eceaf3"} stroke={high ? "#5b4580" : "#ded6ec"} strokeWidth="1.4" opacity={high ? 0.8 : 1} />
        <circle cx="310" cy="140" r="24" fill={high ? "#f3f1f8" : "#f47230"} stroke={high ? "#ded6ec" : "#c44f10"} strokeWidth="1.6" opacity={high ? 1 : 0.85} />
        <foreignObject x="188" y="62" width="100" height="34">
          <div dir="rtl" style={{ font: "600 11px system-ui", color: high ? "#fff" : "#8a9a92", textAlign: "center" }}>DMN מדיו-פרונטלי</div>
        </foreignObject>
        <foreignObject x="348" y="72" width="78" height="34">
          <div dir="rtl" style={{ font: "600 10.5px system-ui", color: high ? "#fff" : "#8a9a92", textAlign: "center" }}>DMN אחורי · PCC</div>
        </foreignObject>
        <foreignObject x="276" y="128" width="68" height="28">
          <div dir="rtl" style={{ font: "600 11px system-ui", color: high ? "#8a9a92" : "#fff", textAlign: "center" }}>תלמוס</div>
        </foreignObject>
        <text x="310" y="202" textAnchor="middle" style={{ font: "10.5px system-ui", fill: "#8a9a92" }}>כהה = דה-אקטיבציה אחרי האינדוקציה</text>
      </Fig>
      {high ? (
        <Note tone="good">
          אצל ההיפנוטיזבילים הגבוהים נמצאה <strong>דה-אקטיבציה של חלקים מדיו-פרה-פרונטליים של ה-DMN</strong> בהפסקות
          שבין משימות ההלוצינציה. היא נמצאה במתאם גם עם עומק ההיפנוזה הסובייקטיבי וגם עם בהירות ההלוצינציות הוויזואליות:
          ככל שהפעילות ב-DMN נמוכה יותר, כך הנבדקים חשו עמוק יותר בהיפנוזה. ג'יאנג ועמיתיו (2017) הוסיפו
          צימוד מופחת בין ה-DLPFC ל-PCC.
        </Note>
      ) : (
        <Note tone="warn">
          אצל ההיפנוטיזבילים הנמוכים <strong>לא נמצאה</strong> הדה-אקטיבציה ב-DMN, אלא דווקא
          <strong> בתלמוס</strong> — מה שמעיד שהם פשוט נרגעו. וזו בדיוק הנקודה: אותה אינדוקציה בדיוק,
          שתי תבניות מוחיות שונות לחלוטין.
        </Note>
      )}
      <Note tone="warn">
        שימי לב למגבלה שהמאמר מדגיש בעצמו: הממצא תקף רק ל<strong>רבע עד שליש מהנבדקים</strong> —
        אלו שהיפנוטיזביליים גבוהים. ולכן החתימה הנוירו-פיזיולוגית של ההיפנוזה אינה אוניברסלית.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 4. AII vs DEP/DER */
const AIID = [
  { k: "aii", n: "AII — השתקעות ומעורבות דמיונית", col: "#257de0",
    d: "נטייה להיות שקועה לחלוטין בגירוי — לרוב בדמיון או בחלימה בהקיץ, שהם חיים ומשתקעים במיוחד, אך לעיתים גם בגירוי חיצוני כמו סרט או ספר. זהו צמצום הקשב לחלק אחד מהחוויה, עד כדי אי-שימת לב לסביבה.",
    ex: "לנהוג ולהבין פתאום שאין לך זיכרון מחלקים מהנסיעה (highway hypnosis); לשים את הקמח במקפיא; לענות למישהו בהיסח דעת.",
    role: "הגורם הדיסוציאטיבי היחיד שניבא עלייה אורכית ב-OCS, והיחיד שהיה מוגבר גם ביום הקודם במחקר יומנים. כלומר הוא כנראה גורם סיכון ולא רק תוצאה.",
    note: "תת-הסולם של ה-DES שנושא את רוב השונות שלו. נחשב בידי רבים לדיסוציאציה 'לא-פתולוגית' — אך קשור לינארית לפסיכופתולוגיה." },
  { k: "dep", n: "DEP/DER — דה-פרסונליזציה ודה-ריאליזציה", col: "#f47230",
    d: "תחושת ניתוק או זרות מהעצמי — מהתהליכים המנטליים, מהגוף או מהפעולות — או מהעולם, שנתפס כ'חלומי' או כנע בהילוך אטי.",
    ex: "להביט במראה ולדעת שזו ההשתקפות שלך, אך לא לחוש את ההיכרות הצפויה.",
    role: "ככל הנראה תוצאה או תוצר-לוואי של OCD/S, ולא גורם סיכון. במחקר היומנים הוא היה מוגבר באותו יום אך לא ביום הקודם.",
    note: "שכיחות ההפרעה: 1-2%. אך תחושות חולפות שכיחות מאוד — אומדני חיים של 26% עד 74%." }
];

export function AiiDep() {
  const [k, setK] = useState("aii");
  const a = AIID.find(x => x.k === k);
  return (
    <>
      <p className="glab-lead">
        שני הגורמים של ה-DES שהמאמר עוסק בהם. ההבחנה ביניהם היא <strong>לב הטיעון</strong>:
        אחד מהם הוא ככל הנראה סיבה, והשני תוצאה.
      </p>
      <div className="glab-controls">
        <Seg label="הגורם" options={AIID.map(x => ({ value: x.k, label: x.n }))} value={k} onChange={setK} />
      </div>
      <Fig label="שני גורמי הדיסוציאציה" height={132} w={620}>
        <rect x="24" y="18" width="268" height="96" rx="12" fill={k === "aii" ? "#e8f1fc" : "#f7f8f8"} stroke={k === "aii" ? "#257de0" : "#dfe6e3"} strokeWidth={k === "aii" ? 2.4 : 1} />
        <rect x="328" y="18" width="268" height="96" rx="12" fill={k === "dep" ? "#fdeee4" : "#f7f8f8"} stroke={k === "dep" ? "#f47230" : "#dfe6e3"} strokeWidth={k === "dep" ? 2.4 : 1} />
        <text x="158" y="44" textAnchor="middle" style={{ font: "600 13px system-ui", fill: k === "aii" ? "#17568f" : "#8a9a92" }}>AII</text>
        <text x="462" y="44" textAnchor="middle" style={{ font: "600 13px system-ui", fill: k === "dep" ? "#c44f10" : "#8a9a92" }}>DEP / DER</text>
        <foreignObject x="36" y="54" width="244" height="54"><div dir="rtl" style={{ font: "11.5px system-ui", color: "#2a4338", textAlign: "center", lineHeight: 1.4 }}>השתקעות וצמצום קשב · אוטומטיות · דמיון חי</div></foreignObject>
        <foreignObject x="340" y="54" width="244" height="54"><div dir="rtl" style={{ font: "11.5px system-ui", color: "#2a4338", textAlign: "center", lineHeight: 1.4 }}>ניתוק מהעצמי או מהעולם · תחושת חוסר ממשות</div></foreignObject>
      </Fig>
      <table className="cons-table">
        <tbody>
          <tr><th style={{ width: "22%" }}>ההגדרה</th><td>{a.d}</td></tr>
          <tr><th>דוגמאות</th><td>{a.ex}</td></tr>
          <tr><th>התפקיד ב-OCD</th><td>{a.role}</td></tr>
          <tr><th>להערה</th><td>{a.note}</td></tr>
        </tbody>
      </table>
      <Note tone="warn">
        שימי לב להבחנה מ-Tellegen absorption: האבסורפשן של טלגן כולל גם <strong>צמצום וגם התרחבות</strong> של
        הקשב, וכן נטייה לחוויות מיסטיות ולתחושת אחדות עם הטבע. AII מתייחס <strong>בעיקר לצמצום</strong>.
        המתאם ביניהם הוא 0.42 עד 0.52 בלבד, ובניתוח גורמים הם היו כמעט נפרדים לגמרי.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 5. The agency paradox */
export function AgencyParadox() {
  const [dir, setDir] = useState("def");
  return (
    <>
      <p className="glab-lead">
        הפרדוקס המרכזי במודל 2: מדדים <strong>עקיפים</strong> מראים סוכנות <strong>פגומה</strong> ב-OCD,
        אך מדדי <strong>דיווח עצמי</strong> מראים דווקא סוכנות <strong>מנופחת</strong>. איך שניהם יכולים להיות נכונים?
      </p>
      <div className="glab-controls">
        <Seg label="סוג המדד" options={[{ value: "def", label: "מדדים עקיפים — סוכנות פגומה" }, { value: "inf", label: "דיווח עצמי — סוכנות מנופחת" }]} value={dir} onChange={setDir} />
      </div>
      <table className="cons-table">
        {dir === "def" ? (
          <tbody>
            <tr><th style={{ width: "26%" }}>מה נמצא</th><td>סוכנות מופחתת או מעוותת במדדים שאינם דיווח עצמי.</td></tr>
            <tr><th>הממצאים</th><td>השמטת סוכנות בשפה המדוברת (Oren, 2016); דיכוי מופחת של ציפיות פנימיות לטובת תפיסה חיצונית (Gentsch, 2012); קושי לזהות שהמבט שלי הוא שייצר את הגירוי (Giuliani, 2017); ייחוס מוגבר של מחשבות כ'פולשות' (Fradkin, 2019); ו-intentional binding נמוך (Oren, 2019).</td></tr>
            <tr><th>והנקודה</th><td>הקומפולסיה עצמה מייצגת סוכנות פגומה — הפעולה אינה נחווית כנובעת מרצון חופשי.</td></tr>
          </tbody>
        ) : (
          <tbody>
            <tr><th style={{ width: "26%" }}>מה נמצא</th><td>תחושת שליטה מוגזמת, כשהמדד בוחן שליטה אשלייתית.</td></tr>
            <tr><th>הממצאים</th><td>Thought-action fusion — התפיסה שמחשבות יכולות לחולל תוצאות בעולם כמו פעולות; ו-thought-event fusion.</td></tr>
            <tr><th>והנקודה</th><td>‏TAF קשור לסכיזוטיפיה ולנטייה לפנטזיה, ו-Eddy (2016) הציע שהוא נובע מסוכנות פגומה.</td></tr>
          </tbody>
        )}
      </table>
      <Note tone="good">
        <strong>היישוב של סופר-דודק: </strong>אם אדם נוטה לפעול במצב שקוע ואוטומטי, כלומר לפספס את
        "תחושת העשייה" ואת הסוכנות, קשה לו להבחין באמינות בין פעולות למחשבות. ב-AII <strong>הדמיון חי
        והמציאות פחות חיה</strong>, כי המודעות בזמן הפעולה חסרה — ולכן קשה להבדיל בין דימויים לזיכרונות.
        ואז נלמדות אסוציאציות "קסומות": דברים פשוט "קורים" בלי ייצוג נגיש של מי שגרם להם. כך נוצרת
        הסכמה הקוגניטיבית של TAF.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 6. Image-thought-image loop */
const LOOP = [
  { t: "דימוי", agent: false, txt: "ג' ומ' נכנסו למסעדה.", note: "הסצנה נחווית כמוצגת לחולמת, כמשהו שקורה לה — לא כיצירה שלה. זהו החלק הלא-סוכני." },
  { t: "מחשבה", agent: true, txt: "תהיתי אם הם זוג.", note: "המחשבה נחווית דווקא כן עם תחושת סוכנות — 'אני תהיתי'. זהו ה'חולם', להבדיל מה'חלום'." },
  { t: "דימוי", agent: false, txt: "ואז הם התנשקו, כאילו כדי לענות על שאלתי.", note: "הדימוי החדש הושפע ישירות מהמחשבה שקדמה לו — אך זה לא מרגיש כך תוך כדי החלום. זו בדיוק ההיררכיה שהמאמר מפרק." }
];

export function ImgCycle() {
  const [i, setI] = useState(0);
  const s = LOOP[i];
  return (
    <>
      <p className="glab-lead">
        הדוגמה שפותחת את המאמר, מיומן החלומות האישי של המחברת. לחצי שלב-שלב וראי איך
        <strong> מחשבה מייצרת דימוי</strong> ולא רק להפך.
      </p>
      <div className="glab-controls">
        <Seg label="השלב" options={LOOP.map((x, j) => ({ value: String(j), label: `${j + 1} · ${x.t}` }))} value={String(i)} onChange={(v) => setI(+v)} />
      </div>
      <Fig label="מעגל דימוי-מחשבה-דימוי" height={168} w={620}>
        {LOOP.map((x, j) => {
          const cx = 118 + j * 192, on = j === i;
          return (
            <g key={j} style={{ cursor: "pointer" }} onClick={() => setI(j)}>
              <rect x={cx - 84} y="20" width="168" height="62" rx="12"
                fill={on ? (x.agent ? "#e8f1fc" : "#f0ebf9") : "#f7f8f8"}
                stroke={on ? (x.agent ? "#257de0" : "#8265ae") : "#dfe6e3"} strokeWidth={on ? 2.4 : 1} />
              <text x={cx} y="42" textAnchor="middle" style={{ font: "600 12px system-ui", fill: on ? (x.agent ? "#17568f" : "#5b4580") : "#8a9a92" }}>{x.t}</text>
              <text x={cx} y="62" textAnchor="middle" style={{ font: "10.5px system-ui", fill: "#8a9a92" }}>{x.agent ? "עם סוכנות" : "ללא סוכנות"}</text>
              {j < 2 && <path d={`M ${cx + 88} 51 L ${cx + 100} 51`} stroke="#8a9a92" strokeWidth="1.6" markerEnd="url(#ar-ic)" />}
            </g>
          );
        })}
        <defs><marker id="ar-ic" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 z" fill="#8a9a92" /></marker></defs>
        <foreignObject x="24" y="92" width="572" height="62">
          <div dir="rtl" style={{ font: "13.5px system-ui", color: "#163c2b", textAlign: "center", lineHeight: 1.5 }}>
            <strong>{s.txt}</strong>
          </div>
        </foreignObject>
      </Fig>
      <Note tone={s.agent ? "good" : "warn"}>{s.note}</Note>
    </>
  );
}

/* ---------------------------------------------------------------- 7. Two cognitive styles */
const STYLES = [
  { k: "verb", n: "סגנון מילולי / סמנטי", col: "#00b894",
    what: "האדם נמשך לאסוציאציות מופשטות וסמנטיות — דיבור פנימי מילולי, לרוב מעריך ושיפוטי.",
    ex: "\"את חסרת ערך\" — הערכות עצמיות שליליות מופשטות, ביקורת עצמית מילולית.",
    psy: "מנבא נטייה לדיכאון (Shahar, 2015).",
    img: "אין בו דימויים בולטים." },
  { k: "pict", n: "סגנון ציורי / דמוי-חלום", col: "#8265ae",
    what: "אסוציאציות של דימוי-מחשבה-דימוי, עם שליטה סוכנית מופחתת בדימויים. הדימוי הוא הכוח המניע.",
    ex: "לדמיין את עצמך שוב ושוב קורבן להתעללות בדרכים חדשות ושונות (Somer, 2021).",
    psy: "מנבא OCD, הפרעות דיסוציאטיביות וחלימה בהקיץ לא-מסתגלת.",
    img: "דימויים חודרניים — או מפתים." }
];

export function DreamStyle() {
  const [k, setK] = useState("pict");
  const s = STYLES.find(x => x.k === k);
  return (
    <>
      <p className="glab-lead">
        ההבחנה שהמאמר מציע מחליפה את התוויות הכלליות של <strong>mind-wandering</strong> ושל
        "חשיבה לא-במשימה": לא <em>כמה</em> המחשבה נודדת, אלא <strong>באיזה חומר היא עשויה</strong>.
      </p>
      <div className="glab-controls">
        <Seg label="הסגנון" options={STYLES.map(x => ({ value: x.k, label: x.n }))} value={k} onChange={setK} />
      </div>
      <table className="cons-table">
        <tbody>
          <tr><th style={{ width: "24%" }}>מה מאפיין אותו</th><td>{s.what}</td></tr>
          <tr><th>דוגמה</th><td>{s.ex}</td></tr>
          <tr><th>תפקיד הדימוי</th><td>{s.img}</td></tr>
          <tr><th>למה הוא מנבא</th><td>{s.psy}</td></tr>
        </tbody>
      </table>
      <Note tone="good">
        <strong>שימי לב לסייג החשוב: </strong>זהו מודל <strong>diathesis-stress</strong>. הטענה אינה
        שחשיבה דמוית-חלום היא בהכרח מל-אדפטיבית, אלא שכל סגנון קוגניטיבי מכין נטייה
        לסוגים מסוימים של פסיכופתולוגיה <strong>מול סטרסורים מסוימים</strong>. בשני הסגנונות,
        מה שקשור למצוקה הוא תחושת חוסר השליטה והאוטומטיות.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 8. MD differential diagnosis */
const MDD = [
  { k: "md", n: "חלימה בהקיץ לא-מסתגלת", nov: "חדש ושונה בכל פרק", mot: "חיפוש תגמול — כמו התמכרות התנהגותית", aff: "מספקת בטווח הקצר", con: "מוגבלת בנושאי-על עקביים, כמו אופרת סבון", col: "#8265ae" },
  { k: "ocd", n: "אובססיות", nov: "קבוע ומוגבל", mot: "הימנעות מאיום", aff: "מצערת ומטרידה", con: "קבועה ומוגבלת מאוד", col: "#f47230" },
  { k: "rum", n: "רומינציה", nov: "קבוע ומוגבל", mot: "ניסיון כושל לפתור", aff: "מצערת", con: "קבועה ומוגבלת מאוד", col: "#f2a600" },
  { k: "fla", n: "פלשבקים פוסט-טראומטיים", nov: "חזרה על אותו תוכן", mot: "חודרני ללא מוטיבציה", aff: "מציפה", con: "קבועה ומוגבלת מאוד", col: "#ec4647" }
];

export function MdDiff() {
  const [k, setK] = useState("md");
  const m = MDD.find(x => x.k === k);
  return (
    <>
      <p className="glab-lead">
        זו האבחנה המבדלת שקלינאי המכיר MD יודע לעשות. <strong>הקריטריון המכריע הוא החידוש:</strong>
        ב-MD כל פרק הוא סיפור חדש; בשלוש האחרות התוכן קבוע ומוגבל.
      </p>
      <div className="glab-controls">
        <Seg label="התופעה" options={MDD.map(x => ({ value: x.k, label: x.n }))} value={k} onChange={setK} />
      </div>
      <table className="cons-table">
        <tbody>
          <tr><th style={{ width: "24%" }}>חידוש התוכן</th><td>{m.nov}</td></tr>
          <tr><th>המוטיבציה</th><td>{m.mot}</td></tr>
          <tr><th>הגוון הרגשי</th><td>{m.aff}</td></tr>
          <tr><th>מידת הכבילוּת</th><td>{m.con}</td></tr>
        </tbody>
      </table>
      <Note tone="warn">
        שימי לב ש-MD היא <strong>גם ספונטנית מאוד וגם כבולה מאוד</strong> בו-זמנית: ספונטנית בתכנים
        המתחדשים, כבולה בדחף הכפייתי לעסוק בה ובנושאי-העל הקבועים. זו בדיוק הנקודה שבגללה
        המאמר טוען שההבחנה הפשוטה בין מחשבה ספונטנית למחשבה ממוקדת-מטרה אינה מספקת.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 9. Kluft's four factors */
const KLUFT = [
  { n: "יכולת גנטית לדיסוציאציה", d: "נטייה מולדת להתנתק. זהו גורם הפגיעוּת הבסיסי, שבלעדיו שאר הגורמים אינם מספיקים.", k: "1" },
  { n: "טראומה בין-אישית", d: "טראומה שמציפה את ההתמודדות הלא-דיסוציאטיבית. זהו הגורם שמודל הטראומה מציב במרכז.", k: "2" },
  { n: "גורמים סוציו-תרבותיים והקשריים", d: "גורמים שמעצבים ומחזקים את ההרחבה הסובייקטיבית ואת ההאנשה של מצבי-העצמי. זהו הגורם שהמאמר טוען שהרשתות החברתיות פועלות דרכו.", k: "3" },
  { n: "היעדר חוויות מרגיעות ומשקמות", d: "העדר ההתערבות או ההקלה שהיו מונעות את התקבעות הדפוס.", k: "4" }
];

export function DidKluft() {
  const [i, setI] = useState(2);
  const f = KLUFT[i];
  return (
    <>
      <p className="glab-lead">
        המסגרת האטיולוגית של <strong>קלופט</strong> מונה ארבעה גורמים. שימי לב במיוחד
        לגורם השלישי — <strong>הוא קיים במודל מזה עשרות שנים</strong>, והמאמר טוען שהרשתות
        החברתיות פועלות בדיוק דרכו.
      </p>
      <Fig label="ארבעת הגורמים של קלופט" height={120} w={620}>
        {KLUFT.map((x, j) => {
          const X = 14 + j * 150, on = j === i;
          return (
            <g key={j} style={{ cursor: "pointer" }} onClick={() => setI(j)}>
              <rect x={X} y="16" width="138" height="82" rx="11"
                fill={on ? "#8265ae" : "#f5f3fa"} stroke={on ? "#5b4580" : "#ded6ec"} strokeWidth={on ? 2.2 : 1} />
              <text x={X + 69} y="40" textAnchor="middle" style={{ font: "700 15px system-ui", fill: on ? "#fff" : "#b5a7d0" }}>{x.k}</text>
              <foreignObject x={X + 7} y="46" width="124" height="48">
                <div dir="rtl" style={{ font: on ? "600 10.5px system-ui" : "10.5px system-ui", color: on ? "#fff" : "#8a9a92", textAlign: "center", lineHeight: 1.3 }}>{x.n}</div>
              </foreignObject>
            </g>
          );
        })}
      </Fig>
      <table className="cons-table">
        <tbody>
          <tr><th style={{ width: "24%" }}>גורם {f.k}</th><td>{f.d}</td></tr>
        </tbody>
      </table>
      <Note tone="good">
        <strong>למה זה חשוב לטיעון: </strong>המאמר אינו טוען ש-DID היא סוציוגנית. הוא טוען
        שה<strong>מודלים האטיולוגיים המבוססים מכירים ממילא</strong> בתפקידם של גורמים
        סוציו-תרבותיים בעיצוב ובחיזוק ההרחבה של מצבי-העצמי. ולכן ההשפעה המקוונת אינה
        סתירה למודל הטראומה — היא פועלת דרך גורם שכבר נמצא בו.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 10. Four presentation types */
const DIDT = [
  { k: "gen", n: "אותנטי", col: "#00b894",
    d: "DID ממשי, הנובע מהתעללות כרונית ומוקדמת בילדות.",
    sign: "סבל ומצוקה קיצוניים; קומורבידיות רחבה — PTSD, הפרעות מצב-רוח חמורות, שימוש בחומרים, הפרעות אכילה וסכנה עצמית; שיעורי קורבנוּת גבוהים מאוד גם בבגרות.",
    att: "הססנות, אמביוולנטיות או בושה בדיון בסימפטומים דיסוציאטיביים. לעיתים התנגדות לאבחנה או דחייתה." },
  { k: "exa", n: "אותנטי אך מוגזם", col: "#f2a600",
    d: "DID ממשי שבו חומרת הסימפטומים, הנכות או היסטוריית הטראומה מורחבות.",
    sign: "תיאורי מקרה מדווחים על הרחבה כזו כדי להימנע מהשלכות של התנהגות פלילית או בעייתית.",
    att: "שילוב — יש בסיס ממשי, אך גם הגזמה שמשרתת מטרה." },
  { k: "imi", n: "חיקויי (imitative)", col: "#257de0",
    d: "המונח של Boon ו-Draijer לאנשים המאמינים בטעות שיש להם אבחנת DID.",
    sign: "חסרות הקומורבידיות המורכבות של ההפרעה, וחסרה ההימנעות או האמביוולנטיות כלפי הדיסוציאציה. לעיתים מודעות חריגה למצבי-העצמי עם מעט מאוד קונפליקט ביניהם או מעט אמנזיה — או לחלופין, ובאופן גם הוא אטיפי, דיווח על אמנזיה מוחלטת.",
    att: "הקסמוּת מ-DID, והנאה מלחשוב, לכתוב ולדבר על מצבי-עצמי שונים. ניגוד חד להכחשה ולאי-הנוחות שמאפיינות את רוב האנשים עם DID." },
  { k: "mal", n: "העמדת פנים ופקטישיוס", col: "#ec4647",
    d: "Malingering הוא דיווח מכוון על סימפטומים לשם רווח אישי — כסף או הקלה בסנקציה משפטית. הפרעה פקטישיוס דורשת שהסימפטומים מדווחים בכזב אך לא רק לשם רווח חיצוני, אלא גם לצרכים נפשיים.",
    sign: "מי שמזייף DID מאמץ סטריאוטיפים תקשורתיים של ההפרעה, שקל ללמוד ולחקות — אך מפספס את הביטויים העדינים והפחות מוכרים, כמו דיכאון וסימפטומים סומטיים.",
    att: "ושימי לב לממצא: נמצאו שיעורים גבוהים של התעללות בילדות ושל דיסוציאציה דווקא אצל מאובחנים בהפרעה פקטישיוס." }
];

export function DidTypes() {
  const [k, setK] = useState("imi");
  const d = DIDT.find(x => x.k === k);
  return (
    <>
      <p className="glab-lead">
        המאמר שוקל את האפשרות שקבוצת המאבחנים-העצמיים כוללת <strong>ארבעה סוגים</strong> בו-זמנית.
        ההבחנה ביניהם היא בדיוק הסיבה שהמאמר מדגיש הערכה זהירה ומותאמת-אישית.
      </p>
      <div className="glab-controls">
        <Seg label="הסוג" options={DIDT.map(x => ({ value: x.k, label: x.n }))} value={k} onChange={setK} />
      </div>
      <table className="cons-table">
        <tbody>
          <tr><th style={{ width: "24%" }}>מה זה</th><td>{d.d}</td></tr>
          <tr><th>סימני היכר</th><td>{d.sign}</td></tr>
          <tr><th>היחס לאבחנה</th><td>{d.att}</td></tr>
        </tbody>
      </table>
      <Note tone="warn">
        <strong>הניגוד שמבחין הכי טוב: </strong>רוב האנשים עם DID מראים
        <strong> הססנות, אמביוולנטיות או בושה</strong> בדיון בסימפטומים — ומטה-אנליזה עדכנית
        מצאה מתאם עקבי בין בושה לדיסוציאציה. ולכן הצגה של DID ברשתות
        כ<strong>מצב כיפי ומעניין</strong>, יחד עם טענת זהות נחרצת בלי אבחנה מקצועית,
        מנוגדת לניסיון הקליני ולמחקר על הפנומנולוגיה של ההפרעה.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 11. The two vignettes */
const VIGN = [
  { k: "c", n: "קורטני, בת 19",
    story: "מגיעה עם רשימת \"alters in my system\" בגילאי 7 עד 19. ה-alters בעלי תכונות שונות ש\"עוזרות לה עם חרדה\", בעיקר באינטראקציות חברתיות. היא מדווחת שהם הופיעו לראשונה בגיל 12, אחרי שלמדה על DID מצפייה ב\"אנשים עם DID\" ביוטיוב. יש לה רק חברים מקוונים.",
    tr: "תאונת דרכים כפעוטה, ובריונות מצד בני גילה לאורך כל שנות הלימודים.",
    mid: "אישרה אובדן זמן וחוויות של \"coming to\".",
    miss: "בניגוד לאנשים עם DID — אין מאבק פנימי, אין סבל רגשי, אין פלשבקים, ואין מצבי-עצמי רודפניים.",
    concl: "מצבי-העצמי נראים כעוזרים פנימיים המסייעים בקשיים חברתיים. הם התפתחו מחשיפה לרשתות ולא מהתעללות קיצונית וכרונית. אף שהיא חווה כנראה דה-פרסונליזציה ודה-ריאליזציה קלות, ה-alters נראים חיקויִיים בעיקרם — אמצעי לנחם את עצמה ולהשתלב בקבוצות מקוונות.", col: "#257de0" },
  { k: "f", n: "פיונה, בת 13",
    story: "מתארת שהיא מבלה שעות רבות ביום מאז גיל תשע בעולם פנטזיה מורכב, עם חברים דמיוניים המבוססים על דמויות מהאינטרנט. בשנתיים האחרונות שמה לב שחלק מהחברים הללו נחווים כ\"חלקים ממני\". הרשימה שלה כוללת חברים דמיוניים, \"עוזרים\" ו\"חלקים כועסים\".",
    tr: "התעללות רגשית ופיזית תוך-משפחתית, שוד פריצה לבית בגיל שמונה, ובריונות בבית הספר.",
    mid: "אישרה-יתר את כל סולמות התוקף (פרט ל-defensiveness) ואת כל הסימפטומים הדיסוציאטיביים.",
    miss: "יש אצלה מצבים רודפניים — טיפוסיים לתצורות זהות דיסוציאטיביות קשורות-טראומה.",
    concl: "מצבי-העצמי שלה נראים כתערובת של עוזרים, חברים דמיוניים וישויות מבוססות-טראומה. כלומר תערובת של מצבי-עצמי קשורי-טראומה ואולי גם מצבי-עצמי חיקויִיים מושפעי-רשתות.", col: "#8265ae" }
];

export function DidVign() {
  const [k, setK] = useState("c");
  const v = VIGN.find(x => x.k === k);
  return (
    <>
      <p className="glab-lead">
        שתי הווינייטות במאמר הן <strong>בדיוניות</strong> — הן נבנו מניסיון קליני והדרכה של
        המחברים. ההשוואה ביניהן היא מה שמלמד: אותה הצגה מקוונת, שני פרופילים שונים לגמרי.
      </p>
      <div className="glab-controls">
        <Seg label="המקרה" options={VIGN.map(x => ({ value: x.k, label: x.n }))} value={k} onChange={setK} />
      </div>
      <table className="cons-table">
        <tbody>
          <tr><th style={{ width: "22%" }}>ההצגה</th><td>{v.story}</td></tr>
          <tr><th>היסטוריית טראומה</th><td>{v.tr}</td></tr>
          <tr><th>ב-MID</th><td>{v.mid}</td></tr>
          <tr><th>הממצא המבחין</th><td>{v.miss}</td></tr>
        </tbody>
      </table>
      <Note tone={k === "c" ? "warn" : "good"}>{v.concl}</Note>
      <Note tone="good">
        <strong>המשותף לשתיהן: </strong>שתיהן ניווטו גיבוש זהות עצמית על רקע דרגות שונות של
        מצוקת ילדות, כולל הטרדה ובידוד מצד בני גילן בבית הספר בזמן ההערכה. ולשתיהן,
        ההזדהות כאדם עם DID היא <strong>חלק מהנורמות המכוונות של הרשתות החברתיות
        המקוונות שלהן</strong> — ובהינתן הבריונות בבית הספר, רשתות החברים המקוונות
        שלהן חשובות במיוחד.
      </Note>
    </>
  );
}

export const CONS_ART_WIDGETS = {
  hyphist: HypHist, hypphen: HypPhen, hypdmn: HypDmn, aiidep: AiiDep, agencyparadox: AgencyParadox,
  imgcycle: ImgCycle, dreamstyle: DreamStyle, mddiff: MdDiff,
  didkluft: DidKluft, didtypes: DidTypes, didvign: DidVign
};
