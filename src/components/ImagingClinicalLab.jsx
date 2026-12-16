import React, { useState, useMemo } from "react";
import { Rich, Seg, Note, Slider, Stats, Plot, C } from "./labKit";

/*
 * Lecture 9: display conventions, clinical sequences and magnet safety.
 */

/* ---------- radiological vs neurological convention ---------- */

const HEMI = [
  { value: "left", label: "ההמיספרה **השמאלית**" },
  { value: "right", label: "ההמיספרה **הימנית**" }
];

export function Flip() {
  const [side, setSide] = useState("left");
  const [conv, setConv] = useState("radio");
  // On screen the blob sits left or right; in radiological view the sides are swapped.
  const onRight = conv === "radio" ? side === "left" : side === "right";
  const cx = onRight ? 128 : 72;
  return (
    <>
      <Seg label="איפה ההפעלה באמת" value={side} onChange={setSide} options={HEMI} />
      <Seg label="הקונבנציה שבה מציגים" value={conv} onChange={setConv} options={[
        { value: "radio", label: "רדיולוגית" }, { value: "neuro", label: "נוירולוגית" }
      ]} />
      <div className="ilab-side">
        <div className="ilab-col">
          <Stats items={[
            ["התווית בצד שמאל של התמונה", conv === "radio" ? "R" : "L"],
            ["התווית בצד ימין של התמונה", conv === "radio" ? "L" : "R"],
            ["ההפעלה מופיעה", onRight ? "בצד ימין של התמונה" : "בצד שמאל של התמונה"],
            ["ובאמת היא ב", side === "left" ? "המיספרה שמאלית" : "המיספרה ימנית", "good"]
          ]} />
        </div>
        <figure className="glab-pix" style={{ maxWidth: 260 }}>
          <svg viewBox="0 0 200 170" role="img" aria-label="חתך אקסיאלי סכמטי עם הפעלה בהמיספרה אחת" style={{ width: "100%" }}>
            <rect x="0" y="0" width="200" height="170" fill="#11161c" rx="6" />
            <ellipse cx="100" cy="82" rx="62" ry="72" fill="#8e9aa6" />
            <ellipse cx="100" cy="82" rx="55" ry="65" fill="#c3ccd4" />
            <path d="M100 18 L100 147" stroke="#8e9aa6" strokeWidth="3" />
            <ellipse cx={cx} cy="64" rx="13" ry="10" fill={C.orange} />
            <ellipse cx={cx} cy="64" rx="6" ry="4.5" fill={C.yellow} />
            <text x="16" y="88" fill="#f3f6f8" fontSize="20" fontWeight="700">{conv === "radio" ? "R" : "L"}</text>
            <text x="172" y="88" fill="#f3f6f8" fontSize="20" fontWeight="700">{conv === "radio" ? "L" : "R"}</text>
          </svg>
          <figcaption><Rich text="חתך אקסיאלי סכמטי. הקדמת המוח למעלה." /></figcaption>
        </figure>
      </div>
      <Note tone={conv === "radio" ? "warn" : undefined}>
        <Rich text={conv === "radio"
          ? "**קונבנציה רדיולוגית**: מסתכלים כאילו מלמטה, ולכן הצדדים מוחלפים. הפעלה שנראית בימין התמונה היא בהמיספרה **השמאלית**."
          : "**קונבנציה נוירולוגית**: שמאל נשאר שמאל. מה שנראה בשמאל התמונה הוא בהמיספרה **השמאלית**."} />
      </Note>
      <p className="glab-cross"><Rich text="בלי התוויות L ו־R אי אפשר לדעת באיזו קונבנציה התמונה מוצגת — ולכן אי אפשר לדווח על צד." /></p>
    </>
  );
}

/* ---------- which clinical sequence answers which question ---------- */

const CASES = [
  {
    value: "stroke", label: "שבץ חריף",
    seq: "DWI ועוד ADC", look: "האזור בהיר ב־DWI וכהה ב־ADC",
    why: "משאבות התאים נכשלות, מים נכנסים לתוך התאים ונכלאים שם. פחות תנועה פירושה פחות איבוד אות.",
    when: "תוך דקות מהאירוע", trap: "בהיר ב־DWI וגם בהיר ב־ADC אינו אוטם אלא T2 shine-through."
  },
  {
    value: "age", label: "גיל השבץ",
    seq: "DWI מול FLAIR", look: "DWI חיובי ו־FLAIR עדיין נקי",
    why: "ה־DWI משתנה תוך דקות, אבל ל־FLAIR לוקח כארבע עד שש שעות להראות את הבצקת.",
    when: "חלון של כארבע וחצי שעות", trap: "אם גם FLAIR כבר חיובי, האירוע כנראה אינו טרי."
  },
  {
    value: "ms", label: "רובד טרשת נפוצה",
    seq: "FLAIR", look: "נגעים לבנים סביב החדרים",
    why: "פולס היפוך מבטל את אות ה־CSF, ולכן הנגע כבר אינו נבלע בתוך הנוזל הבוהק.",
    when: "בכל שלב", trap: "ב־T2 רגיל גם הנגע וגם הנוזל לבנים, ונגע סמוך לחדר נעלם."
  },
  {
    value: "blood", label: "דימום זעיר או ברזל",
    seq: "SWI", look: "נקודות שחורות קטנות",
    why: "תוצרי דם וברזל מפרים את אחידות השדה המקומית ומקצרים את ‎T2* סביבם.",
    when: "גם שנים אחרי האירוע", trap: "חייב גרדיאנט אקו. פולס 180 של ספין אקו היה מבטל בדיוק את הניגוד הזה."
  },
  {
    value: "vessel", label: "היצרות או חסימה בכלי דם",
    seq: "MRA, בדרך כלל עם גדוליניום", look: "חלל הכלי בוהק, והחסימה נראית כקטיעה",
    why: "גדוליניום מקצר את T1 של הדם, ולכן הדם בוהק בתמונת T1 בלי קשר למהירות הזרימה.",
    when: "יחד עם פרוטוקול השבץ", trap: "שיטות שמבוססות על זרימה בלבד מפספסות זרימה איטית או מפותלת."
  }
];

export function Clinical() {
  const [k, setK] = useState("stroke");
  const c = CASES.find(x => x.value === k);
  return (
    <>
      <Seg label="השאלה הקלינית" value={k} onChange={setK} options={CASES.map(x => ({ value: x.value, label: x.label }))} />
      <Stats items={[
        ["הרצף שעונה", c.seq, "good"],
        ["מה רואים", c.look],
        ["מתי זה כבר נראה", c.when]
      ]} />
      <Note><Rich text={`**למה זה עובד.** ${c.why}`} /></Note>
      <Note tone="warn"><Rich text={`**המלכודת.** ${c.trap}`} /></Note>
      <p className="glab-cross"><Rich text="כל חמשת המקרים נשענים על אותה פיזיקה של הקורס: T1, ‏T2, ‏‎T2* ותנועת מים. מה שמשתנה הוא איזו מהן הרצף מדגיש." /></p>
    </>
  );
}

/* ---------- the fringe field falls as 1/r^3 ---------- */

const B0 = 3;            // tesla at isocentre
const R0 = 0.45;         // metres: radius at which the model starts falling as 1/r^3

export function Fringe() {
  const [r, setR] = useState(2);
  const field = (d) => B0 * Math.pow(R0 / Math.max(d, R0), 3);        // tesla
  const b = field(r);
  const mT = b * 1000;
  // Force on a ferromagnetic object goes as B times the gradient of B, i.e. 1/r^7.
  const force = Math.pow(2 / r, 7);
  const safe = mT < 0.5;
  const pts = useMemo(() => {
    const out = [];
    for (let d = 0.6; d <= 5.001; d += 0.05) out.push([d, field(d) * 1000]);
    return out;
  }, []);
  return (
    <>
      <Slider label="מרחק ממרכז הסורק" value={r} min={0.6} max={5} step={0.05} onChange={setR} show={`${r.toFixed(2)} מטר`} />
      <Stats items={[
        ["השדה במקום הזה", mT >= 1 ? `${mT.toFixed(1)} מילי־טסלה` : `${mT.toFixed(2)} מילי־טסלה`],
        ["מעבר לקו 0.5 מילי־טסלה?", safe ? "כן, אזור בטוח" : "לא, בתוך האזור המסוכן", safe ? "good" : "warn"],
        ["כוח המשיכה על חפץ מתכתי", force < 1 ? `${force.toFixed(2)} מהכוח בשני מטרים` : `פי ${force < 10 ? force.toFixed(1) : Math.round(force)} מהכוח בשני מטרים`, force > 4 ? "warn" : undefined]
      ]} />
      <Plot
        series={[{ name: "השדה", color: C.blue, pts }]}
        x={[0.6, 5]} y={[0, 100]}
        xLabel="מרחק ממרכז הסורק, מטרים" yLabel="מילי־טסלה"
        xTicks={[1, 2, 3, 4, 5]} yTicks={[0, 25, 50, 75, 100]}
        marks={[{ x: r, label: `${r.toFixed(2)} מטר` }, { y: 0.5, label: "קו 0.5 מילי־טסלה" }]}
        height={210} legend={false}
        desc="עקומת השדה החיצוני כפונקציה של המרחק. הירידה היא כחזקה שלישית, ולכן חדה מאוד בקרבת הסורק."
      />
      <Note tone={force > 4 ? "warn" : undefined}>
        <Rich text={force > 4
          ? `במרחק הזה הכוח על חפץ מתכתי גדול פי ${force < 10 ? force.toFixed(1) : Math.round(force)} מהכוח בשני מטרים. חפץ שהרגיש \"כבד ובטוח\" נתלש מהיד.`
          : "כאן החפץ עדיין נמשך חלש. הבעיה היא שהמעבר בין \"חלש\" ל\"בלתי נשלט\" קורה בתוך צעד או שניים."} />
      </Note>
      <p className="glab-cross"><Rich text="השדה נופל כחזקה שלישית של המרחק, והכוח כחזקה שביעית. חצי מהמרחק פירושו שדה פי שמונה, וכוח פי מאה עשרים ושמונה." /></p>
    </>
  );
}
