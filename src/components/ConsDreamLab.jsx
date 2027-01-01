import React, { useState } from "react";
import { Rich, Seg, Note, Slider, C } from "./labKit";

const Fig = ({ label, children, height = 230, w = 620 }) => (
  <div className="ilab-fig">
    <svg viewBox={`0 0 ${w} ${height}`} role="img" aria-label={label} direction="ltr" style={{ width: "100%", height: "auto" }}>{children}</svg>
  </div>
);

/* ------------------------------------------------- 1. two families of theories */
const FAM = {
  fun: {
    n: "לחלומות יש תפקיד",
    who: "Revonsuo · Nielsen & Levin · Stickgold · Walker",
    claim: "חלומות — גם כאלה שלא נזכרים — מעבדים את הזיכרונות שלנו, את הרגשות, ולמידה בסגנון מציאות מדומה.",
    key: "הטענה החזקה: גם חלום שנשכח כליל עשה את עבודתו.",
    test: "אם זה נכון, אמורות להימצא השפעות התנהגותיות של חלימה שאינה נזכרת — וזו בדיוק הנקודה הקשה להוכחה."
  },
  epi: {
    n: "חלומות הם אפיפנומן",
    who: "Domhoff · Foulkes · Flanagan",
    claim: "לא. חלומות הם תוצר לוואי דקורטיבי — spandrel — של דמיון חיי הערות.",
    key: "ה-spandrel הוא מונח מגולד ולוונטין: מבנה שנוצר כתוצר צדדי של מבנה אחר, ואינו הסתגלות בפני עצמו.",
    test: "אם זה נכון, אפשר לצפות שחלימה תתואם עם יכולות דמיון בערות — אך לא תוסיף דבר מעבר להן."
  },
  emp: {
    n: "התיאוריה האמפתית",
    who: "Blagrove et al. (2026)",
    claim: "התפקיד אינו בתוך השינה אלא אחריה: שיתוף החלום עם אדם אחר מגביר אמפתיה כלפי מי שמשתף.",
    key: "וזו עמדת ביניים: היא אינה מחייבת שום תפקיד תוך-שנתי. היא יכולה לקבל שחלימה התפתחה כ-spandrel, ורק אז 'גויסה'.",
    test: "ההבחנה המכרעת: within-sleep function מול post-sleep function. רק השנייה נדרשת כאן."
  }
};

export function DreamFunc() {
  const [k, setK] = useState("fun");
  const f = FAM[k];
  return (
    <>
      <p className="glab-lead">
        בלגרוב מציב את השאלה המרכזית: <strong>האם לחלומות יש תפקיד?</strong> ומצייר שתי משפחות תיאוריות
        קלאסיות — ואז מציע שלישית משלו.
      </p>
      <div className="glab-controls">
        <Seg label="משפחת תיאוריות" value={k} onChange={setK} options={[
          { value: "fun", label: "יש תפקיד" }, { value: "epi", label: "אפיפנומן" }, { value: "emp", label: "אמפתיה" }
        ]} />
      </div>
      <Fig label="שתי משפחות התיאוריות" height={150} w={620}>
        {[["fun", 30, "יש תפקיד"], ["epi", 240, "אפיפנומן"], ["emp", 450, "אמפתיה"]].map(([key, x, lbl]) => (
          <g key={key} onClick={() => setK(key)} style={{ cursor: "pointer" }}>
            <rect x={x} y="28" width="140" height="94" rx="10"
              fill={k === key ? "#efe9fa" : "#f7f8f8"} stroke={k === key ? "#8265ae" : "#dfe6e3"} strokeWidth={k === key ? 2.5 : 1.5} />
            <foreignObject x={x + 8} y="38" width="124" height="76">
              <div dir="rtl" style={{ fontSize: 12.5, lineHeight: 1.35, textAlign: "center", color: k === key ? "#4a3570" : "#6b7a73", fontWeight: k === key ? 700 : 500 }}>{lbl}</div>
            </foreignObject>
          </g>
        ))}
      </Fig>
      <table className="cons-table">
        <tbody>
          <tr><th>מי</th><td dir="ltr" style={{ textAlign: "right" }}>{f.who}</td></tr>
          <tr><th>הטענה</th><td><Rich text={f.claim} /></td></tr>
          <tr><th>הנקודה</th><td><Rich text={f.key} /></td></tr>
          <tr><th>מה היה מכריע</th><td><Rich text={f.test} /></td></tr>
        </tbody>
      </table>
      <Note tone="warn">
        <Rich text={"**המסקנה של בלגרוב עצמו, בסוף ההרצאה**: אנחנו יודעים מה **גורם** לחלומות ולסיוטים להתרחש. אבל השאלה אם יש להם **תפקיד**, או שהם אפיפנומן — נותרה פתוחה."} />
      </Note>
    </>
  );
}

/* ------------------------------------------------- 2. the San Francisco earthquake */
export function NmQuake() {
  const [show, setShow] = useState("any");
  const d = show === "any"
    ? { ca: 100, az: 50, lbl: "סיוטים בכלל", note: "תדירות הסיוטים הייתה גבוהה פי שניים בערך בקרב 92 הסטודנטים מאזור מפרץ סן-פרנסיסקו לעומת 97 נבדקי הביקורת בטוסון, אריזונה." }
    : { ca: 40, az: 5, lbl: "סיוטים על רעידת אדמה", note: "לאורך שלושה שבועות, כ-40% מנבדקי אזור המפרץ דיווחו על סיוט אחד או יותר על רעידת אדמה — לעומת 5% בלבד באריזונה." };
  const scale = show === "any" ? 1 : 2.4;
  return (
    <>
      <p className="glab-lead">
        <strong>Wood ועמיתיו (1992)</strong> בדקו מה עשתה רעידת האדמה של 1989 בסן-פרנסיסקו לסיוטים של סטודנטים.
        זהו המחקר הקלאסי על <strong>השפעת דחק אקוטי על תדירות סיוטים</strong>.
      </p>
      <div className="glab-controls">
        <Seg label="מה מודדים" value={show} onChange={setShow} options={[
          { value: "any", label: "סיוטים בכלל" }, { value: "quake", label: "סיוטים על רעידה" }
        ]} />
      </div>
      <Fig label="סיוטים בקליפורניה מול אריזונה" height={190} w={620}>
        <line x1="90" y1="156" x2="580" y2="156" stroke="#dfe6e3" strokeWidth="2" />
        {[["קליפורניה", d.ca, 150, C.orange], ["אריזונה", d.az, 350, C.blue]].map(([n, v, x, col]) => {
          const h = Math.max(4, v * scale);
          return (
            <g key={n}>
              <rect x={x} y={156 - h} width="86" height={h} rx="4" fill={col} />
              <foreignObject x={x - 14} y="160" width="114" height="26">
                <div dir="rtl" style={{ fontSize: 12.5, textAlign: "center", color: "#6b7a73" }}>{n}</div>
              </foreignObject>
              <text x={x + 43} y={156 - h - 8} textAnchor="middle" fontSize="13.5" fontWeight="700" fill="#163c2b">
                {show === "any" ? (v === 100 ? "פי 2" : "בסיס") : v + "%"}
              </text>
            </g>
          );
        })}
        <foreignObject x="90" y="14" width="490" height="24">
          <div dir="rtl" style={{ fontSize: 12.5, color: "#8a9a92", textAlign: "center" }}>{d.lbl}</div>
        </foreignObject>
      </Fig>
      <Note tone="good"><Rich text={d.note} /></Note>
      <Note tone="warn">
        <Rich text={"**שימי לב להבחנה**: לא רק **יותר** סיוטים, אלא **יותר סיוטים על התוכן הספציפי** — ופי שמונה בערך. זה מה שהופך את הממצא לרלוונטי לתיאוריות של עיבוד זיכרון רגשי בחלום, ולא רק לעוררות כללית."} />
      </Note>
    </>
  );
}

/* ------------------------------------------------- 3. theories of nightmares */
const NMT = {
  and: {
    n: "מודל ה-AND",
    full: "Affective Network Dysfunction — Nielsen & Levin (2007), Sleep Medicine Reviews",
    core: "חלומות מסירים את זיכרונות הפחד שלנו בכך שהם משלבים אותם עם זיכרונות, סצנות ורגשות אחרים.",
    nm: "הסיוט מתרחש כאשר התפקוד הזה **נכשל**.",
    frame: "זהו מודל של **כשל בתפקוד**: הסיוט הוא התקלקלות של מנגנון מועיל.",
    pred: "ולכן: חלום שמשלב את הפחד עם הקשרים חדשים הוא חלום מוצלח, והסיוט החוזר ונשנה הוא הכישלון המובהק ביותר."
  },
  tst: {
    n: "תיאוריית סימולציית האיום",
    full: "Threat Simulation Theory — Revonsuo",
    core: "בחלומות ובסיוטים אנחנו **מתאמנים** בהתגברות על הנסיבות שיוצרות פחד, כמו במציאות מדומה.",
    nm: "הסיוט אינו כשל — הוא **התפקוד עצמו, במלוא עוצמתו**.",
    frame: "זוהי תיאוריה **אבולוציונית**: מי שמסמלץ טוב יותר, יש לו יותר צאצאים.",
    pred: "ולכן: תוכן האיום בחלומות אמור להיות מוטה לאיומים אבולוציוניים עתיקים, ולא אקראי."
  },
  sps: {
    n: "רגישות עיבוד חושי",
    full: "Sensory Processing Sensitivity — Carr & Nielsen (2017), Carr et al. (2021)",
    core: "אנשים רגישים מאוד (HSP) מגיבים **יותר** גם לסביבות חיוביות וגם לסביבות שליליות מאשר אנשים פחות רגישים.",
    nm: "הנטייה לסיוטים נובעת מרגישות גבוהה שפגשה חוויות שליליות — אך אותה רגישות עצמה מניבה **תוצאות חיים חיוביות בסביבות חיוביות**.",
    frame: "זוהי מסגרת של **רגישות דיפרנציאלית**, ולא של פגם: הנטייה לסיוטים אינה תכונה שלילית.",
    pred: "ולכן: בעלי SPS גבוה אכן פגיעים יותר לפסיכופתולוגיה מבעלי SPS נמוך — אבל הכיוון תלוי בסביבה."
  }
};

export function NmTheories() {
  const [k, setK] = useState("and");
  const t = NMT[k];
  return (
    <>
      <p className="glab-lead">
        שלוש התיאוריות מסבירות <strong>למה חלק מהאנשים מקבלים סיוטים</strong> — ושימי לב שהן חלוקות
        בשאלה הבסיסית ביותר: האם הסיוט הוא כשל, או התפקוד עצמו?
      </p>
      <div className="glab-controls">
        <Seg label="תיאוריה" value={k} onChange={setK} options={[
          { value: "and", label: "AND" }, { value: "tst", label: "סימולציית איום" }, { value: "sps", label: "רגישות (SPS)" }
        ]} />
      </div>
      <Fig label="כשל מול תפקוד" height={132} w={620}>
        <rect x="40" y="34" width="240" height="66" rx="10" fill={k === "and" ? "#efe9fa" : "#f7f8f8"} stroke={k === "and" ? "#8265ae" : "#dfe6e3"} strokeWidth={k === "and" ? 2.5 : 1.5} />
        <rect x="340" y="34" width="240" height="66" rx="10" fill={k === "tst" ? "#efe9fa" : "#f7f8f8"} stroke={k === "tst" ? "#8265ae" : "#dfe6e3"} strokeWidth={k === "tst" ? 2.5 : 1.5} />
        <foreignObject x="48" y="44" width="224" height="50">
          <div dir="rtl" style={{ fontSize: 12.5, lineHeight: 1.35, textAlign: "center", color: "#4a3570" }}>הסיוט = <strong>כשל</strong> של מנגנון מועיל</div>
        </foreignObject>
        <foreignObject x="348" y="44" width="224" height="50">
          <div dir="rtl" style={{ fontSize: 12.5, lineHeight: 1.35, textAlign: "center", color: "#4a3570" }}>הסיוט = <strong>התפקוד עצמו</strong>, במלוא עוצמתו</div>
        </foreignObject>
        <line x1="288" y1="67" x2="332" y2="67" stroke="#c9bfdd" strokeWidth="2" strokeDasharray="4 4" />
        <foreignObject x="40" y="104" width="540" height="24">
          <div dir="rtl" style={{ fontSize: 12, color: "#8a9a92", textAlign: "center" }}>ומודל ה-SPS אינו על הציר הזה כלל — הוא על מי שפגיע מלכתחילה</div>
        </foreignObject>
      </Fig>
      <table className="cons-table">
        <tbody>
          <tr><th>התיאוריה</th><td><strong>{t.n}</strong> — <span dir="ltr">{t.full}</span></td></tr>
          <tr><th>מה היא אומרת</th><td><Rich text={t.core} /></td></tr>
          <tr><th>מהו הסיוט</th><td><Rich text={t.nm} /></td></tr>
          <tr><th>סוג ההסבר</th><td><Rich text={t.frame} /></td></tr>
          <tr><th>מה נובע</th><td><Rich text={t.pred} /></td></tr>
        </tbody>
      </table>
    </>
  );
}

/* ------------------------------------------------- 4. PTSD sleep comorbidity */
const PT = [
  { n: "קשיי הירדמות ושמירת שינה", ptsd: 70, gen: null, note: "כ-70% מהאנשים עם PTSD מדווחים על קושי ביזימת שינה ובשמירתה. ונדודי שינה שקדמו לטראומה עשויים להיות מנבא חשוב — או גורם סיכון עצמאי — להתפתחות PTSD." },
  { n: "דום נשימה חסימתי (OSA)", ptsd: 69, gen: 5, note: "בכלל האוכלוסייה ההערכות נעות בין 3 ל-7 אחוזים אצל גברים ובין 2 ל-5 אחוזים אצל נשים. אבל ל-69% מהוותיקים עם PTSD היה מדד אפנאה-היפופנאה (AHI) מעל 10 — כלומר OSA קל לפחות." },
  { n: "תנועות גפיים מחזוריות (PLMD)", ptsd: 33, gen: 7, note: "תנועות גפיים סטריאוטיפיות מאוד במהלך השינה, בעיקר בשינה שאינה REM, ולעיתים קרובות עם עוררות חלקית או יקיצה. ‏4 עד 11 אחוזים באוכלוסייה הבוגרת, אך 33% בקבוצת PTSD — בין 2 ל-33 תנועות בשעה, לעומת 0% בקבוצת הביקורת הבריאה. וזה עשוי לתרום לנדודי השינה." }
];

export function PtsdSleep() {
  const [i, setI] = useState(1);
  const p = PT[i];
  return (
    <>
      <p className="glab-lead">
        הסיוטים ב-PTSD אינם עומדים לבדם. בלגרוב מראה שהם יושבים בתוך <strong>מצבור שלם של הפרעות שינה</strong>,
        בשיעורים גבוהים בהרבה מאשר באוכלוסייה הכללית.
      </p>
      <Fig label="הפרעות שינה ב-PTSD" height={200} w={620}>
        <line x1="60" y1="158" x2="590" y2="158" stroke="#dfe6e3" strokeWidth="2" />
        {PT.map((r, j) => {
          const x = 90 + j * 165;
          const on = j === i;
          const hp = r.ptsd * 1.28, hg = (r.gen || 0) * 1.28;
          return (
            <g key={r.n} onClick={() => setI(j)} style={{ cursor: "pointer" }}>
              <rect x={x} y={158 - hp} width="54" height={hp} rx="4" fill={on ? C.orange : "#f6c6a8"} />
              {r.gen !== null && <rect x={x + 60} y={158 - hg} width="54" height={hg} rx="4" fill={on ? C.blue : "#b8d4f2"} />}
              <text x={x + 27} y={158 - hp - 7} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#163c2b">{r.ptsd}%</text>
              {r.gen !== null && <text x={x + 87} y={158 - hg - 7} textAnchor="middle" fontSize="12" fill="#6b7a73">~{r.gen}%</text>}
              <foreignObject x={x - 18} y="162" width="150" height="34">
                <div dir="rtl" style={{ fontSize: 11.5, lineHeight: 1.25, textAlign: "center", color: on ? "#163c2b" : "#8a9a92", fontWeight: on ? 700 : 400 }}>{r.n}</div>
              </foreignObject>
            </g>
          );
        })}
        <rect x="430" y="16" width="12" height="12" rx="2" fill={C.orange} />
        <foreignObject x="446" y="12" width="60" height="22"><div dir="rtl" style={{ fontSize: 11.5, color: "#6b7a73" }}>PTSD</div></foreignObject>
        <rect x="508" y="16" width="12" height="12" rx="2" fill={C.blue} />
        <foreignObject x="524" y="12" width="70" height="22"><div dir="rtl" style={{ fontSize: 11.5, color: "#6b7a73" }}>כללית</div></foreignObject>
      </Fig>
      <Note tone="warn"><Rich text={`**${p.n}** — ${p.note}`} /></Note>
      <table className="cons-table">
        <thead><tr><th></th><th>סיוט אידיופתי</th><th>סיוט פוסט-טראומטי</th></tr></thead>
        <tbody>
          <tr><th>חזרתיות</th><td>משתנה</td><td>סביר יותר שיהיה <strong>חזרתי</strong></td></tr>
          <tr><th>עיתוי בלילה</th><td>בדרך כלל מאוחר, עם ה-REM הארוך</td><td>סביר יותר שיופיע <strong>מוקדם יותר בלילה</strong></td></tr>
          <tr><th>מקור</th><td>ספונטני או מסיבה לא ידועה</td><td>קשור לאירוע מזוהה</td></tr>
        </tbody>
      </table>
      <Note tone="good">
        <Rich text={"**ומה שקורה כשמשתפרים**: חלומות שבתחילה כוללים מידה כלשהי של **שחזור** של הטראומה שנחוותה, נוטים להיות מלווים אחר כך בחלומות שסביר יותר שיכילו **ייצוגים סמליים או עיוותים** של הטראומה, וכן התייחסויות לחיי הערות היומיומיים של החולם. והשינויים הללו בתוכן החלום יכולים להיות מקבילים לשיפור במצב הפוסט-טראומטי."} />
      </Note>
    </>
  );
}

/* ------------------------------------------------- 5. Imagery Rehearsal Therapy */
const IRT = [
  { n: "שלב 1 · הכנסת הרעיון של דימוי", d: "מבקשים מהמטופל לדמיין שהוא מסדר מחדש רהיטים בחדר בביתו, במשך חמש עד עשר דקות.", why: "זה אינו עיסוק בסיוט כלל. המטרה היא לאמן את יכולת הדימוי עצמה, בהקשר ניטרלי לגמרי." },
  { n: "שלב 2 · בחירת סיוט ושינויו", d: "בפגישה הבאה בוחרים סיוט אחד. אין צורך לכתוב אותו — וכך נמנעת חשיפה. ההוראה היא פשוט \"שני אותו בכל דרך שהיא\".", why: "ההימנעות מכתיבה היא הנקודה הקריטית: IRT אינו טיפול חשיפה. וההוראה פתוחה בכוונה — אין תסריט נכון." },
  { n: "שלב 3 · חזרה יומית", d: "לחזור על החלום החדש כמה דקות בכל יום.", why: "החזרה היא מה שמייצר את השינוי, ולא התובנה על תוכן הסיוט." },
  { n: "שלב 4 · סיוט חדש כל 3 עד 7 ימים", d: "להמשיך בהוראות הללו מדי יום, ולשקול לעבוד על סיוט נוסף ולהפוך אותו לחלום חדש כל שלושה עד שבעה ימים.", why: "ולא צריך לטפל בכל סיוט כדי שהתהליך הטבעי יתרחש." }
];

export function IrtSteps() {
  const [i, setI] = useState(0);
  const s = IRT[i];
  return (
    <>
      <p className="glab-lead">
        <strong>Imagery Rehearsal Therapy</strong> — הפרוטוקול של Krakow ו-Zadra (Sleep Medicine Clinics, 2010).
        לחצי על כל שלב.
      </p>
      <Fig label="שלבי ה-IRT" height={110} w={620}>
        <line x1="60" y1="56" x2="560" y2="56" stroke="#dfe6e3" strokeWidth="2" />
        {IRT.map((r, j) => {
          const x = 70 + j * 160;
          const on = j === i;
          return (
            <g key={r.n} onClick={() => setI(j)} style={{ cursor: "pointer" }}>
              <circle cx={x} cy="56" r={on ? 17 : 13} fill={on ? "#8265ae" : "#e8e3f2"} stroke="#fff" strokeWidth="2.5" />
              <text x={x} y="61" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={on ? "#fff" : "#8265ae"}>{j + 1}</text>
            </g>
          );
        })}
      </Fig>
      <table className="cons-table">
        <tbody>
          <tr><th>{s.n}</th><td><Rich text={s.d} /></td></tr>
          <tr><th>למה דווקא כך</th><td><Rich text={s.why} /></td></tr>
        </tbody>
      </table>
      <Note tone="good">
        <Rich text={"**ההיגיון התיאורטי**: כך מתחזק הרעיון שסיוטים — גם סיוטים שחזוריים — **יכולים להשתנות**. קרקוב וזדרא מציעים ש-IRT **מפעיל מחדש תהליך טבעי** שבו סיוטים משתנים בהדרגה, כך שיעבדו את הסערה הרגשית שהטראומה יצרה."} />
      </Note>
      <Note tone="warn">
        <Rich text={"**הממצא שחשוב לזכור על טיפול**: טיפולים שמשפרים סיוטים ונדודי שינה מלווים בשיפור בחומרת הסימפטומים היומיים של PTSD, דיכאון וחרדה. **אבל ההפך אינו נכון** — טיפולי PTSD יכולים לשפר את השינה, אך **אינם מפחיתים סיוטים**. ולכן הסיוט דורש התערבות ייעודית."} />
      </Note>
      <Note tone="warn">
        <Rich text={"**וחלימה צלולה כטיפול**: מאמנים את הפרט להיות צלול בחלומות ובסיוטים. הממצאים (Holzinger et al., 2015): תחושות שליטה מוגברות, פחד מופחת מהשינה, עמדות משופרות כלפי חלימה, ועלייה בזיכרון חלומות שאינם סיוטים. **אבל** — יש גם סיוטים צלולים."} />
      </Note>
    </>
  );
}

/* ------------------------------------------------- 6. the lucid nightmare study */
const LN = {
  il: {
    n: "ישראל", n2: "אוניברסיטת בן-גוריון", m: 60, f: 244, age: "23.92 (2.17)",
    when: "תחילת 2026", scale: "Symptom Checklist",
    nm: [["LOC פנימי", ".002", ".977", 0], ["SCL (פסיכופתולוגיה)", ".425", "<.001", 1], ["תדירות זיכרון חלומות", ".666", "<.001", 1], ["גיל", "-.089", ".122", 0], ["מין", "-.121", ".648", 0]],
    ln: [["LOC פנימי", ".027", ".717", 0], ["SCL (פסיכופתולוגיה)", ".282", ".030", 1], ["תדירות זיכרון חלומות", ".195", ".012", 1], ["גיל", "-.082", ".181", 0], ["מין", ".398", ".146", 0]],
    fitnm: "התאמת המודל: p<0.001. ערכי pseudo R²: 0.24 ו-0.25.", fitln: "התאמת המודל: p=0.021. ערכי pseudo R²: 0.05 ו-0.05."
  },
  uk: {
    n: "בריטניה", n2: "אוניברסיטת סוונזי", m: 127, f: 378, age: "28.93 (14.01)",
    when: "שני מדגמים, 2024 ו-2025", scale: "General Health Questionnaire-12",
    nm: [["LOC פנימי", "-.013", ".410", 0], ["GHQ (פסיכופתולוגיה)", ".134", "<.001", 1], ["תדירות זיכרון חלומות", ".560", "<.001", 1], ["גיל", "-.029", "<.001", 1], ["מין", "-.690", ".002", 1]],
    ln: [["LOC פנימי", ".010", ".557", 0], ["GHQ (פסיכופתולוגיה)", ".102", ".002", 1], ["תדירות זיכרון חלומות", ".384", "<.001", 1], ["גיל", "-.001", ".946", 0], ["מין", "-.545", ".022", 1]],
    fitnm: "התאמת המודל: p<0.001. ערכי pseudo R²: 0.34 ו-0.34. הפרש המין — נשים גבוה מגברים.", fitln: "התאמת המודל: p<0.001. ערכי pseudo R²: 0.16 ו-0.16. הפרש המין — נשים גבוה מגברים."
  }
};

export function LucidNm() {
  const [c, setC] = useState("il");
  const [dv, setDv] = useState("ln");
  const s = LN[c];
  const rows = dv === "ln" ? s.ln : s.nm;
  return (
    <>
      <p className="glab-lead">
        המחקר המשותף של <strong>נירית סופר-דודק ומארק בלגרוב</strong>, שיוצג בכנס ה-IASD ה-43 באורגון ביוני 2026.
        השוואה של המתאמים בחיי הערות של תדירות <strong>סיוטים צלולים</strong> בישראל ובבריטניה.
      </p>
      <Note tone="good">
        <Rich text={"**הגדרת הסיוט הצלול**, בניסוח החדש שניתן למדגם הישראלי ולמדגם הבריטי של 2025, בעקבות Stumbrys (2018): **חלום עם רגשות שליליים חזקים, שבו החולם מודע לכך שהוא חולם, אך אינו מסוגל לשנות את העלילה המפחידה של הסיוט ו/או אינו מסוגל להתעורר ממנו במכוון.** (למדגם הבריטי של 2024 ניתנה הגדרה מוקדמת וצרה יותר: סיוט שבו אתה יודע שאתה חולם אך אינך מצליח להעיר את עצמך.)"} />
      </Note>
      <div className="glab-controls">
        <Seg label="מדגם" value={c} onChange={setC} options={[{ value: "il", label: "ישראל" }, { value: "uk", label: "בריטניה" }]} />
        <Seg label="המשתנה המוסבר" value={dv} onChange={setDv} options={[{ value: "ln", label: "סיוטים צלולים" }, { value: "nm", label: "סיוטים" }]} />
      </div>
      <table className="cons-table">
        <thead><tr><th>מנבא</th><th>אומדן</th><th>p</th><th>מובהק?</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]}>
              <th>{r[0]}</th>
              <td dir="ltr" style={{ textAlign: "right" }}>{r[1]}</td>
              <td dir="ltr" style={{ textAlign: "right" }}>{r[2]}</td>
              <td style={{ color: r[3] ? "#0b8a5f" : "#8a9a92", fontWeight: r[3] ? 700 : 400 }}>{r[3] ? "כן" : "לא"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p style={{ fontSize: 12.5, color: "#8a9a92", margin: "6px 2px 10px" }}>{dv === "ln" ? s.fitln : s.fitnm}</p>
      <table className="cons-table">
        <tbody>
          <tr><th>המדגם</th><td>{s.n2} — {s.m} גברים, {s.f} נשים, גיל ממוצע {s.age}</td></tr>
          <tr><th>מתי</th><td>{s.when}</td></tr>
          <tr><th>מדד הפסיכופתולוגיה</th><td dir="ltr" style={{ textAlign: "right" }}>{s.scale}</td></tr>
        </tbody>
      </table>
      <Note tone="warn">
        <Rich text={"**הממצא המרכזי, וההפתעה**: בשני המדגמים ובשני המשתנים המוסברים, **מוקד השליטה הפנימי לא ניבא דבר**. וזו הפתעה, משום שתדירות חלימה צלולה נמצאה בעבר קשורה ל-LOC פנימי (Blagrove & Tucker, 1994) — פריטים כמו \"חיי נקבעים על ידי מעשיי שלי\". בלגרוב ניגד בכנס 2024 את היעדר הקשר הזה לספרות; **אך הספרות עצמה כבר אינה ברורה בנושא, ותדירות חלימה צלולה לא נובאה על ידי LOC פנימי באף אחד משני המדגמים במחקר הנוכחי.**"} />
      </Note>
      <Note tone="good">
        <Rich text={"**מה כן ניבא, בעקביות מלאה**: פסיכופתולוגיה אקוטית ותדירות זיכרון חלומות — בכל ארבעת המודלים. **ומדד מסוגלות עצמית** שניתן למדגם הישראלי בלבד היה קשור מובהקית ל-LOC (rho=0.48, p<0.001) — אבל כמו ה-LOC, **לא היה קשור מובהקית** לזיכרון חלומות, לתדירות סיוטים, לתדירות חלימה צלולה או לתדירות סיוטים צלולים (כל ערכי ה-rho קטנים מ-0.10)."} />
      </Note>
      <Note tone="warn">
        <Rich text={"**וההשלכה הטיפולית, כולל ההסתייגות מהכנס**: יש לכך השלכות על IRT. אבל כפי שנשאל בכנס — **צלילות מאומנת עשויה להיות בעלת אפקט מגן גדול יותר מפני סיוטים מאשר צלילות ספונטנית.** והמחקר הזה מודד את הספונטנית."} />
      </Note>
    </>
  );
}

/* ------------------------------------------------- 7. the empathy theory chain */
const CH = [
  { n: "חלום בדיוני", d: "לחלום יש אופי בדיוני ומרתק. בלגרוב משער שהתכונה הזו **נבררה באבולוציה** — ככלי לכפיית חשיפה עצמית.", mark: "התכונה" },
  { n: "חשיפה עצמית כפויה", d: "החולם מספר משהו אישי מאוד — **גם כשהחשיפה הזו מתנגשת עם הצרכים הרגשיים המיידיים שלו עצמו.** וזו הנקודה: התועלת היא לקבוצה.", mark: "המנגנון" },
  { n: "שיתוף החלום", d: "ניסוי 2: בזוגות של אנשים, **שיתוף חלום מגביר את האמפתיה של המאזין כלפי מי ששיתף.** ובניסוי 1 נמצא שאמפתיה כתכונה מתואמת מובהקית עם תדירות סיפור חלומות, עם תדירות הקשבה לחלומות של אחרים, ועם עמדה חיובית כלפי חלומות.", mark: "הממצא" },
  { n: "לכידות קבוצתית", d: "התועלת היא **ללכידות הקבוצה**. ושיתוף החלומות אולי ניצל את תקופות ה-REM הארוכות המתרחשות מסיבות ביולוגיות לקראת סוף הלילה.", mark: "התועלת" },
  { n: "ביות עצמי אנושי", d: "השערת ה-HSD (Hare, 2017): באבולוציה האנושית הייתה **ברירה לתגובתיות רגשית מופחתת, ובמיוחד לתוקפנות מופחתת בתוך הקבוצה החברתית.** ביַיַתנו זה את זה בדיוק כפי שביַיַתנו חתולים, כלבים וסוסים.", mark: "היעד" }
];

export function EmpathyDream() {
  const [i, setI] = useState(2);
  const s = CH[i];
  return (
    <>
      <p className="glab-lead">
        ההצעה של <strong>Blagrove et al. (2026)</strong>, שהתפרסמה ב-International Journal of Dream Research.
        לחצי על כל חוליה בשרשרת.
      </p>
      <Fig label="שרשרת התיאוריה האמפתית" height={128} w={620}>
        {CH.map((r, j) => {
          const x = 18 + j * 120;
          const on = j === i;
          return (
            <g key={r.n} onClick={() => setI(j)} style={{ cursor: "pointer" }}>
              <rect x={x} y="30" width="104" height="60" rx="9"
                fill={on ? "#efe9fa" : "#f7f8f8"} stroke={on ? "#8265ae" : "#dfe6e3"} strokeWidth={on ? 2.5 : 1.5} />
              <foreignObject x={x + 5} y="38" width="94" height="46">
                <div dir="rtl" style={{ fontSize: 11.5, lineHeight: 1.25, textAlign: "center", color: on ? "#4a3570" : "#6b7a73", fontWeight: on ? 700 : 500 }}>{r.n}</div>
              </foreignObject>
              {j < CH.length - 1 && <path d={`M ${x + 108} 60 L ${x + 116} 60`} stroke="#c9bfdd" strokeWidth="2" markerEnd="" />}
            </g>
          );
        })}
        <foreignObject x="18" y="96" width="584" height="26">
          <div dir="rtl" style={{ fontSize: 12, color: "#8a9a92", textAlign: "center" }}>תפקוד שלאחר השינה (post-sleep), ולא תפקוד בתוך השינה (within-sleep)</div>
        </foreignObject>
      </Fig>
      <table className="cons-table">
        <tbody>
          <tr><th>{s.mark}</th><td><strong>{s.n}</strong></td></tr>
          <tr><th>מה נטען</th><td><Rich text={s.d} /></td></tr>
        </tbody>
      </table>
      <Note tone="good">
        <Rich text={"**למה התיאוריה הזו צנועה מהאחרות**: ההצעה הספקולטיבית הזו **יכולה לקבל** שחלימה התפתחה קודם לכן עם תפקוד אחר כלשהו בתוך השינה, או שהתפתחה קודם לכן כ-spandrel אפיפנומנלי. **תיאוריית האמפתיה אינה מניחה שלחלומות שאינם נזכרים יש אפקט מיטיב מתמשך כלשהו עבור הפרט.** ואולי חלומות דומים לזיכרון חושי או לזיכרון עבודה — ללא אפקט מתמשך אלא אם החלום נזכר במכוון ובמודע."} />
      </Note>
      <Note tone="warn">
        <Rich text={"**לוח הזמנים**: הזמן שבו חלומות נעשו פונקציונליים אצל בני אדם, דרך שיתוף, עשוי להיות אותו לוח זמנים שבו צמח סיפור הסיפורים — ש-Pagel (2017) מעריך שהחל מ-40,000 לפנה\"ס. **וייצור החלום ושיתופו אולי התפתחו לצד סיפור הסיפורים, תוך שימוש במנגנונים עצביים משותפים.**"} />
      </Note>
    </>
  );
}

/* ------------------------------------------------- 8. the Stickgold dog dream */
export function NextupDog() {
  const [who, setWho] = useState("zs");
  return (
    <>
      <p className="glab-lead">
        בלגרוב משתמש בחלום מפורסם אחד כדי להמחיש את ההבחנה בין <strong>תפקוד בתוך השינה</strong> לבין
        <strong> תפקוד שלאחר השינה</strong>. אותו חלום, שני פירושים.
      </p>
      <Note tone="warn">
        <Rich text={"**החלום**: תיאוריית **NEXTUP** (Zadra & Stickgold, 2021) גורסת שבחלומות ה-REM המוח משלב זיכרונות \"לכדי נרטיב חלומי החוקר אסוציאציות שהמוח לעולם לא היה שוקל בדרך כלל\" (עמ' 109). וזדרא וסטיקגולד ממחישים זאת בחלום שסטיקגולד חלם במשרת הסגל הראשונה שלו, כשסייע בהובלת שיעור מעבדה שבו סטודנטים לרפואה ניתחו כלבים מורדמים — שיעור שלדבריו היה \"רגיש מדי\" (too squeamish) עבורו. הוא מדווח על חלום מאותה תקופה שבו, כשחזהו של כלב נפתח בחיתוך, **\"הבנתי לפתע שזה לא היה כלב; זו הייתה בתי בת החמש, ג'סי\"** (עמ' 113)."} />
      </Note>
      <div className="glab-controls">
        <Seg label="פירוש" value={who} onChange={setWho} options={[
          { value: "zs", label: "זדרא וסטיקגולד" }, { value: "mb", label: "בלגרוב" }
        ]} />
      </div>
      {who === "zs" ? (
        <>
          <table className="cons-table">
            <tbody>
              <tr><th>היכן התפקוד</th><td><strong>בתוך השינה.</strong> החיבור נוצר ומתחזק בין נוירונים, בזמן החלום עצמו.</td></tr>
              <tr><th>הניסוח שלהם</th><td>האסוציאציה הזו, ג'סי ומעבדת הכלבים, הייתה בעלת ערך. משהו נחשף על שבריריות החיים או קדושתם, משהו חשוב, משהו ששווה לסמן ולחזק ולשמור זמין לעתיד.</td></tr>
              <tr><th>והמשפט המכריע</th><td><strong>"ברגע שהחיבורים הללו התחזקו, עבודת המוח הסתיימה. אם בוב זכר את החלום כשהתעורר או לא, לא ממש היה משנה."</strong> (עמ' 113)</td></tr>
              <tr><th>מה נובע</th><td>גם חלום שנשכח כליל ביצע את תפקידו במלואו.</td></tr>
            </tbody>
          </table>
          <Note tone="good"><Rich text={"זהו המקרה המובהק של **within-sleep function** — ולכן הוא הדוגמה הנגדית המושלמת לתיאוריה האמפתית."} /></Note>
        </>
      ) : (
        <>
          <table className="cons-table">
            <tbody>
              <tr><th>מה בלגרוב מקבל</th><td>שהאסוציאציה החדשנית בין כלב פגיע לבין בתו של בוב <strong>אכן ייתכן שנוצרה במהלך השינה</strong>. הוא אינו חולק על כך.</td></tr>
              <tr><th>איפה הוא חולק</th><td>על השאלה <strong>בין מי למי</strong> נוצר החיבור המתחזק.</td></tr>
              <tr><th>הניסוח שלו</th><td>החיבור המתחזק שנוצר כתוצאה מכך עשוי להיות <strong>בתחילה בין משתף-החלום לבין המאזין</strong>, כשהחלום מסופר ונידון — ולא בין נוירונים במהלך השינה.</td></tr>
              <tr><th>הפרט שהוא מצביע עליו</th><td>בוב סיפר את החלום לאשתו עם היקיצה ודן בו איתה. <strong>הפרט הזה מופיע אצל זדרא וסטיקגולד עצמם</strong> — אך הם מתייחסים אליו כאל נספח, ובלגרוב הופך אותו למרכז.</td></tr>
              <tr><th>וההודאה</th><td>מובן ש<strong>גם</strong> זיכרון החלום והדיון בו מקבעים את הקשר הנוגע ללב שהחלום יצר בין כלב פגיע לבת.</td></tr>
            </tbody>
          </table>
          <Note tone="good"><Rich text={"וזהו **post-sleep function** — ושימי לב שזו אותה עובדה בדיוק, רק עם שאלה אחרת: לא \"מה המוח עשה\", אלא **\"מה קרה בין שני אנשים כשהחלום סופר\"**."} /></Note>
        </>
      )}
    </>
  );
}

export const CONS_DREAM_WIDGETS = {
  dreamfunc: DreamFunc, nmquake: NmQuake, nmtheories: NmTheories,
  ptsdsleep: PtsdSleep, irtsteps: IrtSteps, lucidnm: LucidNm,
  empathydream: EmpathyDream, nextupdog: NextupDog
};
