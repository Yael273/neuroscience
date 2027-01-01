import React, { useState } from "react";
import { Rich, Seg, Note, Slider, Check, Stats, C } from "./labKit";

const Fig = ({ label, children, height = 230, w = 620 }) => (
  <div className="ilab-fig">
    <svg viewBox={`0 0 ${w} ${height}`} role="img" aria-label={label} direction="ltr" style={{ width: "100%", height: "auto" }}>{children}</svg>
  </div>
);

/* ---------------------------------------------------------------- 1. Minimal vs narrative self */
const SELVES = [
  { k: "min", n: "העצמי המינימלי / הליבתי", en: "minimal / core self", col: "#8265ae",
    d: "תחושת עצמי מיידית, לא-מושגית, של הרגע הנוכחי: שאני הוא זה שחווה עכשיו ושזה הגוף שלי. אינה דורשת שפה, זיכרון אוטוביוגרפי או סיפור חיים.",
    who: "Gallagher (2000); ה-core self של Damasio (1999)",
    broken: "נפגע בדה-פרסונליזציה, ב-OBE, ובמה שפרנס וחנדסט כינו diminished self-consciousness בסכיזופרניה." },
  { k: "nar", n: "העצמי הנרטיבי / האוטוביוגרפי", en: "narrative / autobiographical self", col: C.blue,
    d: "העצמי כסיפור מתמשך שנבנה לאורך זמן מזיכרונות, תפקידים ופרשנויות. דנט קרא לו \"מרכז הכובד הנרטיבי\": לא דבר שנמצא במקום מסוים, אלא נקודה תיאורטית שמסבירה את ההתנהגות.",
    who: "Gallagher (2000); Dennett; הגרסה המורחבת של Damasio",
    broken: "נפגע באמנזיה, ובסכיזופרניה בתיאור זיכרונות אוטוביוגרפיים ובבניית זהות נרטיבית (Raffard, 2009, 2010)." }
];

export function SelfMap() {
  const [k, setK] = useState("min");
  const s = SELVES.find(x => x.k === k);
  return (
    <>
      <p className="glab-lead">
        ג'יימס כבר הפריד בין ה-<strong>"me"</strong> — העצמי כאובייקט שאפשר לתאר — לבין ה-<strong>"I"</strong> — העצמי כסובייקט שחווה.
        בפסיכולוגיה בת-זמננו ההבחנה הזו חוזרת בניסוח אחר.
      </p>
      <div className="glab-controls">
        <Seg label="רמת העצמי" options={SELVES.map(x => ({ value: x.k, label: x.n }))} value={k} onChange={setK} />
      </div>
      <Fig label="שתי רמות של עצמי" height={210}>
        <circle cx="310" cy="104" r={k === "nar" ? 92 : 70} fill={k === "nar" ? "#dceaf9" : "#f4f6f5"} stroke={k === "nar" ? C.blue : "#dfe6e3"} strokeWidth={k === "nar" ? 2.5 : 1.2} />
        <circle cx="310" cy="104" r="42" fill={k === "min" ? "#e4dcf3" : "#f7f5fb"} stroke={k === "min" ? "#8265ae" : "#ded6ec"} strokeWidth={k === "min" ? 2.5 : 1.2} />
        <text x="310" y="100" textAnchor="middle" style={{ font: "600 13px system-ui", fill: "#5b4580" }}>minimal</text>
        <text x="310" y="118" textAnchor="middle" style={{ font: "11px system-ui", fill: "#8a9a92" }}>כאן ועכשיו</text>
        <text x="310" y="22" textAnchor="middle" style={{ font: "600 13px system-ui", fill: "#17568f" }}>narrative</text>
        <text x="310" y="196" textAnchor="middle" style={{ font: "11px system-ui", fill: "#8a9a92" }}>לאורך זמן · זיכרון · סיפור</text>
      </Fig>
      <Stats items={[["הוצע על ידי", s.who]]} />
      <Note>{s.d}</Note>
      <Note tone="warn"><strong>מתי זה נשבר: </strong>{s.broken}</Note>
      <Note>
        <strong>ההקשר הפילוסופי: </strong>הום טען שכשהוא מחפש את ה"עצמי" הוא מוצא רק צרור של תפיסות משתנות ולעולם לא
        את העצמי עצמו. מכאן ההבחנה בין <strong>ego theorists</strong> — שלדעתם יש ישות עצמי ממשית ומתמשכת —
        לבין <strong>bundle theorists</strong> כמו Parfit (1984), שלדעתם העצמי הוא צרור קשרים בלבד.
        לוק קשר בין זהות אישית לזיכרון: אתה אותו אדם במידה שאתה זוכר שהיית.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 2. Remember / Know */
export function RememberKnow() {
  const [group, setGroup] = useState("ctrl");
  const ctrl = group === "ctrl";
  const [delay, setDelay] = useState(1);
  const rem = Math.max(8, Math.round((ctrl ? 58 : 30) - delay * (ctrl ? 5 : 3)));
  const know = Math.round((ctrl ? 24 : 42) + delay * 2);
  return (
    <>
      <p className="glab-lead">
        טולווינג הבחין בין <strong>מודעות נואטית</strong> — "אני יודע שהמילה הזו הייתה ברשימה" — לבין
        <strong> מודעות אוטונואטית</strong> — "אני זוכר את הרגע שבו ראיתי אותה, ואת מה שחשבתי אז".
        פרדיגמת <strong>Remember–Know</strong> מודדת בדיוק את ההבדל: אחרי כל זיהוי נכון הנבדק מסווג את חוויתו.
      </p>
      <div className="glab-controls">
        <Seg label="קבוצה" options={[{ value: "ctrl", label: "ביקורת" }, { value: "scz", label: "סכיזופרניה" }]} value={group} onChange={setGroup} />
        <Slider label="זמן שעבר (יחידות שרירותיות)" value={delay} min={0} max={5} onChange={setDelay} show={`${delay}`} />
      </div>
      <Fig label="חלוקת התשובות בין Remember ל-Know" height={190}>
        <rect x="60" y="40" width="500" height="54" rx="10" fill="#f4f6f5" stroke="#dfe6e3" />
        <rect x="60" y="40" width={(rem / 100) * 500} height="54" rx="10" fill="#8265ae" />
        <rect x={60 + (rem / 100) * 500} y="40" width={(know / 100) * 500} height="54" fill="#cfe4f7" />
        <text x={60 + (rem / 100) * 250} y="73" textAnchor="middle" style={{ font: "700 14px system-ui", fill: "#fff" }}>Remember {rem}%</text>
        <text x={60 + (rem / 100) * 500 + (know / 100) * 250} y="73" textAnchor="middle" style={{ font: "700 14px system-ui", fill: "#17568f" }}>Know {know}%</text>
        <text x="310" y="122" textAnchor="middle" style={{ font: "12px system-ui", fill: "#8a9a92" }}>Remember = אוטונואטי · Know = נואטי</text>
        <foreignObject x="40" y="134" width="540" height="48"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: "13px system-ui", color: "#455650", textAlign: "center", lineHeight: 1.45 }}>
          {ctrl ? "בביקורת רוב ההיזכרויות מלוות בחוויה של 'הייתי שם' — ושיעור זה יורד עם הזמן." : "בסכיזופרניה הדפוס הפוך: אומרים פחות 'זוכר' ויותר 'יודע'. הזיהוי עצמו נשמר — מה שנפגע הוא החוויה האוטונואטית."}
        </div></foreignObject>
      </Fig>
      <Stats items={[["Remember", `${rem}%`], ["Know", `${know}%`], ["הפגיעה", ctrl ? "אין" : "אוטונואטית בלבד", ctrl ? "good" : "warn"]]} />
      <Note tone="warn">
        <strong>מלכודת מבחן מובהקת: </strong>בסכיזופרניה הפגיעה היא <strong>באוטונואטית, לא בנואטית</strong>,
        ולכן אומרים <strong>פחות</strong> "זוכר" ו<strong>יותר</strong> "יודע" — ההפך מהניסוח שמופיע לעתים במסיחים.
        לא כל סוגי הזיכרון נפגעים באותה מידה, ויש גם קושי מובהק בתיאור זיכרונות אוטוביוגרפיים.
        הקשר הזה נשען על הקורטקס הפרה-פרונטלי, ולפי Klein ועמיתיו (2004) דרושים שלושה תנאים לזיכרון אוטונואטי:
        תחושת בעלות על הזיכרון, תחושת עצמי מתמשך, ותחושת זמן סובייקטיבי.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 3. Agency and ownership */
const AO = [
  { k: "norm", a: true, o: true, n: "חוויה רגילה", d: "אני חושב את המחשבה הזו ואני זה שיזם אותה. שתי התחושות נוכחות ומתלכדות." },
  { k: "control", a: false, o: true, n: "אשליית שליטה (delusion of control)", d: "\"מחשבות משודרות אל תוך ראשי... זה כאילו שהראש שלי הוא זה שעובד, אבל אלו אינן מחשבות שאני יזמתי.\" המחשבה בראש שלי — הבעלות קיימת — אבל לא אני התנעתי אותה." },
  { k: "insert", a: false, o: false, n: "השתלת מחשבות (thought insertion)", d: "\"אני בכלל לא חושבת על שום דבר. זה חיים, המטופל מהחדר לידנו, שחושב את המחשבות שלי במקומי.\" גם הסוכנות וגם הבעלות אבדו: המחשבה שייכת למישהו אחר." },
  { k: "ocd", a: true, o: true, n: "OCD — להשוואה", d: "המטופל יודע היטב שהמחשבה שלו ושהוא זה שחושב אותה. מה שנפגע הוא תחושת השליטה והקבלה של התוכן — ולכן זו אינה אשליה פסיכוטית." }
];

export function AgencyOwn() {
  const [k, setK] = useState("norm");
  const x = AO.find(y => y.k === k);
  return (
    <>
      <p className="glab-lead">
        שתי תחושות נפרדות מלוות כל פעולה ומחשבה. <strong>Ownership</strong> — "זה קורה בגוף שלי / בראש שלי".
        <strong> Agency</strong> — "אני זה שגרמתי לזה". בחוויה רגילה הן מתלכדות, ולכן קשה להבחין ביניהן.
        בפסיכוזה הן נפרדות — וזה מה שחושף שהן באמת שני דברים.
      </p>
      <div className="glab-controls">
        <Seg label="המצב" options={AO.map(y => ({ value: y.k, label: y.n }))} value={k} onChange={setK} />
      </div>
      <Fig label="מטריצת סוכנות ובעלות" height={220}>
        <line x1="90" y1="186" x2="560" y2="186" stroke="#c9d4cf" strokeWidth="1.5" />
        <line x1="90" y1="186" x2="90" y2="20" stroke="#c9d4cf" strokeWidth="1.5" />
        <text x="325" y="208" textAnchor="middle" style={{ font: "12px system-ui", fill: "#8a9a92" }}>Ownership  →</text>
        <text x="72" y="104" textAnchor="middle" transform="rotate(-90 72 104)" style={{ font: "12px system-ui", fill: "#8a9a92" }}>Agency  →</text>
        {[["no", 180, 140], ["yes", 420, 140], ["no2", 180, 62], ["yes2", 420, 62]].map(([id, cx, cy]) => {
          const hasO = cx > 300, hasA = cy < 100;
          const on = x.a === hasA && x.o === hasO;
          return (
            <g key={id}>
              <rect x={cx - 110} y={cy - 32} width="220" height="64" rx="12" fill={on ? "#e4dcf3" : "#f7f8f8"} stroke={on ? "#8265ae" : "#e3e9e6"} strokeWidth={on ? 2.5 : 1} />
              <text x={cx} y={cy - 6} textAnchor="middle" style={{ font: "11px system-ui", fill: "#8a9a92" }}>agency {hasA ? "✓" : "✗"} · ownership {hasO ? "✓" : "✗"}</text>
              {on && <foreignObject x={cx - 104} y={cy + 2} width="208" height="28"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: "600 13px system-ui", color: "#5b4580", textAlign: "center" }}>{x.n}</div></foreignObject>}
            </g>
          );
        })}
      </Fig>
      <Note>{x.d}</Note>
      <Note tone="warn">
        <strong>איך לפתור שאלת מבחן כזו בשלושה צעדים: </strong>(1) שאלי אם המחשבה או הפעולה נמצאת בתוך הגוף או הראש של המטופל —
        אם כן, הבעלות קיימת. (2) שאלי אם המטופל חש שהוא יזם אותה — אם לא, הסוכנות נפגעה. (3) שימי לב שאפשר לאבד סוכנות
        בלי לאבד בעלות, אבל אובדן בעלות כמעט תמיד מלווה גם באובדן סוכנות.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 4. Hypnosis: imagination vs hypnotizability */
export function Hypno() {
  const [imag, setImag] = useState(70);
  const [sugg, setSugg] = useState(30);
  const kind = imag > 55 && sugg > 55 ? "high" : imag > 55 ? "imagOnly" : sugg > 55 ? "suggOnly" : "low";
  const txt = {
    high: "דמיון חי וגם היענות גבוהה לסוגסטיה: הפרופיל ה\"קלאסי\" של אדם היפנוטיזבילי.",
    imagOnly: "דמיון חי — אבל בלי היענות לסוגסטיה. בדיוק כאן נשברת ההנחה שדמיון טוב שווה היפנוטיזביליות. אנשים כאלה קיימים.",
    suggOnly: "היענות גבוהה לסוגסטיה בלי דמיון מיוחד: גם צירוף כזה קיים, והוא מראה שהיענות אינה נגזרת מהדמיון.",
    low: "לא דמיון חי ולא היענות גבוהה."
  }[kind];
  return (
    <>
      <p className="glab-lead">
        לפי הסקירה של <strong>Peter (2024)</strong> הדמיון הוא רכיב מרכזי בהיפנוזה — אבל <strong>יכולת דמיון טובה אינה
        זהה להיפנוטיזביליות</strong>. גררו את שני המדדים בנפרד וראו שהם אינם נעים יחד.
      </p>
      <div className="glab-controls">
        <Slider label="יכולת דמיון / חיוניות הדימוי" value={imag} min={0} max={100} step={5} onChange={setImag} show={`${imag}`} />
        <Slider label="היענות לסוגסטיה (היפנוטיזביליות)" value={sugg} min={0} max={100} step={5} onChange={setSugg} show={`${sugg}`} />
      </div>
      <Fig label="דמיון מול היפנוטיזביליות" height={230}>
        <line x1="80" y1="190" x2="570" y2="190" stroke="#c9d4cf" strokeWidth="1.5" />
        <line x1="80" y1="190" x2="80" y2="20" stroke="#c9d4cf" strokeWidth="1.5" />
        <text x="325" y="212" textAnchor="middle" style={{ font: "12px system-ui", fill: "#8a9a92" }}>imagination  →</text>
        <text x="62" y="104" textAnchor="middle" transform="rotate(-90 62 104)" style={{ font: "12px system-ui", fill: "#8a9a92" }}>hypnotizability  →</text>
        <line x1="80" y1="190" x2="570" y2="26" stroke="#e3e9e6" strokeWidth="2" strokeDasharray="6 6" />
        <text x="470" y="52" textAnchor="middle" style={{ font: "11px system-ui", fill: "#b0bdb8" }}>לו היו זהים</text>
        <circle cx={80 + (imag / 100) * 490} cy={190 - (sugg / 100) * 164} r="12" fill="#8265ae" />
      </Fig>
      <Note tone={kind === "imagOnly" || kind === "suggOnly" ? "warn" : undefined}>{txt}</Note>
      <Note>
        <strong>התשובה המלאה לשאלת המבחן: </strong>לא, זה לא אותו דבר. המתאם ביניהם קיים אך <strong>חלש עד בינוני בלבד</strong>.
        היפנוטיזביליות היא תכונה יציבה למדי שנמדדת בסקאלות סטנדרטיות, והיא דורשת גם רכיבים שאינם דמיון:
        נכונות להיענות, ציפייה, ויתור על ניטור ביקורתי, ויחסים עם המהפנט (rapport).
        אפשר לדמיין היטב ולהישאר ביקורתי — ואז לא "נכנסים".
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 5. Ideomotor */
export function Ideomotor() {
  const [idea, setIdea] = useState(0);
  const lift = Math.round(idea * 0.6);
  return (
    <>
      <p className="glab-lead">
        <strong>Ideo-motor response</strong>: רעיון, ציפייה או מחשבה מייצרים תגובה גופנית באופן אוטומטי ולא-מודע —
        בלי החלטה מודעת לבצע אותה. בהיפנוזה סוגסטיה שלפיה היד מתרוממת מביאה להתרוממות ממשית של היד.
      </p>
      <div className="glab-controls">
        <Slider label="עוצמת הסוגסטיה / הרעיון" value={idea} min={0} max={100} step={5} onChange={setIdea} show={`${idea}`} />
      </div>
      <Fig label="רעיון שמייצר תנועה" height={200}>
        <rect x="40" y="76" width="150" height="48" rx="12" fill="#f3f0fa" stroke="#8265ae" strokeWidth="1.5" />
        <text x="115" y="106" textAnchor="middle" style={{ font: "600 13px system-ui", fill: "#5b4580" }}>רעיון / סוגסטיה</text>
        <path d="M198,100 L268,100" stroke="#8265ae" strokeWidth="2.5" markerEnd="url(#im)" />
        <defs><marker id="im" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#8265ae" /></marker></defs>
        <rect x="280" y="140" width="80" height="18" rx="6" fill="#d8ded9" />
        <g transform={`rotate(${-lift} 300 148)`}>
          <rect x="296" y={140 - 0} width="150" height="16" rx="8" fill="#f0ded0" stroke="#c9b09c" strokeWidth="1.5" />
        </g>
        <text x="380" y="186" textAnchor="middle" style={{ font: "12px system-ui", fill: "#8a9a92" }}>היד מתרוממת ב-{lift}°, ללא החלטה מודעת</text>
      </Fig>
      <Note tone="warn">
        <strong>למה זה מסביר הפרעת המרה: </strong>אם רעיון מסוגל להניע את היד בלי החלטה מודעת, הוא מסוגל גם ל<strong>עצור</strong>
        אותה. ב"אלחוש כפפה" ההיעדר תואם את <strong>המושג</strong> של כף היד, ולא את מהלך העצבים — מה שבלתי אפשרי
        נוירולוגית אבל סביר לחלוטין פסיכולוגית. שארקו הראה ש<strong>רעיונות, ולא עצבים פגועים</strong>, אחראים לשיתוק
        היסטרי, לעיוורון היסטרי ולאלחוש כפפה. לפי ז'נה המרה והשראה היפנוטית הן אותו מנגנון בדיוק: קומפרטמנטליזציה.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 6. Images have no negation */
const NEG = [
  { s: "אל תחשבי על פיל ורוד", img: "פיל ורוד", ok: false },
  { s: "הדלת לא נשארה פתוחה", img: "דלת — אבל פתוחה או סגורה?", ok: false },
  { s: "לא נדבקתי במחלה", img: "אין דימוי ל\"לא נדבקתי\" — רק דימוי של הידבקות", ok: false },
  { s: "הידיים שלי נקיות", img: "ידיים נקיות", ok: true },
  { s: "סגרתי את הגז", img: "יד סוגרת את הגז", ok: true }
];

export function NoNegation() {
  const [i, setI] = useState(0);
  const n = NEG[i];
  return (
    <>
      <p className="glab-lead">
        במאמר <strong>"Seeing is believing"</strong> טוענת סופר-דודק שלחשיבה בתמונות יש תכונות שונות מחשיבה מילולית,
        ואחת המרכזיות שבהן: <strong>אי אפשר לייצג שלילה בתמונה</strong>. אפשר לצייר דלת פתוחה ואפשר לצייר דלת סגורה —
        אבל אין דימוי של "לא".
      </p>
      <div className="glab-controls">
        <Seg label="המשפט" options={NEG.map((x, j) => ({ value: String(j), label: x.s }))} value={String(i)} onChange={(v) => setI(+v)} />
      </div>
      <Fig label="מה הדימוי בפועל מייצג" height={170}>
        <rect x="40" y="22" width="240" height="60" rx="12" fill="#f3f0fa" stroke="#8265ae" strokeWidth="1.5" />
        <foreignObject x="48" y="30" width="224" height="48"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: "600 13px system-ui", color: "#5b4580", textAlign: "center", lineHeight: 1.3 }}>{n.s}</div></foreignObject>
        <path d="M290,52 L350,52" stroke="#8265ae" strokeWidth="2.5" markerEnd="url(#ng)" />
        <defs><marker id="ng" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="#8265ae" /></marker></defs>
        <rect x="360" y="22" width="222" height="60" rx="12" fill={n.ok ? "#e7f6f0" : "#fdecec"} stroke={n.ok ? "#0b8a63" : "#ec4647"} strokeWidth="1.5" />
        <foreignObject x="368" y="30" width="206" height="48"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: "13px system-ui", color: "#2a4338", textAlign: "center", lineHeight: 1.3 }}>{n.img}</div></foreignObject>
        <foreignObject x="40" y="96" width="542" height="60"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: "13px system-ui", color: "#455650", textAlign: "center", lineHeight: 1.45 }}>
          {n.ok ? "ניסוח חיובי: הדימוי תואם את מה שרוצים לייצג." : "ניסוח שלילי: הדימוי שנוצר הוא דווקא של מה שמנסים לשלול."}
        </div></foreignObject>
      </Fig>
      <Note tone="warn">
        <strong>המשמעות ל-OCD: </strong>הרגעה עצמית מנוסחת כמעט תמיד בשלילה — "לא נדבקתי", "לא השארתי את הגז פתוח",
        "לא אפגע באף אחד". אם החשיבה בתמונות אינה מכילה שלילה, הרי שכל ניסיון להרגיע את עצמך
        <strong> מייצר בפועל את הדימוי של האסון</strong>. הדימוי הוא חי, קונקרטי ומעורר רגש —
        ולכן הניסיון להרגיע מזין את החרדה במקום להפחית אותה, ודוחף לקומפולסיה הבאה.
      </Note>
      <Note>
        זו גם הסיבה שבטיפול מלמדים לנסח את הנחיות ההתמודדות באופן <strong>חיובי וקונקרטי</strong>,
        ושחשיפה עובדת טוב יותר מהרגעה: היא לא מנסה למחוק את הדימוי אלא לשנות את התגובה אליו.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 7. OCD-dissociation five models */
const OCD5 = [
  { k: "m1", n: "1 · קשב פנימה", arrow: "OCD/S ← דיסוציאציה",
    d: "הסימפטומים האובססיביים והקומפולסיביים מייצרים קשב מופנה פנימה וחזרתיות — ושניהם מביאים לניתוק דיסוציאטיבי. מנגנון: קשב מופנה פנימה.",
    ev: "בהייה כפויתית בכיריים גז למשך 30 שניות בלבד הפחיתה ודאות בתפיסה והגבירה חוויות דיסוציאטיביות (van den Hout, 2009). חזרה על מילה מייצרת דיסוציאציה יותר ב-OCD מאשר בבריאים (Giele, 2016) — semantic satiation." },
  { k: "m2", n: "2 · תחושת סוכנות", arrow: "דיסוציאציה ← OCD/S",
    d: "השתקעות (AII) וסוכנות פגומה הן גורמי פגיעות ברמה החווייתית, המייצרים גם סימפטומים וגם את הסכמות הקוגניטיביות שמזינות אותם — בראשם thought-action fusion. אחרי השתקעות האדם שואל מה בדיוק קרה, ובודק.",
    ev: "AII היה הגורם הדיסוציאטיבי היחיד שניבא עלייה אורכית ב-OCS; ובמחקר יומנים רק AII היה מוגבר גם ביום הקודם. ב-OCD נמצאה סוכנות פגומה במדדים עקיפים: השמטת סוכנות בשפה, ו-intentional binding נמוך." },
  { k: "m3", n: "3 · התגלמות", arrow: "גורם משותף",
    d: "חריגויות במפגש הטמפורו-פריטלי פוגעות בעיבוד אוטומטי של מידע חושי, ומכאן גם דה-פרסונליזציה וגם סימפטומי OCD הקשורים לגוף. מודל SPIS: גישה מופחתת למצבים פנימיים.",
    ev: "אנשים עם OCD משלבים בקלות רבה יותר חפצים זרים בתוך תחושת העצמי הגופני. ו-NJREs — תחושה שמשהו לא כשורה — דומות מבנית לדה-פרסונליזציה: בשתיהן הידיעה קיימת אך התחושה חסרה." },
  { k: "m4", n: "4 · ישנוניות", arrow: "גורם משותף וגם הדדי",
    d: "ישנוניות, מצבי שינה-ערות מעורבים וערנות לקויה מייצרים גם OCD/S וגם דיסוציאציה — דרך שליטה קוגניטיבית פגומה ואיטיות פסיכומוטורית.",
    ev: "OCD/S מחמיר בדיוק בשעות הלא-אופטימליות לפי הכרונוטיפ של האדם. דה-פרסונליזציה עולה אחרי חסך שינה ויורדת כשהשינה משתפרת. ובכיוון ההפוך: AII התחלתי ניבא עד כמה הישנוניות תעלה אחרי חסך שינה." },
  { k: "m5", n: "5 · דימוי יתר", arrow: "גורם משותף",
    d: "מערכת דימוי פעילה מדי ונטייה לחשיבה בתמונות מייצרות גם השתקעות וגם דימויים חודרניים. והנקודה החשובה: חשיבה בתמונות אינה יכולה לכלול שלילה.",
    ev: "כ-56 אחוז מחולמי ההקיץ הלא-מסתגלים עברו את סף החשד ל-OCD, והדיסוציאציה היא מתווך חזק בקשר הזה (Salomon-Small, 2021). וגם: שיעורי OCD גבוהים יותר באפילפסיה של אונה הרקה." }
];

export function Ocd5() {
  const [k, setK] = useState("m1");
  const m = OCD5.find(x => x.k === k);
  return (
    <>
      <p className="glab-lead">
        במאמר הסקירה של סופר-דודק (2023) מוצעים <strong>חמישה מנגנונים</strong> אפשריים שמסבירים את הקשר העקבי בין
        סימפטומים אובססיביים-קומפולסיביים לחוויות דיסוציאטיביות — במיוחד בתת-הסוג של <strong>בדיקה</strong>.
      </p>
      <div className="glab-controls">
        <Seg label="המנגנון" options={OCD5.map(x => ({ value: x.k, label: x.n }))} value={k} onChange={setK} />
      </div>
      <Fig label="חמשת המנגנונים" height={160}>
        {OCD5.map((x, i) => {
          const on = x.k === k, X = 16 + i * 118;
          return (
            <g key={x.k} style={{ cursor: "pointer" }} onClick={() => setK(x.k)}>
              <rect x={X} y="14" width="108" height="56" rx="10" fill={on ? "#8265ae" : "#f5f3fa"} stroke={on ? "#8265ae" : "#ded6ec"} strokeWidth={on ? 2 : 1} />
              <foreignObject x={X + 4} y="20" width="100" height="46"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: "600 11px system-ui", color: on ? "#fff" : "#8a9a92", textAlign: "center", lineHeight: 1.25 }}>{x.n}</div></foreignObject>
            </g>
          );
        })}
        <text x="310" y="94" textAnchor="middle" style={{ font: "600 12px system-ui", fill: "#5b4580" }}>{m.arrow}</text>
        <foreignObject x="24" y="102" width="572" height="54"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: "13px system-ui", color: "#2a4338", textAlign: "center", lineHeight: 1.45 }}>{m.d}</div></foreignObject>
      </Fig>
      <table className="cons-table">
        <tbody>
          <tr><th style={{ width: "22%" }}>כיוון הסיבתיות</th><td>{m.arrow}</td></tr>
          <tr><th>העדויות</th><td>{m.ev}</td></tr>
        </tbody>
      </table>
      <Note tone="warn">
        <strong>הנקודה שהמבחן בודק: </strong>הטענה המרכזית של המאמר היא שהקשר בין דיסוציאציה ל-OCD <strong>אינו מוסבר
        באופן הטוב ביותר על ידי טראומה</strong>. ארבעה מתוך חמשת המנגנונים אינם מזכירים טראומה כלל,
        והם מציעים מסלולים קוגניטיביים, גופניים ושינתיים ישירים. לכן תשובה שאומרת "הקשר מוסבר בעיקר בטראומה" היא לא נכונה.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 8. Maladaptive daydreaming loop */
export function MdLoop() {
  const [step, setStep] = useState(0);
  const steps = [
    { n: "דיאתזה: יכולת לפנטזיה חיה", d: "לא כולם יכולים לייצר עולם פנימי עשיר כל כך. זו נקודת הפתיחה — ולכן MD קרובה מאוד לגורם ההשתקעות ב-DES." },
    { n: "טריגר: מצוקה, חרדה חברתית או טראומה", d: "החלימה מתחילה פעמים רבות כמנגנון התמודדות — אבל היא יכולה להיות גם ראשונית, בלי טריגר כזה." },
    { n: "התכנים: עולם שלם וחוזר", d: "אלימות, עצמי אידיאלי, כוח ושליטה, שבי, הצלה ובריחה, עוררות מינית. לרוב מלווה בתנועה קינסתטית, ולעיתים קרובות מוזיקה היא הטריגר." },
    { n: "חיזוק מיידי", d: "החוויה מתגמלת מאוד בטווח הקצר. כאן נכנס המרכיב ההתמכרותי." },
    { n: "קומפולסיביות ופגיעה בתפקוד", d: "הפעילות מחליפה אינטראקציה אנושית ופוגעת בתפקוד לימודי, בין-אישי או תעסוקתי — וזו ההגדרה של Somer (2002)." }
  ];
  const s = steps[step];
  return (
    <>
      <p className="glab-lead">
        <strong>חלימה בהקיץ לא-מסתגלת</strong> הוצעה כ"חוליה החסרה" של השתקעות פתולוגית — אולי "הפרעת השתקעות".
        לחצו כדי להתקדם במעגל.
      </p>
      <Fig label="מעגל ההתפתחות של MD" height={230}>
        {steps.map((x, i) => {
          const ang = (i / steps.length) * Math.PI * 2 - Math.PI / 2;
          const cx = 310 + Math.cos(ang) * 150, cy = 112 + Math.sin(ang) * 82;
          const on = i === step;
          return (
            <g key={i} style={{ cursor: "pointer" }} onClick={() => setStep(i)}>
              <circle cx={cx} cy={cy} r={on ? 26 : 18} fill={on ? "#8265ae" : "#ded6ec"} />
              <text x={cx} y={cy + 5} textAnchor="middle" style={{ font: `700 ${on ? 15 : 12}px system-ui`, fill: on ? "#fff" : "#5b4580" }}>{i + 1}</text>
            </g>
          );
        })}
        <foreignObject x="180" y="76" width="260" height="76"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: "600 13px system-ui", color: "#5b4580", textAlign: "center", lineHeight: 1.3 }}>{s.n}</div></foreignObject>
      </Fig>
      <div className="glab-actions">
        <button type="button" className="glab-btn" onClick={() => setStep((step + 1) % steps.length)}>השלב הבא</button>
      </div>
      <Note>{s.d}</Note>
      <Note tone="warn">
        <strong>מה שכדאי לזכור על קו-מורבידיות: </strong>הקו-מורבידיות הנפוצה ביותר אינה DID אלא
        <strong> ADHD — 77%</strong>, וכמעט כולם מהסוג ה"לא-קשוב בעיקרו". דיכאון וחרדה שכיחים מאוד, פסיכוזה נדירה.
        מכאן שתי שאלות פתוחות: מה כיוון הסיבתיות, והאם היו מקבלים את אבחנת ADHD בכלל אילו MD הייתה נכללת ב-DSM.
      </Note>
    </>
  );
}


/* ---------------------------------------------------------------- 9. Ego vs bundle theorists */
const EB = [
  { k: "ego", n: "Ego theorists", claim: "קיים אני יחיד, מאוחד ורציף.",
    who: "Damasio, Klein, Legrand, Neisser",
    plus: "אינטואיטיבי — תואם בדיוק את מה שכל אחד מאיתנו חש.",
    minus: "קשה מאוד להסביר מהו אותו self: היכן הוא, ממה הוא עשוי, ומה בדיוק מחזיק אותו ביחד.",
    col: "#8265ae" },
  { k: "bun", n: "Bundle theorists", claim: "האני הוא אשליה — אוסף של רשמים.",
    who: "David Hume, ואחריו Baars ו-Dennett",
    plus: "מסוגל להסביר תופעות רבות: קונפבולציה, מוח חצוי, דיסוציאציה, שינויי זהות.",
    minus: "לא אינטואיטיבי — נוגד את החוויה היומיומית הבסיסית ביותר שיש לנו.",
    col: "#257de0" }
];

export function EgoBundle() {
  const [k, setK] = useState("ego");
  const s = EB.find(x => x.k === k);
  return (
    <>
      <p className="glab-lead">
        פרפיט (1984) חילק את הוויכוח על העצמי לשני מחנות. שימי לב שהחלוקה הזו עוברת בדיוק
        לאורך הציר של <strong>אינטואיטיביות מול כוח הסבר</strong> — ולכל צד יש בדיוק אחד מהם.
      </p>
      <div className="glab-controls">
        <Seg label="המחנה" options={EB.map(x => ({ value: x.k, label: x.n }))} value={k} onChange={setK} />
      </div>
      <Fig label="שני מחנות בוויכוח על העצמי" height={200} w={620}>
        {EB.map((x, i) => (
          <g key={x.k} opacity={x.k === k ? 1 : 0.32}>
            <rect x={i === 0 ? 24 : 324} y="20" width="272" height="160" rx="12"
              fill={x.k === k ? (i === 0 ? "#f0ebf9" : "#e8f1fc") : "#f7f8f8"}
              stroke={x.k === k ? x.col : "#dfe6e3"} strokeWidth={x.k === k ? 2.4 : 1} />
            <text x={i === 0 ? 160 : 460} y="48" textAnchor="middle" style={{ font: "600 14px system-ui", fill: x.col }}>{x.n}</text>
            <foreignObject x={i === 0 ? 38 : 338} y="60" width="244" height="110">
              <div dir="rtl" style={{ font: "12.5px system-ui", color: "#163c2b", lineHeight: 1.5 }}>
                <div style={{ fontWeight: 600, marginBottom: 6 }}>{x.claim}</div>
                <div style={{ color: "#6b7a73" }}>{x.who}</div>
              </div>
            </foreignObject>
          </g>
        ))}
      </Fig>
      <Note tone="good">{`יתרון — ${s.plus}`}</Note>
      <Note tone="warn">{`חיסרון — ${s.minus}`}</Note>
    </>
  );
}

/* ---------------------------------------------------------------- 10. Schizophrenia self findings */
const SZ = [
  { k: "auto", n: "זיכרון אוטוביוגרפי", f: "מייצרים פחות זיכרונות אוטוביוגרפיים אפיזודיים ספציפיים מאשר נבדקי ביקורת.",
    m: "לא כל סוגי הזיכרון נפגעים — דווקא הספציפיות האפיזודית.", ref: "Cuervo-Lombard, 2007; Elvevag, 2003; Wood, 2006" },
  { k: "rk", n: "פרדיגמת זוכר-יודע", f: "ההיזכרות האוטונואטית נפגעה, בעוד שהנואטית נותרה תקינה.",
    m: "הזיכרון קיים — הקושי הוא להיזכר בו מנקודת מבט אישית של חווה ובעל הזיכרון.", ref: "Danion, 1999, 2005, 2007; Huron, 1995" },
  { k: "mtt", n: "מסע בזמן מנטלי", f: "התקשו יותר לדמיין את עצמם בעבר או בעתיד.",
    m: "הפגיעה היא באחידות ובהמשכיות האישית לאורך ציר הזמן.", ref: "D'Argembeau, 2008" },
  { k: "sdm", n: "זיכרונות מכונני-עצמי", f: "פחות נוטים לתאר את המשמעות שאותם זיכרונות מייצגים עבורם.",
    m: "פגיעה ב'קשר אירוע-עצמי': לא בשליפה אלא בחילוץ משמעות אישית.", ref: "Raffard, 2009, 2010" },
  { k: "coh", n: "קוהרנטיות נרטיבית", f: "מייצרים נרטיבים פחות קוהרנטיים — אוסף של אירועים ולא סיפור.",
    m: "סכיזופרניה כהפרעה בזהות הנרטיבית.", ref: "Raffard, 2009, 2010" },
  { k: "pfc", n: "ממצא מוחי", f: "מי שנפגעו בתחושת הסוכנות הראו יותר שינויים אבנורמליים באונות הפרה-פרונטליות.",
    m: "אותו אזור שנקשר להיזכרות אוטונואטית גם אצל בריאים ואצל פגועי מוח.", ref: "ראו גם Stuss, Wheeler, Markowitsch" }
];

export function SchizSelf() {
  const [k, setK] = useState("rk");
  const s = SZ.find(x => x.k === k);
  return (
    <>
      <p className="glab-lead">
        בלוילר קרא לזה <strong>Zerspaltung</strong> — פיצול אחידות העצמי. לחצי על כל ממצא
        וראי מה בדיוק נמצא, ומה מסיקים ממנו.
      </p>
      <div className="glab-controls">
        <Seg label="הממצא" options={SZ.map(x => ({ value: x.k, label: x.n }))} value={k} onChange={setK} />
      </div>
      <table className="cons-table">
        <tbody>
          <tr><th style={{ width: "26%" }}>מה נמצא</th><td>{s.f}</td></tr>
          <tr><th>מה זה אומר</th><td>{s.m}</td></tr>
          <tr><th>מקור</th><td style={{ color: "#6b7a73" }}>{s.ref}</td></tr>
        </tbody>
      </table>
      <Note tone="good">
        הקו המשותף לכל הממצאים: הפגיעה אינה בכמות הזיכרון אלא בחיבור בינו לבין תחושת
        העצמי — וזו בדיוק הטענה של פרנס וחנדסט שתיאור התנהגותי-אובייקטיבי מפספס את העיקר.
      </Note>
    </>
  );
}


/* ---------------------------------------------------------------- 11. MD proposed diagnostic criteria, 2017 vs 2025 */
const MD17 = [
  ["A", "פנטזיה מתמשכת וחוזרת, חיה ודמיונית, המתבטאת בשניים או יותר מהבאים בתקופה של שישה חודשים. לפחות אחד מהם חייב להיות קריטריון 1."],
  ["A1", "בזמן החלימה — תחושה עזה של השתקעות או טבילה, הכוללת מאפיינים חזותיים, שמיעתיים או רגשיים."],
  ["A2", "החלימה מופעלת, נשמרת או מועצמת בחשיפה למוזיקה."],
  ["A3", "החלימה מופעלת, נשמרת או מועצמת בחשיפה לתנועה סטריאוטיפית — הליכה, נדנוד, תנועות ידיים."],
  ["A4", "לרוב חולמת בהקיץ כשהיא חשה מצוקה או שעמום."],
  ["A5", "אורך החלימה או עוצמתה מתגברים בהיעדר אחרים — חולמת יותר כשהיא לבד."],
  ["A6", "מתרגזת כשאינה מצליחה לחלום, או כשהחלימה נקטעת או מרוסנת."],
  ["A7", "מעדיפה לחלום על פני עיסוק במטלות יומיום, חברתיות, לימודיות או מקצועיות."],
  ["A8", "ניסיונות חוזרים ולא מוצלחים לשלוט בחלימה, לצמצם אותה או להפסיקה."],
  ["B", "ההפרעה גורמת למצוקה או לפגיעה משמעותית מבחינה קלינית בתחום החברתי, התעסוקתי או בתחום חשוב אחר."],
  ["C", "ההפרעה אינה נובעת מהשפעה פיזיולוגית ישירה של חומר או מצב רפואי, ואינה מוסברת טוב יותר על ידי אוטיזם, ADHD, ספקטרום הסכיזופרניה, ביפולרי I, OCD והפרעות קשורות, DID, הפרעות התמכרות, הפרעה אורגנית או מצב רפואי."]
];
const MD25 = [
  ["a", "פנטוז מתמשך או קומפולסיבי, חי ומפורט, המאופיין בתחושה עזה של השתקעות או טבילה הכוללת מאפיינים חזותיים, שמיעתיים או רגשיים."],
  ["b", "החלימה קשורה בשניים לפחות מהבאים."],
  ["b i", "העדפה של החוויה המדומיינת על פני החיים האמיתיים, או תחושת התרגשות, עניין או התקשרות רגשית לחלימה העולה על חוויות החיים האמיתיים."],
  ["b ii", "מופעלת, נשמרת או מועצמת בתנועה סטריאוטיפית, בהבעות פנים, בדיאלוגים בלחש ו/או בגילום פיזי של העלילות."],
  ["b iii", "מספקת הקלה קצרת-טווח מרגשות שליליים כמו לחץ, חרדה, אשמה, בושה, ערך עצמי נמוך או בדידות."],
  ["b iv", "תחושת מורת רוח כשאי אפשר לחלום, או כשהחלימה נקטעת או מרוסנת."],
  ["b v", "ניסיונות חוזרים שנכשלו לרסן את החלימה או לשלוט בה."],
  ["c", "הסימפטומים צורכי זמן — 30 דקות או יותר לאפיזודה, לפחות שעה ביום — ונוכחים ברוב הימים בשישה החודשים האחרונים. יש להבחין בין MD לבין נדודי מחשבה רגילים, רומינציה או מחשבות חודרניות: גם אלה עשויים להצטבר לכמה שעות ביום, אך בדרך כלל בהקשר של התקפי הסחה קצרים. ב-MD מוקדשים פרקי זמן ספציפיים ומשמעותיים למשחק תסריטי פנטזיה, ואפיזודה בודדת מגיעה לעיתים ל-4 עד 5 שעות."],
  ["d", "הסימפטומים גורמים למצוקה או לפגיעה משמעותית מבחינה קלינית. הפרט עשוי לדווח שהחלימה מספקת הנאה קצרת-טווח, אך היא מקור מרכזי או גורם מתחזק למצוקה ולפגיעה התפקודית."],
  ["e", "הסימפטומים אינם מיוחסים להשפעה פיזיולוגית של חומר או של מצב רפואי אחר, למשל התקפים חלקיים מורכבים."],
  ["f", "ההפרעה אינה מוסברת טוב יותר על ידי OCD, ADHD, חרדה כללית, DID, אוטיזם, PTSD, הפרעת דחק חריפה, או הפרעה נוירוקוגניטיבית מג'ורית או קלה."]
];
const MDDIFF = [
  ["סף זמן כמותי", "אין", "30 דקות לאפיזודה, לפחות שעה ביום, רוב הימים, שישה חודשים"],
  ["הבחנה מנדודי מחשבה", "אינה מופיעה", "מופיעה במפורש בתוך הקריטריון, מול רומינציה ומחשבות חודרניות"],
  ["העדפת הפנטזיה על החיים", "נרמז בקריטריון A7", "קריטריון מפורש, (b)(i), כולל התקשרות רגשית"],
  ["הביטוי המוטורי", "תנועה סטריאוטיפית בלבד", "גם הבעות פנים, דיאלוגים בלחש וגילום פיזי של העלילה"],
  ["מוזיקה", "קריטריון עצמאי, A2", "ירדה מרשימת הקריטריונים"],
  ["תפקוד ההקלה", "רק 'חולמת כשהיא במצוקה'", "הקלה קצרת-טווח מרגשות שליליים מוגדרים"],
  ["אבחנה מבדלת", "כולל ביפולרי I וספקטרום הסכיזופרניה", "ירדו, ונוספו חרדה כללית, PTSD, דחק חריפה ונוירוקוגניטיבי"],
  ["קטגוריית ביניים", "אין", "Other specified MD — עומדת בכל הקריטריונים פרט לסף הזמן"]
];

const MDQ = [
  { t: "החלימה מופעלת או מועצמת בחשיפה למוזיקה.", a: "c17",
    why: "ב-2017 זה קריטריון עצמאי, A2. בגרסת 2025 המוזיקה ירדה מרשימת הקריטריונים, והביטוי המוטורי הורחב במקומה להבעות פנים, דיאלוגים בלחש וגילום פיזי." },
  { t: "הסימפטומים נוכחים ברוב הימים במשך שישה חודשים, לפחות שעה ביום.", a: "c25",
    why: "זהו סף הזמן הכמותי שנוסף ב-2025. גרסת 2017 דרשה שישה חודשים אך לא קבעה כמה זמן ביום." },
  { t: "ההפרעה גורמת למצוקה או לפגיעה משמעותית מבחינה קלינית בתפקוד.", a: "both",
    why: "דרישת המצוקה והפגיעה קיימת בשתי הגרסאות — ב-2017 כקריטריון B, וב-2025 כקריטריון (d). היא מה שמפריד בין חלימה בהקיץ עשירה לבין הפרעה." },
  { t: "יש להבחין בין MD לבין נדודי מחשבה, רומינציה ומחשבות חודרניות.", a: "c25",
    why: "ההבחנה נכתבה לתוך קריטריון (c) של 2025. היא נדרשה בדיוק מפני שהסף הכמותי לבדו אינו מספיק: גם רומינציה מצטברת לשעות." },
  { t: "ההפרעה אינה מוסברת טוב יותר על ידי ADHD או DID.", a: "both",
    why: "האבחנה המבדלת קיימת בשתיהן. מה שהשתנה הוא הרשימה: ב-2025 ירדו ביפולרי I וספקטרום הסכיזופרניה, ונוספו חרדה כללית, PTSD, הפרעת דחק חריפה והפרעה נוירוקוגניטיבית." },
  { t: "תחושת השתקעות או טבילה עם מרכיבים חזותיים, שמיעתיים או רגשיים.", a: "both",
    why: "זהו סימן הליבה בשתי הגרסאות. ב-2017 הוא הסימן ההכרחי בקריטריון A, וב-2025 הוא מוטמע בקריטריון (a) עצמו." }
];

export function MdCrit() {
  const [v, setV] = useState("c17");
  const [qi, setQi] = useState(0);
  const [pick, setPick] = useState({});
  const rows = v === "c17" ? MD17 : MD25;
  return (
    <>
      <p className="glab-lead">
        החלימה בהקיץ הלא-מסתגלת עדיין אינה ב-DSM, אבל הוצעו לה שתי מערכות קריטריונים.
        ההשוואה ביניהן היא החומר הטוב ביותר לשאלה פתוחה על סיווג פסיכיאטרי.
      </p>
      <div className="glab-controls">
        <Seg label="המערכת" value={v} onChange={setV} options={[
          { value: "c17", label: "2017" },
          { value: "c25", label: "2025" },
          { value: "dif", label: "מה השתנה" }
        ]} />
      </div>
      {v === "dif" ? (
        <table className="cons-table">
          <thead><tr><th style={{ width: "22%" }}>הציר</th><th style={{ width: "34%" }}>2017</th><th>2025</th></tr></thead>
          <tbody>{MDDIFF.map(r => (
            <tr key={r[0]}><th>{r[0]}</th><td>{r[1]}</td><td>{r[2]}</td></tr>
          ))}</tbody>
        </table>
      ) : (
        <table className="cons-table">
          <tbody>{rows.map(r => (
            <tr key={r[0]}>
              <th style={{ width: "12%", whiteSpace: "nowrap", direction: "ltr" }}>{r[0]}</th>
              <td>{r[1]}</td>
            </tr>
          ))}</tbody>
        </table>
      )}
      {v === "c17" && (
        <Note>
          <Rich text={"**דרגות החומרה בגרסת 2017:** קלה — בעיקר מצוקה, בלי פגיעה תפקודית ברורה. בינונית — תחום תפקוד אחד נפגע, למשל עבודה. חמורה — יותר מתחום אחד, למשל עבודה, לימודים או חיי חברה. **המקור:** Somer, Soffer-Dudek, Ross ו-Halpern, 2017."} />
        </Note>
      )}
      {v === "c25" && (
        <Note>
          <Rich text={"**דרגות החומרה בגרסת 2025** זהות בעיקרן, ונוספה להן קטגוריה: **Other specified maladaptive daydreaming** — מי שעומדת בכל הקריטריונים פרט לקריטריון (c), כלומר פרט לסף המשך והזמן הנצרך. **המקור:** Soffer-Dudek ועמיתים, 2025."} />
        </Note>
      )}
      {v === "dif" && (
        <Note tone="good">
          <Rich text={"**הקו המארגן של כל השינויים אחד:** הגרסה המאוחרת עובדת קשה יותר כדי **להפריד את MD ממה שנראה כמוה** — מנדודי מחשבה רגילים בעזרת סף זמן, ומהפרעות אחרות בעזרת אבחנה מבדלת מעודכנת. זו בדיוק התשובה לשאלה שהמצגת משאירה פתוחה על ה-77% עם ADHD: קטגוריה מוצעת שווה משהו רק אם היא חותכת את התופעה במקום שבו היא באמת נגמרת."} />
        </Note>
      )}
      <div className="glab-controls">
        <Seg label="הטענה" value={String(qi)} onChange={(x) => setQi(Number(x))}
          options={MDQ.map((_, j) => ({ value: String(j), label: String(j + 1) }))} />
      </div>
      <p style={{ fontSize: 14.5, lineHeight: 1.6, margin: "4px 2px 10px", fontWeight: 600 }}>{MDQ[qi].t}</p>
      <div className="glab-actions">
        {[["c17", "2017 בלבד"], ["c25", "2025 בלבד"], ["both", "בשתיהן"]].map(([k, lbl]) => (
          <button key={k} className="glab-btn" onClick={() => setPick({ ...pick, [qi]: k })}
            style={pick[qi] === k ? { background: "#8265ae", color: "#fff", borderColor: "#8265ae" } : undefined}>
            {lbl}
          </button>
        ))}
      </div>
      {pick[qi] ? (
        <Note tone={pick[qi] === MDQ[qi].a ? "good" : "warn"}>
          <Rich text={`**${MDQ[qi].a === "c17" ? "2017 בלבד" : MDQ[qi].a === "c25" ? "2025 בלבד" : "בשתיהן"}.** ${MDQ[qi].why}`} />
        </Note>
      ) : (
        <Note tone="warn"><Rich text={"בחרי תשובה כדי לראות את הנימוק."} /></Note>
      )}
    </>
  );
}

export const CONS_SELF_WIDGETS = {
  selfmap: SelfMap, rememberknow: RememberKnow, agencyown: AgencyOwn,
  hypno: Hypno, ideomotor: Ideomotor, nonegation: NoNegation, ocd5: Ocd5, mdloop: MdLoop, mdcrit: MdCrit, egobundle: EgoBundle, schizself: SchizSelf
};
