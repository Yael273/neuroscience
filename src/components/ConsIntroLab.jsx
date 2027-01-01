import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Slider, Check, Stats, C } from "./labKit";

/* Shared chrome for the consciousness models. SVG is forced to LTR: an RTL page
   mirrors coordinate-free layout but never the viewBox, so arrows must be drawn once. */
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

/* ---------------------------------------------------------------- 1. Easy vs hard problem */
const PROBLEMS = [
  { q: "איך המוח מבדיל בין גירוי חזותי לגירוי שמיעתי?", hard: false, why: "זו שאלה על אבחנה ותגובה — בדיוק סוג הדבר שהסבר פונקציונלי נותן במלואו." },
  { q: "למה עיבוד אורך הגל 700 ננומטר מלווה בהרגשה הפנימית של אדום?", hard: true, why: "אפשר לתאר את כל שרשרת העיבוד ועדיין להישאר עם השאלה למה יש כאן בכלל הרגשה." },
  { q: "איך אנחנו מדווחים מילולית על מצב פנימי?", hard: false, why: "דיווח הוא תפקוד נגיש: קלט, עיבוד, פלט מילולי." },
  { q: "למה בכלל יש 'מישהו בבית' שחווה את העיבוד?", hard: true, why: "זו ההגדרה של הבעיה הקשה: קיום החוויה עצמה, לא התפקוד." },
  { q: "איך הקשב נבחר ומופנה למקום מסוים?", hard: false, why: "מנגנון בחירה — שאלה קלה במובן של צ'למרס, גם אם קשה טכנית." },
  { q: "מה ההבדל בין תודעה בעירות לתודעה בשינה?", hard: false, why: "הבדל במצבים שניתן לאפיין פיזיולוגית והתנהגותית." },
  { q: "למה כאב מרגיש רע, ולא רק מסמן נזק?", hard: true, why: "הפונקציה (סימון נזק) מוסברת; האיכות הנחווית של הסבל אינה נגזרת ממנה." },
  { q: "איך התודעה קשורה לשליטה בהתנהגות?", hard: false, why: "קישור בין מערכת בקרה להתנהגות — תיאור תפקודי." }
];

export function HardProblem() {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null);
  const [score, setScore] = useState({ n: 0, ok: 0 });
  const p = PROBLEMS[i];
  const answered = pick !== null;
  const right = answered && pick === p.hard;
  const answer = (v) => {
    if (answered) return;
    setPick(v);
    setScore(s => ({ n: s.n + 1, ok: s.ok + (v === p.hard ? 1 : 0) }));
  };
  return (
    <>
      <p className="glab-lead">
        צ'למרס חילק את שאלות התודעה לשתיים. <strong>הבעיות הקלות</strong> שואלות <strong>איך</strong> המערכת מבצעת תפקוד —
        אבחנה, דיווח, קשב, בקרה. <strong>הבעיה הקשה</strong> שואלת <strong>למה</strong> כל זה מלווה בחוויה סובייקטיבית בכלל.
        מיינו כל שאלה.
      </p>
      <Fig label="השאלה הנוכחית וקטגוריות המיון" height={150}>
        <rect x="20" y="18" width="580" height="60" rx="12" fill="#f3f0fa" stroke="#8265ae" strokeWidth="1.5" />
        <foreignObject x="30" y="24" width="560" height="50">
          <div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: "600 15px system-ui, sans-serif", color: "#2b2340", lineHeight: 1.35, textAlign: "center", padding: "2px 6px" }}>{p.q}</div>
        </foreignObject>
        <g opacity={answered ? 1 : 0.45}>
          <rect x="40" y="96" width="250" height="40" rx="10" fill={p.hard ? "#fdecec" : "#e7f6f0"} stroke={p.hard ? "#ec4647" : "#0b8a63"} strokeWidth={p.hard ? 1 : 2.5} />
          <text x="165" y="121" textAnchor="middle" style={{ font: "600 14px system-ui", fill: "#163c2b" }}>easy problem</text>
          <rect x="330" y="96" width="250" height="40" rx="10" fill={p.hard ? "#fdecec" : "#f4f6f5"} stroke={p.hard ? "#ec4647" : "#c9d4cf"} strokeWidth={p.hard ? 2.5 : 1} />
          <text x="455" y="121" textAnchor="middle" style={{ font: "600 14px system-ui", fill: "#163c2b" }}>hard problem</text>
        </g>
      </Fig>
      <div className="glab-actions">
        <button type="button" className="glab-btn" disabled={answered} onClick={() => answer(false)}>בעיה קלה</button>
        <button type="button" className="glab-btn" disabled={answered} onClick={() => answer(true)}>הבעיה הקשה</button>
        <button type="button" className="glab-btn" onClick={() => { setI((i + 1) % PROBLEMS.length); setPick(null); }}>שאלה הבאה</button>
      </div>
      {answered && <Note tone={right ? "good" : "warn"}>{right ? "נכון. " : "לא — זו "}{!right && (p.hard ? "הבעיה הקשה. " : "בעיה קלה. ")}{p.why}</Note>}
      <Stats items={[["נענו", score.n], ["נכונות", score.ok, score.n && score.ok === score.n ? "good" : undefined]]} />
      <Note>המבחן אוהב בדיוק את ההבחנה הזו: שאלה שמתחילה ב"איך המערכת עושה" היא קלה, שאלה שמתחילה ב"למה זה מורגש" היא קשה.</Note>
    </>
  );
}

/* ---------------------------------------------------------------- 2. Correlation and causation */
const LINKS = {
  ssri: { a: "סרוטונין נמוך", b: "דיכאון", lead: "‏SSRI משפר תסמיני דיכאון — ולכן, לכאורה, דיכאון נגרם ממחסור בסרוטונין." },
  cbt: { a: "טיפול פסיכולוגי", b: "שינוי בפעילות מוחית", lead: "אחרי CBT רואים שינוי בדפוסי הפעילות במוח." },
  diss: { a: "טראומה בילדות", b: "דיסוציאציה", lead: "מי שמדווח על טראומה מדווח גם על יותר חוויות דיסוציאטיביות (r≈0.32)." }
};
const SHAPES = [
  { k: "ab", t: "A גורם ל-B", d: "הכיוון שהכי קל להניח — ובדרך כלל זה שלא נבדק." },
  { k: "ba", t: "B גורם ל-A", d: "הכיוון ההפוך, לרוב סביר בדיוק באותה מידה." },
  { k: "both", t: "השפעה הדדית", d: "לולאה: כל אחד מזין את השני לאורך זמן." },
  { k: "c", t: "משתנה שלישי C", d: "גורם נוסף מייצר את שניהם, והקשר ביניהם מדומה." },
  { k: "same", t: "שני תיאורים של אותו דבר", d: "לא שתי ישויות אלא רמת תיאור אחרת — בדיוק כאן נוגעת בעיית גוף-נפש." }
];

export function CauseDir() {
  const [link, setLink] = useState("ssri");
  const [shape, setShape] = useState("ab");
  const L = LINKS[link];
  const S = SHAPES.find(s => s.k === shape);
  const arrow = (from, to, dash) => (
    <path d={from} stroke={C.blue} strokeWidth="2.5" fill="none" markerEnd="url(#ar)" strokeDasharray={dash ? "5 4" : undefined} key={to} />
  );
  return (
    <>
      <div className="glab-controls">
        <Seg label="הממצא" options={[{ value: "ssri", label: "SSRI ודיכאון" }, { value: "cbt", label: "CBT ומוח" }, { value: "diss", label: "טראומה ודיסוציאציה" }]} value={link} onChange={setLink} />
        <Seg label="מבנה סיבתי אפשרי" options={SHAPES.map(s => ({ value: s.k, label: s.t }))} value={shape} onChange={setShape} />
      </div>
      <p className="glab-lead">{L.lead}</p>
      <Fig label="המבנה הסיבתי הנבחר" height={200}>
        <defs><marker id="ar" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill={C.blue} /></marker></defs>
        <rect x="60" y="78" width="180" height="48" rx="12" fill="#eaf2fd" stroke={C.blue} strokeWidth="1.5" />
        <foreignObject x="66" y="84" width="168" height="38"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: "600 14px system-ui", color: "#163c2b", textAlign: "center", lineHeight: 1.25, paddingTop: 4 }}>{L.a}</div></foreignObject>
        <rect x="380" y="78" width="180" height="48" rx="12" fill="#eaf2fd" stroke={C.blue} strokeWidth="1.5" />
        <foreignObject x="386" y="84" width="168" height="38"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: "600 14px system-ui", color: "#163c2b", textAlign: "center", lineHeight: 1.25, paddingTop: 4 }}>{L.b}</div></foreignObject>
        {shape === "ab" && arrow("M248,102 L372,102", "1")}
        {shape === "ba" && arrow("M372,102 L248,102", "2")}
        {shape === "both" && <>{arrow("M248,92 L372,92", "3")}{arrow("M372,112 L248,112", "4")}</>}
        {shape === "c" && <>
          <rect x="250" y="12" width="120" height="40" rx="10" fill="#fff3e2" stroke={C.orange} strokeWidth="1.5" />
          <text x="310" y="37" textAnchor="middle" style={{ font: "600 14px system-ui", fill: "#8a4b00" }}>C</text>
          {arrow("M275,54 L185,74", "5")}{arrow("M345,54 L435,74", "6")}
          <path d="M248,102 L372,102" stroke="#c9d4cf" strokeWidth="2" strokeDasharray="4 5" />
          <text x="310" y="96" textAnchor="middle" style={{ font: "12px system-ui", fill: "#8a9a92" }}>spurious</text>
        </>}
        {shape === "same" && <>
          <rect x="248" y="86" width="124" height="32" rx="8" fill="#f3f0fa" stroke="#8265ae" strokeWidth="1.5" />
          <text x="310" y="107" textAnchor="middle" style={{ font: "600 13px system-ui", fill: "#5b4580" }}>same event</text>
        </>}
        <foreignObject x="40" y="146" width="540" height="44"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: "14px system-ui", color: "#455650", textAlign: "center", lineHeight: 1.4 }}>{S.d}</div></foreignObject>
      </Fig>
      <Note tone="warn">
        כל חמשת המבנים מסבירים את אותו מתאם בדיוק. לכן מתאם לבדו — ואפילו מתאם שמשתחזר — אינו קובע כיוון.
        כדי לטעון לסיבתיות צריך סדר זמנים, מניפולציה, או לפחות שלילה של קונפאונדים.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 3. Positions on the mind-body problem */
const POSITIONS = [
  { k: "dual", n: "דואליזם קרטזיאני", sub: "Descartes", one: false, extra: true, d: "הגוף והנפש הם שני סוגי חומר נפרדים. הנפש אינה פיזית, והיא מקיימת אינטראקציה עם הגוף (לדקארט — בבלוטת האצטרובל).", prob: "איך דבר לא-פיזי מניע חומר? זו בעיית האינטראקציה." },
  { k: "pop", n: "אינטראקציוניזם", sub: "Popper & Eccles", one: false, extra: true, d: "גרסה מודרנית של דואליזם: 'העולם השלישי' של התכנים המנטליים משפיע על המוח ומושפע ממנו.", prob: "אותה בעיה בדיוק, רק בניסוח עדכני יותר." },
  { k: "mat", n: "מטריאליזם / מוניזם פיזיקלי", sub: "Dennett", one: true, extra: false, d: "קיים רק חומר. התודעה היא מה שהמוח עושה; אין 'רכיב נוסף'. כשנסביר את כל התפקודים לא יישאר מה להסביר.", prob: "המתנגדים טוענים שהתשובה הזו פשוט מבטלת את השאלה במקום לענות עליה." },
  { k: "prop", n: "מוניזם עם תכונות מנטליות", sub: "Chalmers", one: true, extra: true, d: "קיים רק סוג אחד של חומר, אבל לחוויה יש מעמד בסיסי שלא נגזר מהתיאור הפיזיקלי. מכאן גם הבעיה הקשה.", prob: "אם החוויה בסיסית — מה קובע איפה היא מופיעה ואיפה לא?" },
  { k: "pan", n: "פנפסיכיזם", sub: "", one: true, extra: true, d: "חוויה (או פרוטו-חוויה) היא תכונה של החומר עצמו, בכל מקום, ולא משהו שצץ רק במוחות מורכבים.", prob: "בעיית הצירוף: איך הרבה חוויות זעירות מצטרפות לחוויה אחת מאוחדת?" },
  { k: "epi", n: "אפי-פנומנליזם", sub: "", one: true, extra: true, d: "התודעה קיימת אך היא תוצר לוואי בלבד: המוח גורם לה, והיא לא גורמת לכלום.", prob: "אם היא לא עושה דבר — למה האבולוציה שמרה עליה, ואיך אנחנו מדברים עליה?" }
];

export function MindBody() {
  const [k, setK] = useState("dual");
  const p = POSITIONS.find(x => x.k === k);
  return (
    <>
      <p className="glab-lead">
        שתי שאלות ממיינות כמעט כל עמדה בבעיית גוף-נפש: האם יש <strong>סוג אחד של חומר או שניים</strong>,
        והאם התודעה היא <strong>"מרכיב נוסף"</strong> או שהיא ממילא כלולה במה שהמוח עושה.
      </p>
      <div className="glab-controls">
        <Seg label="עמדה" options={POSITIONS.map(x => ({ value: x.k, label: x.n }))} value={k} onChange={setK} />
      </div>
      <Fig label="מיקום העמדה על שני הצירים" height={210}>
        <line x1="80" y1="170" x2="580" y2="170" stroke="#c9d4cf" strokeWidth="1.5" />
        <line x1="80" y1="170" x2="80" y2="24" stroke="#c9d4cf" strokeWidth="1.5" />
        <text x="330" y="194" textAnchor="middle" style={{ font: "12px system-ui", fill: "#8a9a92" }}>one substance  →</text>
        <text x="66" y="100" textAnchor="middle" transform="rotate(-90 66 100)" style={{ font: "12px system-ui", fill: "#8a9a92" }}>extra ingredient  →</text>
        {POSITIONS.map((x) => {
          const cx = x.one ? 440 : 190, cy = x.extra ? 62 : 136;
          const off = x.k === "pan" ? 90 : x.k === "epi" ? -80 : x.k === "pop" ? 70 : x.k === "prop" ? 0 : 0;
          const oy = x.k === "pan" ? 34 : x.k === "epi" ? 34 : x.k === "pop" ? 42 : 0;
          const on = x.k === k;
          return (
            <g key={x.k} opacity={on ? 1 : 0.4}>
              <circle cx={cx + off} cy={cy + oy} r={on ? 13 : 8} fill={on ? "#8265ae" : "#c3b8d8"} />
              <text x={cx + off} y={cy + oy - (on ? 20 : 14)} textAnchor="middle" style={{ font: `${on ? "600 " : ""}12px system-ui`, fill: "#5b4580" }}>{x.n.split(" ")[0]}</text>
            </g>
          );
        })}
      </Fig>
      <Stats items={[["סוגי חומר", p.one ? "אחד" : "שניים"], ["התודעה כרכיב נוסף", p.extra ? "כן" : "לא"]]} />
      <Note>{p.d}</Note>
      <Note tone="warn"><strong>הקושי המרכזי: </strong>{p.prob}</Note>
    </>
  );
}

/* ---------------------------------------------------------------- 4. Global workspace */
const MODULES = [
  { n: "ראייה", y: 40 }, { n: "שמיעה", y: 78 }, { n: "שפה", y: 116 },
  { n: "זיכרון", y: 154 }, { n: "מוטוריקה", y: 192 }
];

export function Workspace() {
  const [win, setWin] = useState(1);
  const [load, setLoad] = useState(4);
  const winner = MODULES[win];
  return (
    <>
      <p className="glab-lead">
        לפי מודל <strong>מרחב העבודה הגלובלי</strong> (Baars, ואחריו Dehaene) מודולים רבים עובדים במקביל ובלי מודעות.
        רק תוכן אחד זוכה בכל רגע בגישה ל"מרחב העבודה" ומשודר משם לכל המערכת — וזה מה שאנחנו קוראים לו מודע.
      </p>
      <div className="glab-controls">
        <Seg label="מי זוכה בשידור" options={MODULES.map((m, i) => ({ value: String(i), label: m.n }))} value={String(win)} onChange={(v) => setWin(+v)} />
        <Slider label="מספר המודולים המתחרים" value={load} min={2} max={5} onChange={setLoad} show={`${load}`} />
      </div>
      <Fig label="מודולים מקבילים, מרחב עבודה אחד, ושידור חוזר" height={250}>
        <rect x="236" y="62" width="150" height="124" rx="16" fill="#f3f0fa" stroke="#8265ae" strokeWidth="2" />
        <text x="311" y="52" textAnchor="middle" style={{ font: "600 13px system-ui", fill: "#5b4580" }}>global workspace</text>
        <foreignObject x="242" y="100" width="138" height="54"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: "700 16px system-ui", color: "#5b4580", textAlign: "center", lineHeight: 1.2 }}>{winner.n}</div></foreignObject>
        {MODULES.slice(0, load).map((m, i) => {
          const on = i === win;
          return (
            <g key={m.n}>
              <rect x="22" y={m.y - 14} width="112" height="28" rx="8" fill={on ? "#eaf2fd" : "#f4f6f5"} stroke={on ? C.blue : "#d8e1dc"} strokeWidth={on ? 2 : 1} />
              <foreignObject x="26" y={m.y - 11} width="104" height="22"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: `${on ? "600 " : ""}13px system-ui`, color: on ? "#163c2b" : "#8a9a92", textAlign: "center" }}>{m.n}</div></foreignObject>
              <path d={`M136,${m.y} L232,${on ? 124 : m.y > 124 ? 160 : 90}`} stroke={on ? C.blue : "#dfe6e3"} strokeWidth={on ? 2.5 : 1.2} fill="none" strokeDasharray={on ? undefined : "4 4"} />
            </g>
          );
        })}
        {MODULES.slice(0, load).map((m) => (
          <path key={"b" + m.n} d={`M390,124 L492,${m.y}`} stroke="#8265ae" strokeWidth="1.6" fill="none" opacity="0.55" markerEnd="url(#ar2)" />
        ))}
        <defs><marker id="ar2" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#8265ae" /></marker></defs>
        <text x="552" y="118" textAnchor="middle" style={{ font: "600 12px system-ui", fill: "#5b4580" }}>broadcast</text>
        <text x="552" y="136" textAnchor="middle" style={{ font: "11px system-ui", fill: "#8a9a92" }}>to all modules</text>
        <text x="78" y="226" textAnchor="middle" style={{ font: "11px system-ui", fill: "#8a9a92" }}>unconscious, parallel</text>
      </Fig>
      <Stats items={[["מודולים פעילים", load], ["מודעים בו-זמנית", 1, "good"], ["לא מודעים", load - 1]]} />
      <Note>
        שימו לב מה המודל מסביר ומה לא: הוא מסביר <strong>למה יש גישה אחת בכל רגע</strong> ולמה תוכן מודע זמין לדיווח, לזיכרון ולשליטה —
        כלומר הוא נותן תשובה טובה לבעיות הקלות. הוא לא מסביר למה השידור הזה <strong>מורגש</strong> מבפנים.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 5. Necker cube / bistability */
export function Necker() {
  const [front, setFront] = useState(0);
  const [auto, setAuto] = useState(false);
  React.useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => setFront(f => 1 - f), 2200);
    return () => clearInterval(t);
  }, [auto]);
  const A = { x: 150, y: 70 }, B = { x: 290, y: 70 }, Cc = { x: 290, y: 190 }, D = { x: 150, y: 190 };
  const o = 62;
  const a2 = { x: A.x + o, y: A.y - o }, b2 = { x: B.x + o, y: B.y - o }, c2 = { x: Cc.x + o, y: Cc.y - o }, d2 = { x: D.x + o, y: D.y - o };
  const L = (p, qq, bold) => <line key={`${p.x}${p.y}${qq.x}${qq.y}`} x1={p.x} y1={p.y} x2={qq.x} y2={qq.y} stroke={bold ? "#5b4580" : "#b7aecb"} strokeWidth={bold ? 4 : 1.8} />;
  const nearFront = front === 0;
  return (
    <>
      <p className="glab-lead">
        הגירוי לא משתנה — רק הפרשנות. קובית נקר היא דוגמה ל<strong>תפיסה דו-יציבה</strong>: אותו קלט לרשתית מייצר שתי חוויות
        שמתחלפות, ולעולם לא שתיהן יחד. לכן היא כלי מועדף לחיפוש NCC: אפשר לשמור את הקלט קבוע ולשאול מה במוח משתנה עם החוויה.
      </p>
      <div className="glab-controls">
        <Check label="החלפה אוטומטית" checked={auto} onChange={setAuto} />
      </div>
      <div className="glab-actions">
        <button type="button" className="glab-btn" onClick={() => setFront(f => 1 - f)}>הפכי את הקובייה</button>
      </div>
      <Fig label="קובית נקר בשתי הפרשנויות" height={270}>
        {L(a2, b2, !nearFront)}{L(b2, c2, !nearFront)}{L(c2, d2, !nearFront)}{L(d2, a2, !nearFront)}
        {L(A, B, nearFront)}{L(B, Cc, nearFront)}{L(Cc, D, nearFront)}{L(D, A, nearFront)}
        {L(A, a2)}{L(B, b2)}{L(Cc, c2)}{L(D, d2)}
        <foreignObject x="400" y="96" width="200" height="90"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: "14px system-ui", color: "#455650", lineHeight: 1.45 }}>
          {nearFront ? "הפאה הקרובה היא זו שלמטה-שמאל: מסתכלים על הקובייה מעט מלמעלה." : "הפאה הקרובה היא זו שלמעלה-ימין: מסתכלים על הקובייה מעט מלמטה."}
        </div></foreignObject>
      </Fig>
      <Note tone="good">
        זה בדיוק ההיגיון של <strong>NCC</strong>: הקלט החושי זהה בשתי הפרשנויות, ולכן כל הבדל עצבי שנמדד בין הן קשור לחוויה עצמה
        ולא לגירוי. אותו היגיון עומד מאחורי השימוש בתחרות בין-עינית ובגירויים על סף המודעות.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 6. IIT vs GNWT */
export function Adversarial() {
  const [theory, setTheory] = useState("iit");
  const iit = theory === "iit";
  return (
    <>
      <p className="glab-lead">
        בשנת 2025 פורסמה בכתב העת <strong>Nature</strong> תוצאה של "שיתוף פעולה יריב": שתי התיאוריות המובילות הסכימו מראש על
        חיזויים שיכולים להפריך אותן, ורק אז נאספו הנתונים. זו דרך לעקוף את ההטיה שבה כל מעבדה בודקת רק את התיאוריה שלה.
      </p>
      <div className="glab-controls">
        <Seg label="תיאוריה" options={[{ value: "iit", label: "IIT — אינטגרציית מידע" }, { value: "gnwt", label: "GNWT — מרחב עבודה גלובלי" }]} value={theory} onChange={setTheory} />
      </div>
      <Fig label="היכן כל תיאוריה ממקמת את התודעה במוח" height={200}>
        <ellipse cx="300" cy="104" rx="250" ry="88" fill="#f7f9f8" stroke="#d8e1dc" strokeWidth="1.5" />
        <ellipse cx="430" cy="104" rx="105" ry="68" fill={iit ? "#e4dcf3" : "#f4f6f5"} stroke={iit ? "#8265ae" : "#d8e1dc"} strokeWidth={iit ? 2.5 : 1} />
        <text x="430" y="100" textAnchor="middle" style={{ font: `${iit ? "600 " : ""}13px system-ui`, fill: iit ? "#5b4580" : "#8a9a92" }}>posterior hot zone</text>
        <text x="430" y="120" textAnchor="middle" style={{ font: "11px system-ui", fill: "#8a9a92" }}>אחורי: ראייה ועיבוד</text>
        <ellipse cx="150" cy="104" rx="88" ry="62" fill={iit ? "#f4f6f5" : "#dceaf9"} stroke={iit ? "#d8e1dc" : C.blue} strokeWidth={iit ? 1 : 2.5} />
        <text x="150" y="100" textAnchor="middle" style={{ font: `${iit ? "" : "600 "}13px system-ui`, fill: iit ? "#8a9a92" : "#17568f" }}>prefrontal</text>
        <text x="150" y="120" textAnchor="middle" style={{ font: "11px system-ui", fill: "#8a9a92" }}>קדמי: דיווח ובקרה</text>
        <text x="300" y="186" textAnchor="middle" style={{ font: "11px system-ui", fill: "#8a9a92" }}>cortex (schematic)</text>
      </Fig>
      <Tbl label="התיאוריה הנבחרת" head={["", iit ? "IIT (Tononi)" : "GNWT (Dehaene)"]} rows={[
        ["מה יוצר תודעה", iit ? "מידע משולב במערכת — הכמות phi. ככל שהמערכת יותר מאוחדת ובלתי ניתנת לפירוק, יש יותר תודעה." : "שידור גלובלי של תוכן למרחב העבודה, עם 'התלקחות' (ignition) של רשתות חזיתיות."],
        ["איפה במוח", iit ? "באזור האחורי ('האזור החם'), גם בלי שום דיווח" : "ברשת פרונטו-פריאטלית, שקשורה גם לדיווח"],
        ["חיזוי מרכזי שנבדק", iit ? "סנכרון מתמשך באזור האחורי לכל אורך החשיפה לגירוי" : "התלקחות חזיתית בתחילת הגירוי ובסופו"],
        ["התוצאה בפועל", iit ? "חלק מהחיזויים לא אושרו: הסנכרון המתמשך לא נמצא כצפוי" : "חלק מהחיזויים לא אושרו: לא כל התוכן המודע יוצג בקליפה החזיתית"]
      ]} />
      <Note tone="warn">
        <strong>המסקנה שכדאי לזכור למבחן: </strong>אף אחת מהתיאוריות לא "ניצחה". שתיהן ספגו פגיעה חלקית.
        זה מחזק את הטענה שהבעיה הקשה לא נפתרת בעוד ניסוי מתוחכם — וזה גם הרקע להתערבות של קוך וצ'למרס, שהוכרעה ב-2023 לטובת הפילוסוף.
      </Note>
    </>
  );
}

export const CONS_INTRO_WIDGETS = {
  hardproblem: HardProblem, causedir: CauseDir, mindbody: MindBody,
  gworkspace: Workspace, necker: Necker, adversarial: Adversarial
};
