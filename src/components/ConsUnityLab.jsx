import React, { useEffect, useMemo, useRef, useState } from "react";
import { Rich, Seg, Note, Slider, Check, Stats, C } from "./labKit";

const Fig = ({ label, children, height = 230, w = 620 }) => (
  <div className="ilab-fig">
    <svg viewBox={`0 0 ${w} ${height}`} role="img" aria-label={label} direction="ltr" style={{ width: "100%", height: "auto" }}>
      {children}
    </svg>
  </div>
);

/* ---------------------------------------------------------------- 1. Change blindness */
const SCENE = [
  { id: "sky", x: 20, y: 18, w: 580, h: 96, fill: "#cfe4f7", r: 6 },
  { id: "ground", x: 20, y: 114, w: 580, h: 80, fill: "#dfeadd", r: 6 },
  { id: "house", x: 70, y: 70, w: 120, h: 110, fill: "#e8d9c3", r: 4 },
  { id: "roof", poly: "60,72 130,28 200,72", fill: "#b7694f" },
  { id: "door", x: 112, y: 128, w: 34, h: 52, fill: "#8a6a4a", r: 3 },
  { id: "tree", cx: 300, cy: 96, r: 40, fill: "#6fa86b" },
  { id: "trunk", x: 293, y: 130, w: 14, h: 52, fill: "#8a6a4a" },
  { id: "car", x: 400, y: 140, w: 110, h: 40, fill: "#4b7fb5", r: 8 },
  { id: "wheel1", cx: 424, cy: 182, r: 10, fill: "#2b3a45" },
  { id: "wheel2", cx: 486, cy: 182, r: 10, fill: "#2b3a45" },
  { id: "sun", cx: 540, cy: 50, r: 22, fill: "#f2c94c" }
];
const CHANGES = [
  { k: "sun", label: "השמש", apply: (o) => (o.id === "sun" ? { ...o, r: 0 } : o), tell: "השמש נעלמה לגמרי מהפינה." },
  { k: "car", label: "צבע המכונית", apply: (o) => (o.id === "car" ? { ...o, fill: "#c0504d" } : o), tell: "המכונית החליפה צבע מכחול לאדום." },
  { k: "roof", label: "גובה הגג", apply: (o) => (o.id === "roof" ? { ...o, poly: "60,72 130,6 200,72" } : o), tell: "הגג התארך כלפי מעלה." },
  { k: "tree", label: "גודל העץ", apply: (o) => (o.id === "tree" ? { ...o, r: 26 } : o), tell: "צמרת העץ התכווצה." }
];

export function ChangeBlind() {
  const [ci, setCi] = useState(0);
  const [blank, setBlank] = useState(true);
  const [run, setRun] = useState(false);
  const [alt, setAlt] = useState(false);
  const [found, setFound] = useState(false);
  const [flips, setFlips] = useState(0);
  const change = CHANGES[ci];
  useEffect(() => {
    if (!run) return;
    const t = setInterval(() => setAlt(a => { if (a) setFlips(f => f + 1); return !a; }), blank ? 520 : 760);
    return () => clearInterval(t);
  }, [run, blank]);
  const objs = alt ? SCENE.map(change.apply) : SCENE;
  const gap = blank && run && alt === false && flips > 0;
  const draw = (o) => o.poly
    ? <polygon key={o.id} points={o.poly} fill={o.fill} />
    : o.cx !== undefined
      ? <circle key={o.id} cx={o.cx} cy={o.cy} r={o.r} fill={o.fill} />
      : <rect key={o.id} x={o.x} y={o.y} width={o.w} height={o.h} rx={o.r || 0} fill={o.fill} />;
  return (
    <>
      <p className="glab-lead">
        שתי גרסאות של אותה תמונה מתחלפות. כשביניהן מופיע <strong>מסך ריק קצר</strong> — אפילו שינוי גדול נעלם מהעין,
        כי המעבר החזותי הפתאומי שמושך בדרך כלל את הקשב נבלע ברעש. בלי המסך הריק אותו שינוי קופץ מיד.
      </p>
      <div className="glab-controls">
        <Seg label="מה משתנה" options={CHANGES.map((c, i) => ({ value: String(i), label: c.label }))} value={String(ci)} onChange={(v) => { setCi(+v); setFound(false); setFlips(0); }} />
        <Check label="מסך ריק בין התמונות (flicker)" checked={blank} onChange={(v) => { setBlank(v); setFound(false); setFlips(0); }} />
      </div>
      <div className="glab-actions">
        <button type="button" className="glab-btn" onClick={() => setRun(r => !r)}>{run ? "עצרי" : "הפעילי החלפה"}</button>
        <button type="button" className="glab-btn" onClick={() => setFound(true)}>הראי לי את ההבדל</button>
      </div>
      <Fig label="שתי גרסאות של אותה סצנה" height={210}>
        {gap ? <rect x="20" y="18" width="580" height="176" rx="6" fill="#20242a" /> : objs.map(draw)}
        {found && <rect x={change.k === "sun" ? 505 : change.k === "car" ? 392 : change.k === "roof" ? 52 : 252} y={change.k === "sun" ? 16 : change.k === "car" ? 132 : change.k === "roof" ? 0 : 48}
          width={change.k === "sun" ? 72 : change.k === "car" ? 128 : 156} height={change.k === "sun" ? 70 : change.k === "car" ? 62 : change.k === "roof" ? 82 : 100}
          rx="8" fill="none" stroke={C.orange} strokeWidth="3" strokeDasharray="7 5" />}
      </Fig>
      <Stats items={[["מחזורי החלפה", flips], ["מסך ריק", blank ? "יש" : "אין", blank ? "warn" : "good"]]} />
      {found && <Note tone="good">{change.tell}</Note>}
      <Note>
        במחקרי האב של Simons ו-Levin בערך <strong>75%</strong> מהנבדקים פספסו שינוי בתמונה, וכ-<strong>50%</strong> לא שמו לב
        שבן השיח שלהם הוחלף באדם אחר באמצע שיחה. זה המקור לטענה של Blackmore על <strong>"אשליה גדולה"</strong>:
        אנחנו חשים שאנחנו רואים סצנה עשירה ומלאה, אבל בפועל מיוצג בכל רגע רק מה שהקשב נוגע בו.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 2. Inattentional blindness */
export function Inattention() {
  const [task, setTask] = useState("count");
  const [show, setShow] = useState(false);
  return (
    <>
      <p className="glab-lead">
        בעיוורון לשינוי התמונה מתחלפת. ב<strong>עיוורון מחוסר קשב</strong> דבר לא מתחלף — פשוט מופיע גירוי בולט,
        והקשב עסוק במקום אחר. בניסוי המפורסם של Simons ו-Chabris (1999) הנבדקים ספרו מסירות כדור,
        וכמחציתם לא דיווחו על אדם בתחפושת גורילה שחצה את המסך.
      </p>
      <div className="glab-controls">
        <Seg label="מה המשימה שלך" options={[{ value: "count", label: "ספרי מסירות בין החולצות הלבנות" }, { value: "free", label: "צפייה חופשית" }]} value={task} onChange={(v) => { setTask(v); setShow(false); }} />
      </div>
      <Fig label="סצנת המסירות עם גירוי בלתי צפוי" height={210}>
        <rect x="20" y="18" width="580" height="176" rx="8" fill="#f4f6f5" stroke="#d8e1dc" />
        {[[90, 70], [200, 52], [310, 78], [150, 150], [270, 140]].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="16" fill={i % 2 ? "#2b3a45" : "#ffffff"} stroke="#8a9a92" strokeWidth="1.5" />
            <rect x={x - 12} y={y + 16} width="24" height="30" rx="6" fill={i % 2 ? "#2b3a45" : "#ffffff"} stroke="#8a9a92" strokeWidth="1.5" />
          </g>
        ))}
        <circle cx="240" cy="100" r="9" fill={C.orange} />
        <g opacity={task === "free" || show ? 1 : 0.1}>
          <ellipse cx="470" cy="112" rx="42" ry="56" fill="#4a3f35" />
          <circle cx="470" cy="56" r="26" fill="#4a3f35" />
          <circle cx="461" cy="52" r="4" fill="#fff" /><circle cx="479" cy="52" r="4" fill="#fff" />
          <text x="470" y="186" textAnchor="middle" style={{ font: "600 12px system-ui", fill: "#4a3f35" }}>הגירוי הבלתי צפוי</text>
        </g>
      </Fig>
      <div className="glab-actions">
        <button type="button" className="glab-btn" onClick={() => setShow(s => !s)}>{show ? "הסתירי" : "חשפי את מה שהוחמץ"}</button>
      </div>
      <Note tone="warn">
        <strong>למה זה חשוב קלינית ומעשית: </strong>במחקר של Drew ועמיתיו (2013) <strong>83%</strong> מהרדיולוגים המנוסים
        לא הבחינו בתמונת גורילה שהושתלה בסריקת CT שהם סרקו לאיתור גושים. מומחיות אינה מחסנת מפני עיוורון מחוסר קשב — היא
        דווקא מצמצמת את הקשב למה שמחפשים.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 3. Libet timeline */
export function Libet() {
  const [rp, setRp] = useState(-550);
  const [w, setW] = useState(-200);
  const px = (ms) => 80 + ((ms + 900) / 1000) * 460;
  const order = rp < w ? "המוח מקדים את הרצון" : "הרצון מקדים את המוח";
  return (
    <>
      <p className="glab-lead">
        בניסוי של Libet (1983) נמדדו שלושה זמנים: <strong>RP</strong> — פוטנציאל המוכנות במוח, <strong>W</strong> — הרגע שבו
        הנבדק דיווח שהחליט לזוז, ו-<strong>M</strong> — התנועה עצמה. גררו את הסמנים וראו מה קורה לפרשנות.
      </p>
      <div className="glab-controls">
        <Slider label="זמן ה-RP (אלפיות שנייה לפני התנועה)" value={rp} min={-900} max={-50} step={10} onChange={setRp} show={`${rp} ms`} />
        <Slider label="זמן הדיווח W" value={w} min={-900} max={-50} step={10} onChange={setW} show={`${w} ms`} />
      </div>
      <Fig label="ציר הזמן של ליבט" height={200}>
        <line x1="70" y1="120" x2="570" y2="120" stroke="#c9d4cf" strokeWidth="2" />
        {[-900, -600, -300, 0].map(t => (
          <g key={t}>
            <line x1={px(t)} y1="114" x2={px(t)} y2="126" stroke="#c9d4cf" strokeWidth="1.5" />
            <text x={px(t)} y="144" textAnchor="middle" style={{ font: "11px system-ui", fill: "#8a9a92" }}>{t}</text>
          </g>
        ))}
        <text x="320" y="166" textAnchor="middle" style={{ font: "11px system-ui", fill: "#8a9a92" }}>ms relative to movement</text>
        <g>
          <line x1={px(rp)} y1="52" x2={px(rp)} y2="120" stroke={C.blue} strokeWidth="2.5" />
          <circle cx={px(rp)} cy="52" r="7" fill={C.blue} />
          <text x={px(rp)} y="40" textAnchor="middle" style={{ font: "600 12px system-ui", fill: "#17568f" }}>RP</text>
        </g>
        <g>
          <line x1={px(w)} y1="80" x2={px(w)} y2="120" stroke={C.orange} strokeWidth="2.5" />
          <circle cx={px(w)} cy="80" r="7" fill={C.orange} />
          <text x={px(w)} y="70" textAnchor="middle" style={{ font: "600 12px system-ui", fill: "#8a4b00" }}>W</text>
        </g>
        <g>
          <line x1={px(0)} y1="96" x2={px(0)} y2="120" stroke="#0b8a63" strokeWidth="2.5" />
          <circle cx={px(0)} cy="96" r="7" fill="#0b8a63" />
          <text x={px(0)} y="88" textAnchor="middle" style={{ font: "600 12px system-ui", fill: "#0b6b4d" }}>M</text>
        </g>
      </Fig>
      <Stats items={[["RP לפני W", `${w - rp} ms`, rp < w ? "warn" : "good"], ["המסקנה", order]]} />
      <Note tone={rp < w ? "warn" : "good"}>
        {rp < w
          ? "זה הממצא המקורי: פעילות ההכנה במוח מקדימה בכמה מאות אלפיות שנייה את הרגע שבו הנבדק חש שהחליט. מכאן הטענה המפורסמת שהתחושה שהחלטנו מגיעה מאוחר מדי מכדי להיות הסיבה."
          : "במצב הזה התחושה מקדימה את המוח — וזה לא מה שנמצא. שימו לב שזה בדיוק מה שאינטואיציית הרצון החופשי מצפה לו."}
      </Note>
      <Note>
        <strong>מה הביקורת אומרת: </strong>W נמדד בעצמו בדיווח על שעון, ולכן הוא חשוף לאותן הטיות תזמון שליבט עצמו תיאר
        (ה"קדימון" — antedating). בנוסף, Haggard ו-Eimer הראו ש-RP הכללי לא בהכרח מנבא <strong>איזו</strong> יד תזוז,
        ו-Soon ועמיתיו (2008) הראו בניבוי fMRI הטיה שמקדימה את הדיווח אפילו בשניות — אבל בדיוק נמוך.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 4. Split brain */
export function SplitBrain() {
  const [field, setField] = useState("left");
  const [cut, setCut] = useState(true);
  const left = field === "left";
  const hemi = left ? "ימני" : "שמאלי";
  const canSay = !cut || !left;
  return (
    <>
      <p className="glab-lead">
        בניתוח לניתוק הקורפוס קלוסום כל חצי שדה ראייה ממשיך להגיע ל<strong>המיספרה הנגדית</strong>, אבל המידע כבר לא עובר ביניהן.
        כיוון שהדיבור יושב בדרך כלל בהמיספרה השמאלית, מה שהוצג בשדה השמאלי מגיע להמיספרה הימנית — ו"לא ניתן לומר" אותו.
      </p>
      <div className="glab-controls">
        <Seg label="באיזה שדה ראייה מוצגת המילה" options={[{ value: "left", label: "שדה שמאלי" }, { value: "right", label: "שדה ימני" }]} value={field} onChange={setField} />
        <Check label="הקורפוס קלוסום נותק" checked={cut} onChange={setCut} />
      </div>
      <Fig label="מסלול המידע מהשדה הראייתי אל ההמיספרות" height={250}>
        <rect x="150" y="14" width="150" height="40" rx="8" fill={left ? "#fff3e2" : "#f4f6f5"} stroke={left ? C.orange : "#d8e1dc"} strokeWidth={left ? 2.5 : 1} />
        <text x="225" y="39" textAnchor="middle" style={{ font: "13px system-ui", fill: "#455650" }}>שדה שמאלי</text>
        <rect x="320" y="14" width="150" height="40" rx="8" fill={left ? "#f4f6f5" : "#fff3e2"} stroke={left ? "#d8e1dc" : C.orange} strokeWidth={left ? 1 : 2.5} />
        <text x="395" y="39" textAnchor="middle" style={{ font: "13px system-ui", fill: "#455650" }}>שדה ימני</text>
        <path d="M225,58 L395,120" stroke={left ? C.orange : "#e3e9e6"} strokeWidth={left ? 3 : 1.5} fill="none" />
        <path d="M395,58 L225,120" stroke={left ? "#e3e9e6" : C.orange} strokeWidth={left ? 1.5 : 3} fill="none" />
        <ellipse cx="225" cy="166" rx="100" ry="46" fill={left ? "#f4f6f5" : "#dceaf9"} stroke={left ? "#d8e1dc" : C.blue} strokeWidth={left ? 1 : 2.5} />
        <text x="225" y="162" textAnchor="middle" style={{ font: "600 13px system-ui", fill: "#17568f" }}>המיספרה שמאלית</text>
        <text x="225" y="182" textAnchor="middle" style={{ font: "11px system-ui", fill: "#8a9a92" }}>דיבור · "המפרש"</text>
        <ellipse cx="395" cy="166" rx="100" ry="46" fill={left ? "#e4dcf3" : "#f4f6f5"} stroke={left ? "#8265ae" : "#d8e1dc"} strokeWidth={left ? 2.5 : 1} />
        <text x="395" y="162" textAnchor="middle" style={{ font: "600 13px system-ui", fill: "#5b4580" }}>המיספרה ימנית</text>
        <text x="395" y="182" textAnchor="middle" style={{ font: "11px system-ui", fill: "#8a9a92" }}>יד שמאל · ללא דיבור</text>
        <line x1="310" y1="130" x2="310" y2="202" stroke={cut ? "#ec4647" : "#0b8a63"} strokeWidth="4" strokeDasharray={cut ? "6 7" : undefined} />
        <text x="310" y="224" textAnchor="middle" style={{ font: "11px system-ui", fill: cut ? "#b32f30" : "#0b6b4d" }}>{cut ? "corpus callosum — cut" : "corpus callosum — intact"}</text>
      </Fig>
      <Stats items={[
        ["המילה הגיעה אל", `המיספרה ${hemi}`],
        ["דיווח מילולי", canSay ? "אפשרי" : "אין", canSay ? "good" : "warn"],
        ["הצבעה ביד שמאל", cut && left ? "מדויקת" : "אפשרית", "good"]
      ]} />
      <Note tone={canSay ? "good" : "warn"}>
        {canSay
          ? "המילה הגיעה אל ההמיספרה המדברת, ולכן הנבדק מדווח עליה בלי קושי."
          : "הנבדק אומר שלא ראה דבר — ובכל זאת יד שמאל בוחרת נכון את החפץ המתאים. שני דיווחים סותרים מאותו אדם."}
      </Note>
      <Note>
        <strong>הדוגמה הקלאסית: </strong>לשדה הימני מוצגת רגל של תרנגולת ולשדה השמאלי נוף מושלג. יד ימין בוחרת תרנגולת, ויד שמאל
        בוחרת את חפירה. ההמיספרה השמאלית, שכלל לא ראתה את השלג, מסבירה מיד: "צריך חפירה כדי לנקות את לול התרנגולות" —
        <strong>קונפבולציה</strong> שגזניגה כינה פעולת ה<strong>"מפרש"</strong>. ספרי קרא לממצא הזה שתי תודעות נפרדות; גזניגה ראה בו
        מערכת פרשנית אחת שממציאה סיפור סביר מתוך מידע חלקי.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 5. Binding */
export function Binding() {
  const [bound, setBound] = useState(true);
  const items = [
    { shape: "circle", color: C.red, x: 140 },
    { shape: "square", color: C.blue, x: 310 },
    { shape: "triangle", color: "#0b8a63", x: 480 }
  ];
  return (
    <>
      <p className="glab-lead">
        צבע, צורה, תנועה ומיקום מעובדים ב<strong>מסלולים מוחיים נפרדים</strong>, בקצבים שונים ובלי "מקום מרכזי" שבו הכול נפגש.
        ובכל זאת אנחנו חווים עצם אחד שלם. זו <strong>בעיית הקישור</strong> (binding problem).
      </p>
      <div className="glab-controls">
        <Check label="הקישור מצליח" checked={bound} onChange={setBound} />
      </div>
      <Fig label="תכונות קשורות לעומת תכונות מפורקות" height={230}>
        <text x="310" y="26" textAnchor="middle" style={{ font: "600 13px system-ui", fill: "#455650" }}>{bound ? "חוויה אחת מאוחדת" : "אותן תכונות, ללא איחוד"}</text>
        {items.map((it, i) => {
          const cy = bound ? 120 : 92;
          const colorY = bound ? cy : 178;
          return (
            <g key={i}>
              {it.shape === "circle" && <circle cx={it.x} cy={cy} r="34" fill={bound ? it.color : "none"} stroke={bound ? "none" : "#8a9a92"} strokeWidth="2" strokeDasharray={bound ? undefined : "5 4"} />}
              {it.shape === "square" && <rect x={it.x - 32} y={cy - 32} width="64" height="64" rx="6" fill={bound ? it.color : "none"} stroke={bound ? "none" : "#8a9a92"} strokeWidth="2" strokeDasharray={bound ? undefined : "5 4"} />}
              {it.shape === "triangle" && <polygon points={`${it.x},${cy - 36} ${it.x + 36},${cy + 30} ${it.x - 36},${cy + 30}`} fill={bound ? it.color : "none"} stroke={bound ? "none" : "#8a9a92"} strokeWidth="2" strokeDasharray={bound ? undefined : "5 4"} />}
              {!bound && <rect x={it.x - 26} y={colorY - 16} width="52" height="30" rx="6" fill={it.color} opacity="0.85" />}
            </g>
          );
        })}
        {!bound && <>
          <text x="60" y="100" textAnchor="middle" style={{ font: "11px system-ui", fill: "#8a9a92" }}>shape</text>
          <text x="60" y="180" textAnchor="middle" style={{ font: "11px system-ui", fill: "#8a9a92" }}>color</text>
          <line x1="20" y1="146" x2="600" y2="146" stroke="#e3e9e6" strokeWidth="1.5" strokeDasharray="6 6" />
        </>}
      </Fig>
      <Note>
        לפי <strong>Bayne ו-Chalmers (2003)</strong> כדאי להפריד שני מובנים של אחידות. <strong>אחידות של גישה</strong>:
        התכנים זמינים יחד לאותה מערכת של דיווח ובקרה. <strong>אחידות פנומנלית</strong>: הם נחווים כחלק מחוויה אחת.
        במוח חצוי אחידות הגישה נשברת בבירור; האם גם הפנומנלית — זו עדיין שאלה פתוחה, והיא בדיוק מה שהמבחן אוהב לשאול.
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 6. Fragmented mind map */
const SYNDROMES = [
  { k: "amnesia", n: "אמנזיה אנטרוגרדית", what: "תפיסה ולמידה חדשה ממשיכות לעבוד, אבל הזיכרון האפיזודי לא נבנה. האדם מודע בהווה ובלי המשכיות אל אתמול.", unity: "נשברת ההמשכיות בזמן" },
  { k: "neglect", n: "הזנחה חד-צדדית", what: "אחרי פגיעה פריאטלית ימנית, מחצית המרחב פשוט חדלה להתקיים עבור האדם — כולל בדמיון. בניסוי הפיאצה במילאנו של Bisiach הנבדקים תיארו רק את הצד הנגדי בכל פעם.", unity: "נשברת אחידות המרחב" },
  { k: "agnosia", n: "אגנוזיה צורנית חזותית", what: "המטופלת אינה יכולה לדווח על כיוון חריץ, אבל מכוונת את היד נכון כשמבקשים ממנה להכניס כרטיס לתוכו: המסלול הגבי פועל בלי המסלול הבטני.", unity: "נשברת ההתאמה בין חוויה לפעולה" },
  { k: "blindsight", n: "ראייה עיוורת", what: "אחרי פגיעה ב-V1 אין חוויה חזותית בחלק מהשדה, אבל ניחוש מאולץ מדויק הרבה מעל מקרה — אצל חלק מהמטופלים מעל 90%.", unity: "מידע בלי חוויה: עיבוד ללא גישה מודעת" },
  { k: "split", n: "מוח חצוי", what: "שתי ההמיספרות מדווחות דברים שונים על אותו רגע; רק אחת מהן מדברת.", unity: "נשברת אחידות הגישה" },
  { k: "highway", n: "היפנוזת כביש", what: "נוהגים קילומטרים ומגיעים ליעד בלי כל זיכרון מהדרך. הנהיגה עבדה היטב — והחוויה לא נשמרה.", unity: "אוטומטיות בלי המשכיות מודעת" }
];

export function Fragmented() {
  const [k, setK] = useState("amnesia");
  const s = SYNDROMES.find(x => x.k === k);
  return (
    <>
      <p className="glab-lead">
        התחושה שהתודעה היא דבר אחד ורציף נשענת על כך שהמערכת בדרך כלל עובדת. כשחלקים ממנה נפגעים,
        מתברר שהאחידות מורכבת מכמה הרכבות נפרדות — וכל אחת יכולה להישבר לחוד.
      </p>
      <div className="glab-controls">
        <Seg label="התופעה" options={SYNDROMES.map(x => ({ value: x.k, label: x.n }))} value={k} onChange={setK} />
      </div>
      <Fig label="איזה רכיב של האחידות נשבר" height={170}>
        <rect x="30" y="30" width="560" height="104" rx="14" fill="#faf8fd" stroke="#d9d0ea" strokeWidth="1.5" />
        {SYNDROMES.map((x, i) => {
          const on = x.k === k;
          const cx = 76 + i * 94;
          return (
            <g key={x.k} opacity={on ? 1 : 0.35}>
              <circle cx={cx} cy="68" r={on ? 20 : 13} fill={on ? "#8265ae" : "#cfc4e2"} />
              <text x={cx} y="110" textAnchor="middle" style={{ font: `${on ? "600 " : ""}10px system-ui`, fill: "#5b4580" }}>{i + 1}</text>
            </g>
          );
        })}
        <foreignObject x="40" y="136" width="540" height="30"><div xmlns="http://www.w3.org/1999/xhtml" dir="rtl" style={{ font: "600 13px system-ui", color: "#5b4580", textAlign: "center" }}>{s.unity}</div></foreignObject>
      </Fig>
      <Note>{s.what}</Note>
    </>
  );
}

export const CONS_UNITY_WIDGETS = {
  changeblind: ChangeBlind, inattention: Inattention, libet: Libet,
  splitbrain: SplitBrain, binding: Binding, fragmented: Fragmented
};
