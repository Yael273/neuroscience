import React, { useState, useMemo } from "react";
import { Rich, Seg, Note, Slider, Check, Stats, C } from "./labKit";

/* Interactive models for the exam-prep lesson on
   Schone et al. (2025), "Stable cortical body maps before and after arm amputation",
   Nature Neuroscience 28, 2015–2021.
   Registered in NeuroLab.jsx.
   The curves are schematic reconstructions of the paper's figures, built to make the
   logic visible; the numbers quoted in the readouts are the paper's own. */

const HAND_COL = "#e03b3b";
const LIP_COL = "#2a6fd6";
const FOOT_COL = "#0b8a6a";

const N = 49;                      // the paper divides BA3b into 49 segments
const HAND_LO = 17, HAND_HI = 38;  // the hand portion of the strip
const seq = Array.from({ length: N }, (_, i) => i);
const gauss = (x, mu, sd, amp) => amp * Math.exp(-((x - mu) ** 2) / (2 * sd * sd));

/* --------------------------------------------- the S1 strip, session by session */

const SESSIONS = [
  { id: 0, label: "לפני", color: "#1c1c1c", he: "לפני הקטיעה" },
  { id: 1, label: "3 חודשים", color: "#f2a600", he: "3 חודשים אחרי" },
  { id: 2, label: "6 חודשים", color: "#f47230", he: "6 חודשים אחרי" },
  { id: 3, label: "1.5/5 שנים", color: "#ec4647", he: "1.5 או 5 שנים אחרי" }
];

// What was actually found: both curves stay where they were, with ordinary session noise.
function found(s) {
  const j = [0, 0.4, -0.3, 0.2][s];
  const hand = seq.map(i => gauss(i, 27 + j * 0.3, 6.2, 9.2 + j * 0.5) + gauss(i, 20, 3.4, 2.1));
  const lip = seq.map(i => gauss(i, 7.5, 3.2, 10.4 - j * 0.3) + gauss(i, 14, 2.6, 4.2) + 0.4);
  return { hand, lip };
}

// What the classic reorganization account predicts: the hand map dies, the lips invade it.
function predicted(s) {
  const k = [0, 0.45, 0.75, 1][s];
  const hand = seq.map(i => (1 - k) * (gauss(i, 27, 6.2, 9.2) + gauss(i, 20, 3.4, 2.1)));
  const lip = seq.map(i => gauss(i, 7.5 + k * 13, 3.2 + k * 3.4, 10.4) + gauss(i, 14 + k * 10, 2.6, 4.2) + 0.4);
  return { hand, lip };
}

function Strip({ data, session }) {
  const W = 330, H = 180, L = 32, B = 140, T = 14;
  const X = i => L + (i / (N - 1)) * (W - L - 12);
  const Y = v => B - (v / 13) * (B - T);
  const line = a => a.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="namp-svg" role="img"
      aria-label={`פעילות היד והשפתיים לאורך S1, ${session.he}`}>
      <rect x={X(HAND_LO)} y={T} width={X(HAND_HI) - X(HAND_LO)} height={B - T} fill="#eef2f0" />
      <text x={(X(HAND_LO) + X(HAND_HI)) / 2} y={T + 10} textAnchor="middle" fontSize="9" fill="#8a9a92">אזור היד</text>
      <line x1={L} y1={B} x2={W - 10} y2={B} stroke="#cbd6d0" />
      <line x1={L} y1={T} x2={L} y2={B} stroke="#cbd6d0" />
      <polyline points={line(data.lip)} fill="none" stroke={LIP_COL} strokeWidth="2" />
      <polyline points={line(data.hand)} fill="none" stroke={HAND_COL} strokeWidth="2" />
      {/* the segment strip, lateral to medial */}
      {seq.map(i => (
        <rect key={i} x={X(i) - 2.4} y={B + 4} width="4.2" height="6" rx="1"
          fill={`rgb(${20 + i * 2}, ${90 + i * 3}, ${40 + i})`} />
      ))}
      <text x={L + 18} y={B + 21} textAnchor="middle" fontSize="9" fill="#8a9a92">לטרלי</text>
      <text x={W - 32} y={B + 21} textAnchor="middle" fontSize="9" fill="#8a9a92">מדיאלי</text>
      <text x={W / 2} y={B + 34} textAnchor="middle" fontSize="9" fill="#8a9a92">49 מקטעים של BA3b</text>
      <text x={L - 4} y={Y(12) + 3} textAnchor="end" fontSize="8.5" fill="#8a9a92">12</text>
      <text x={L - 4} y={B + 3} textAnchor="end" fontSize="8.5" fill="#8a9a92">0</text>
    </svg>
  );
}

// Center of gravity over the 49 segments — the paper's own measure.
const cog = a => {
  let num = 0, den = 0;
  a.forEach((v, i) => { const w = Math.max(0, v); num += (i + 1) * w; den += w; });
  return den ? num / den : 0;
};
const inHand = a => {
  let s = 0;
  for (let i = HAND_LO; i <= HAND_HI; i++) s += a[i];
  return s / (HAND_HI - HAND_LO + 1);
};

export function S1Strip({ start = "found" }) {
  const [mode, setMode] = useState(start);
  const [s, setS] = useState(0);
  const session = SESSIONS[s];
  const data = useMemo(() => (mode === "found" ? found(s) : predicted(s)), [mode, s]);
  const base = useMemo(() => (mode === "found" ? found(0) : predicted(0)), [mode]);
  const dLip = cog(data.lip) - cog(base.lip);
  const dLipHand = inHand(data.lip) - inHand(base.lip);
  const dHand = inHand(data.hand) - inHand(base.hand);

  return (
    <>
      <Seg label="מה מוצג" value={mode}
        options={[{ value: "found", label: "מה שנמצא במחקר" }, { value: "pred", label: "מה שתיאוריית הארגון מחדש חוזה" }]}
        onChange={setMode} />
      <Seg label="מפגש סריקה" value={s} options={SESSIONS.map(x => ({ value: x.id, label: x.label }))} onChange={setS} />
      <Strip data={data} session={session} />
      <p className="namp-key">
        <span><i style={{ background: HAND_COL }} />יד / יד פנטום</span>
        <span><i style={{ background: LIP_COL }} />שפתיים</span>
      </p>
      <Stats items={[
        ["מרכז הכובד של השפתיים", `${dLip >= 0 ? "+" : ""}${dLip.toFixed(1)} מקטעים`, Math.abs(dLip) > 2 ? "warn" : "good"],
        ["פעילות שפתיים באזור היד", `${dLipHand >= 0 ? "+" : ""}${dLipHand.toFixed(2)} z`, dLipHand > 0.6 ? "warn" : "good"],
        ["פעילות היד באזור היד", `${dHand >= 0 ? "+" : ""}${dHand.toFixed(2)} z`, dHand < -1 ? "warn" : "good"]
      ]} />
      <Note tone={mode === "found" ? "good" : "warn"}>
        <Rich text={mode === "found"
          ? (s === 0
            ? "זו נקודת ההתחלה: לפני הקטיעה. הזיזי את מפגש הסריקה קדימה וראי מה קורה — התשובה של המאמר היא **שלא קורה כמעט כלום**."
            : `${session.he}: שתי העקומות כמעט לא זזו. השינוי במרכז הכובד של השפתיים הוא ${dLip.toFixed(1)} מקטעים — בתוך טווח השונות הרגילה של נבדקי הביקורת. העקומה האדומה, פעילות **יד הפנטום**, עדיין שם במלוא עוצמתה.`)
          : (s === 0
            ? "זו החיזוי הקלאסי, לפני הקטיעה — זהה למצב האמיתי. עכשיו הזיזי קדימה וראי מה התיאוריה הייתה מצפה לראות."
            : `לפי תיאוריית הארגון מחדש, ${session.he} העקומה האדומה הייתה אמורה לדעוך (הקלט ההיקפי נעלם) והעקומה הכחולה הייתה אמורה **לפלוש** לאזור היד. זה בדיוק מה ש**לא** נמצא.`)} />
      </Note>
      {mode === "pred" && <Note><Rich text="החיזוי הזה מבוסס על ניסויי הקופים של מרזניך (1984) ופונס (1991), ועל מחקרי ההדמיה בבני אדם שבאו אחריהם — בראשם Flor et al. (1995), שקשרו את גודל ה״ארגון מחדש״ לעוצמת כאבי הפנטום." /></Note>}
    </>
  );
}

/* ---------------------------------------- winner-takes-all: how the bias is made */

export function WinnerTakesAll() {
  const [withHand, setWithHand] = useState(true);
  const d = found(2);
  const feet = seq.map(i => gauss(i, 45, 4.5, 8.5) + 0.3);
  // Each segment is awarded to whichever body part responds most.
  const win = seq.map(i => {
    const cand = [[d.lip[i], "lip"], [feet[i], "foot"]];
    if (withHand) cand.push([d.hand[i], "hand"]);
    return cand.sort((a, b) => b[0] - a[0])[0][1];
  });
  const lipSegs = seq.filter(i => win[i] === "lip");
  const lipCog = lipSegs.length ? (lipSegs.reduce((a, b) => a + b, 0) / lipSegs.length) + 1 : 0;
  const lipInHand = lipSegs.filter(i => i >= HAND_LO && i <= HAND_HI).length;
  const COL = { hand: HAND_COL, lip: LIP_COL, foot: FOOT_COL };
  const W = 330, H = 76, L = 14;
  const X = i => L + (i / N) * (W - L - 12);
  const bw = (W - L - 12) / N;
  return (
    <>
      <Check label="לכלול את **היד** (יד הפנטום) בניתוח" checked={withHand} onChange={setWithHand} />
      <svg viewBox={`0 0 ${W} ${H}`} className="namp-svg" role="img"
        aria-label="ניתוח winner-takes-all: לכל מקטע ב-S1 מוצמד איבר הגוף שמגיב בו הכי חזק">
        <rect x={X(HAND_LO)} y="14" width={X(HAND_HI + 1) - X(HAND_LO)} height="34" fill="none"
          stroke="#163c2b" strokeWidth="1.6" strokeDasharray="3 2" />
        <text x={(X(HAND_LO) + X(HAND_HI)) / 2} y="11" textAnchor="middle" fontSize="9" fill="#44554d">אזור היד</text>
        {seq.map(i => (
          <rect key={i} x={X(i)} y="18" width={bw - 0.6} height="26" fill={COL[win[i]]} rx="1">
            <title>מקטע {i + 1}: {win[i] === "hand" ? "יד" : win[i] === "lip" ? "שפתיים" : "רגליים"}</title>
          </rect>
        ))}
        <circle cx={X(lipCog - 1) + bw / 2} cy="31" r="4.5" fill="#fff" stroke="#163c2b" strokeWidth="2" />
        <line x1={X(lipCog - 1) + bw / 2} y1="36" x2={X(lipCog - 1) + bw / 2} y2="52" stroke={LIP_COL} strokeWidth="1.4" />
        <text x={L + 16} y="68" textAnchor="middle" fontSize="9" fill="#8a9a92">לטרלי</text>
        <text x={W - 30} y="68" textAnchor="middle" fontSize="9" fill="#8a9a92">מדיאלי</text>
      </svg>
      <p className="namp-key">
        <span><i style={{ background: HAND_COL }} />יד</span>
        <span><i style={{ background: LIP_COL }} />שפתיים</span>
        <span><i style={{ background: FOOT_COL }} />רגליים</span>
        <span><i className="namp-dot" />מרכז הכובד של השפתיים</span>
      </p>
      <Stats items={[
        ["מקטעים שהשפתיים ״זכו״ בהם בתוך אזור היד", String(lipInHand), lipInHand > 3 ? "warn" : "good"],
        ["מרכז הכובד של השפתיים", `מקטע ${lipCog.toFixed(1)}`, withHand ? "good" : "warn"]
      ]} />
      <Note tone={withHand ? "good" : "warn"}>
        <Rich text={withHand
          ? "כשכוללים את היד בניתוח, אזור היד נשאר **אדום** — יד הפנטום היא עדיין האיבר שמגיב בו הכי חזק. מרכז הכובד של השפתיים יושב במקומו הרגיל."
          : "ברגע שמוציאים את היד מהניתוח — בדיוק מה שעשו עשרות שנות מחקר, כי ״היד הרי איננה״ — השפתיים ״זוכות״ באזור היד, ומרכז הכובד שלהן **קופץ מדיאלית**. זה נראה בדיוק כמו ארגון מחדש בקנה מידה גדול, אבל שום דבר במוח לא השתנה: רק שיטת הניתוח השתנתה."} />
      </Note>
      <Note><Rich text="זו הנקודה המתודולוגית החשובה ביותר במאמר (Extended Data Fig. 9). הפעילות ש״זוכה״ באזור היד כשמוציאים את היד היא **חלשה מאוד** — היא פשוט הכי חזקה מבין מה שנשאר. winner-takes-all לא שואל ״כמה״, רק ״מי״." /></Note>
    </>
  );
}

/* ------------------------------- why a cross-sectional design cannot answer this */

const RNG = (seed) => { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; };

export function Designs() {
  const [spread, setSpread] = useState(55);
  const [design, setDesign] = useState("cross");
  const r = RNG(7);
  const pts = useMemo(() => {
    const g = RNG(7);
    return Array.from({ length: 12 }, () => ({ base: (g() - 0.5) * 2, eff: (g() - 0.5) * 0.3 }));
  }, []);
  const k = spread / 100;
  const W = 330, H = 170, L = 40, B = 128, T = 16;
  const Y = v => (B + T) / 2 - v * (B - T) * 0.33;
  const xA = L + 58, xB = W - 70;
  // cross-sectional: compare the group means of two different sets of people
  const half = Math.ceil(pts.length / 2);
  const gA = pts.slice(0, half), gB = pts.slice(half);
  const mA = gA.reduce((s, p) => s + p.base * k, 0) / gA.length;
  const mB = gB.reduce((s, p) => s + p.base * k + 0.18, 0) / gB.length;
  const crossDiff = mB - mA;
  const longDiff = pts.reduce((s, p) => s + 0.18 + p.eff, 0) / pts.length;
  return (
    <>
      <Seg label="תכנון המחקר" value={design}
        options={[{ value: "cross", label: "חתך (בין נבדקים)" }, { value: "long", label: "אורך (אותו נבדק)" }]}
        onChange={setDesign} />
      <Slider label="שונות בין אנשים" value={spread} min={0} max={100} onChange={setSpread}
        show={spread < 25 ? "נמוכה" : spread < 70 ? "בינונית" : "גבוהה"} />
      <svg viewBox={`0 0 ${W} ${H}`} className="namp-svg" role="img"
        aria-label={design === "cross" ? "השוואת חתך בין שתי קבוצות אנשים" : "השוואה אורכית בתוך אותו אדם"}>
        <line x1={L} y1={B} x2={W - 12} y2={B} stroke="#cbd6d0" />
        <line x1={L} y1={T} x2={L} y2={B} stroke="#cbd6d0" />
        <text x={L - 5} y={Y(0) + 3} textAnchor="end" fontSize="9" fill="#8a9a92">0</text>
        <line x1={L} y1={Y(0)} x2={W - 12} y2={Y(0)} stroke="#e3eae6" />
        {design === "cross" ? (
          <>
            {gA.map((p, i) => <circle key={`a${i}`} cx={xA + (i - 2.5) * 7} cy={Y(p.base * k)} r="4" fill="#8a9a92" opacity=".8" />)}
            {gB.map((p, i) => <circle key={`b${i}`} cx={xB + (i - 2.5) * 7} cy={Y(p.base * k + 0.18)} r="4" fill={HAND_COL} opacity=".8" />)}
            <line x1={xA - 26} y1={Y(mA)} x2={xA + 26} y2={Y(mA)} stroke="#44554d" strokeWidth="2.5" />
            <line x1={xB - 26} y1={Y(mB)} x2={xB + 26} y2={Y(mB)} stroke="#163c2b" strokeWidth="2.5" />
            <text x={xA} y={B + 14} textAnchor="middle" fontSize="9.5" fill="#44554d">אנשים בריאים</text>
            <text x={xB} y={B + 14} textAnchor="middle" fontSize="9.5" fill={HAND_COL}>קטועי גפה</text>
          </>
        ) : (
          <>
            {pts.map((p, i) => (
              <g key={i}>
                <line x1={xA + (i - 5.5) * 3} y1={Y(p.base * k)} x2={xB + (i - 5.5) * 3} y2={Y(p.base * k + 0.18 + p.eff)}
                  stroke="#b8c6bf" strokeWidth="1.3" />
                <circle cx={xA + (i - 5.5) * 3} cy={Y(p.base * k)} r="3.4" fill="#8a9a92" opacity=".85" />
                <circle cx={xB + (i - 5.5) * 3} cy={Y(p.base * k + 0.18 + p.eff)} r="3.4" fill={HAND_COL} opacity=".85" />
              </g>
            ))}
            <text x={xA} y={B + 14} textAnchor="middle" fontSize="9.5" fill="#44554d">אותו אדם, לפני</text>
            <text x={xB} y={B + 14} textAnchor="middle" fontSize="9.5" fill={HAND_COL}>אותו אדם, אחרי</text>
          </>
        )}
        <text x="24" y="20" textAnchor="middle" fontSize="9" fill="#8a9a92">מדד</text>
      </svg>
      <Stats items={[
        ["ההפרש שנמדד", `${(design === "cross" ? crossDiff : longDiff).toFixed(2)}`],
        ["ההפרש האמיתי", "0.18"],
        ["הטעות", `${Math.abs((design === "cross" ? crossDiff : longDiff) - 0.18).toFixed(2)}`,
          Math.abs((design === "cross" ? crossDiff : longDiff) - 0.18) > 0.1 ? "warn" : "good"]
      ]} />
      <Note tone={design === "long" ? "good" : (spread > 40 ? "warn" : undefined)}>
        <Rich text={design === "cross"
          ? "בתכנון חתך משווים **אנשים שונים**. הזיזי את השונות בין אנשים למעלה וראי איך ההפרש הנמדד מתרחק מההפרש האמיתי — השונות הטבעית בין מוחות בולעת את האפקט, או ממציאה אפקט שאינו קיים."
          : "בתכנון אורך כל אדם הוא **הביקורת של עצמו**: מודדים אותו לפני ואחרי. השונות בין אנשים מתבטלת לגמרי, ולכן ההפרש הנמדד נשאר צמוד לאמת גם כשהשונות גבוהה."} />
      </Note>
      <Note><Rich text="זו בדיוק הטענה המתודולוגית של המאמר: **שני צדי הוויכוח** — גם מי שטען לארגון מחדש וגם מי שטען ליציבות — נשענו על מחקרי חתך. לכן אי אפשר היה לדעת אם מפת היד או הפנים באמת השתמרה או השתנתה ביחס למצב שלפני הקטיעה." /></Note>
    </>
  );
}

/* --------------------------- the decoder trained before and tested after amputation */

const DEC = [
  { id: "P1", gap: "1.5 שנים", acc: 90, t: "t(9) = 10.5", r: "0.68–0.90" },
  { id: "P2", gap: "5 שנים", acc: 67, t: "t(9) = 4.85", r: "0.80–0.85" },
  { id: "P3", gap: "6 חודשים", acc: 89, t: "t(9) = 11.0", r: "0.88–0.91" }
];

export function Decoder() {
  const [i, setI] = useState(0);
  const p = DEC[i];
  const W = 330, H = 128, L = 56, B = 96, T = 14;
  const Y = v => B - (v / 100) * (B - T);
  return (
    <>
      <Seg label="נבדקת" value={i} options={DEC.map((d, k) => ({ value: k, label: d.id }))} onChange={setI} />
      <p className="namp-lead">
        <Rich text={`מאמנים מסווג (SVM) על דפוסי הפעילות של האצבעות **לפני** הקטיעה, ומבקשים ממנו לזהות איזו אצבע זזה **אחרי** הקטיעה — כשהיד כבר לא קיימת. פער הזמן אצל ${p.id}: ${p.gap}.`} />
      </p>
      <svg viewBox={`0 0 ${W} ${H}`} className="namp-svg" role="img"
        aria-label={`דיוק הסיווג של ${p.id} הוא ${p.acc} אחוזים, מול רמת ניחוש של 50 אחוזים`}>
        <line x1={L} y1={B} x2={W - 14} y2={B} stroke="#cbd6d0" />
        <line x1={L} y1={Y(50)} x2={W - 14} y2={Y(50)} stroke="#8a9a92" strokeDasharray="4 3" />
        <text x={W - 16} y={Y(50) - 4} textAnchor="end" fontSize="9" fill="#8a9a92">ניחוש — 50%</text>
        <rect x={L + 24} y={Y(p.acc)} width="76" height={B - Y(p.acc)} rx="4" fill={C.aqua} />
        <text x={L + 62} y={Y(p.acc) - 6} textAnchor="middle" fontSize="13" fontWeight="700" fill={C.aqua}>{p.acc}%</text>
        <text x={L + 62} y={B + 13} textAnchor="middle" fontSize="9.5" fill="#44554d">מאומן לפני, נבדק אחרי</text>
        <rect x={L + 134} y={Y(50)} width="76" height={B - Y(50)} rx="4" fill="#dfe7e3" />
        <text x={L + 172} y={Y(50) - 6} textAnchor="middle" fontSize="12" fill="#8a9a92">50%</text>
        <text x={L + 172} y={B + 13} textAnchor="middle" fontSize="9.5" fill="#8a9a92">רמת ניחוש</text>
        <text x={L - 5} y={Y(100) + 3} textAnchor="end" fontSize="9" fill="#8a9a92">100</text>
        <text x={L - 5} y={B + 3} textAnchor="end" fontSize="9" fill="#8a9a92">0</text>
      </svg>
      <Stats items={[
        ["דיוק הסיווג", `${p.acc}%`, "good"],
        ["מובהקות", `${p.t}, P < 0.001`],
        ["מתאם דפוסי האצבעות", `r = ${p.r}`, "good"]
      ]} />
      <Note tone="good">
        <Rich text={`אם הייתה מתרחשת ארגון מחדש, המסווג שאומן על היד **האמיתית** לא היה אמור למצוא דבר ביד **הפנטום** — הדפוסים היו אמורים להיות אחרים. בפועל הוא מגיע ל-${p.acc}% גם ${p.gap} אחרי הקטיעה. המידע על זהות האצבע הבודדת פשוט נשאר שם.`} />
      </Note>
      <Note><Rich text="שימי לב ל-P2: **67%** — נמוך מהשתיים האחרות, אבל עדיין הרבה מעל 50%. למחברים יש הסבר שאינו ארגון מחדש: ל-P2 הייתה שליטה מוטורית ירודה באצבעות כבר **לפני** הקטיעה, ופער הזמן אצלה הוא 5 שנים — הכי ארוך." /></Note>
  </>
  );
}

export const AMP_WIDGETS = {
  s1strip: S1Strip, wta: WinnerTakesAll, designs: Designs, decoder: Decoder
};
