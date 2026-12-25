import React, { useState } from "react";
import { Rich, Seg, Note, Check, Stats, C } from "./labKit";

/*
 * Interactive models for the bridge part of the amputation exam-prep lesson:
 * the course material the paper rests on.
 * Registered in NeuroLab.jsx; a section opts in with
 *   visual: { type: "lab", widget: "pathway" | "odcolumns", title, lead }
 */

const GRID = "#cfdcd6";
const FILL = "#f4f8f6";
const DEAD = "#b9c6c0";

/* ============================================ pathway: from the hand to S1, and where it crosses */

function Pathway() {
  const [side, setSide] = useState("right");
  const [state, setState] = useState("after");

  const cut = state === "after";
  const right = side === "right";

  /* screen-left is the right hemisphere / right side of the body, as in an anterior view */
  const hx = right ? 76 : 264;          /* the body column: the side the hand is on */
  const bx = right ? 264 : 76;          /* the brain column: the opposite hemisphere */
  const hemiName = right ? "שמאלית" : "ימנית";
  const handName = right ? "ימין" : "שמאל";

  const live = cut ? DEAD : C.blue;

  const Node = ({ x, y, r = 7, fill, label, sub }) => (
    <g>
      <circle cx={x} cy={y} r={r} fill={fill} stroke="#fff" strokeWidth="2" />
      <text x={x} y={y - 13} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={C.ink}>{label}</text>
      {sub && <text x={x} y={y + 21} textAnchor="middle" fontSize="9" fill={C.gray}>{sub}</text>}
    </g>
  );

  return (
    <div>
      <Seg
        label="איזו יד"
        options={[{ value: "right", label: "יד ימין" }, { value: "left", label: "יד שמאל" }]}
        value={side}
        onChange={setSide}
      />
      <Seg
        label="מתי"
        options={[{ value: "before", label: "לפני הקטיעה" }, { value: "after", label: "אחרי הקטיעה" }]}
        value={state}
        onChange={setState}
      />

      <svg className="nbas-svg" viewBox="0 0 340 290" role="img"
        aria-label={`המסלול מהיד ${handName} אל הקורטקס הסומטוסנסורי בהמיספרה ה${hemiName}`}>
        {/* the two hemispheres */}
        <rect x="16" y="12" width="140" height="74" rx="26" fill={bx === 76 ? "#eaf2fb" : FILL}
          stroke={bx === 76 ? C.blue : GRID} strokeWidth={bx === 76 ? 2 : 1} />
        <rect x="184" y="12" width="140" height="74" rx="26" fill={bx === 264 ? "#eaf2fb" : FILL}
          stroke={bx === 264 ? C.blue : GRID} strokeWidth={bx === 264 ? 2 : 1} />
        <text x="86" y="31" textAnchor="middle" fontSize="10" fill={C.ink}>המיספרה</text>
        <text x="86" y="44" textAnchor="middle" fontSize="10" fontWeight="700" fill={C.ink}>ימין</text>
        <text x="254" y="31" textAnchor="middle" fontSize="10" fill={C.ink}>המיספרה</text>
        <text x="254" y="44" textAnchor="middle" fontSize="10" fontWeight="700" fill={C.ink}>שמאל</text>

        {/* midline */}
        <line x1="170" y1="10" x2="170" y2="284" stroke={GRID} strokeWidth="1" strokeDasharray="3 4" />
        <text x="170" y="282" textAnchor="middle" fontSize="9" fill={C.gray}>קו האמצע</text>

        {/* segments */}
        <line x1={hx} y1={248} x2={hx} y2={208} stroke={cut ? DEAD : C.blue} strokeWidth="2.5"
          strokeDasharray={cut ? "5 4" : ""} />
        <line x1={hx} y1={208} x2={hx} y2={176} stroke={cut ? DEAD : C.blue} strokeWidth="2.5"
          strokeDasharray={cut ? "5 4" : ""} />
        <path d={`M ${hx} 176 C ${hx} 150, ${bx} 160, ${bx} 134`} fill="none"
          stroke={cut ? DEAD : C.blue} strokeWidth="2.5" strokeDasharray={cut ? "5 4" : ""} />
        <line x1={bx} y1={134} x2={bx} y2={78} stroke={cut ? DEAD : C.blue} strokeWidth="2.5"
          strokeDasharray={cut ? "5 4" : ""} />

        {/* nodes, bottom to top */}
        <Node x={hx} y={248} r={8} fill={cut ? DEAD : C.orange} label={`יד ${handName}`}
          sub={cut ? "אין יותר רצפטורים" : "רצפטורים בעור"} />
        <Node x={hx} y={198} fill={live} label="חוט השדרה" />
        <Node x={bx} y={134} fill={live} label="תלמוס" sub="הגרעין VPL" />

        {/* S1 inside the active hemisphere */}
        <text x={bx} y={62} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={C.ink}>S1</text>
        <rect x={bx - 32} y={67} width="64" height="11" rx="4"
          fill={C.aqua} stroke="#fff" strokeWidth="1.5" />
        <text x={bx} y={98} textAnchor="middle" fontSize="9" fill={C.gray}>אזור 3b, שכבה IV</text>

        {/* the crossing marker, on a plate so it does not sit on the path */}
        <rect x="146" y="139" width="48" height="15" rx="4" fill="#fff" opacity="0.92" />
        <text x="170" y="150" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={C.orange}>הצלבה</text>
      </svg>

      <p className="namp-key">
        <span><i style={{ background: C.orange }} />היד</span>
        <span><i style={{ background: C.blue }} />המסלול העולה</span>
        <span><i style={{ background: C.aqua }} />מפת הגוף ב-S1</span>
      </p>

      <Stats items={[
        ["ההמיספרה שנסרקה", `ה${hemiName}`, "good"],
        ["הממסר בתלמוס", "VPL"],
        ["הקלט ההיקפי", cut ? "נפסק" : "תקין", cut ? "warn" : "good"],
        ["מפת היד בקורטקס", cut ? "נשארה" : "קיימת", "good"],
      ]} />

      <Note tone={cut ? "good" : "warn"}>
        <Rich text={cut
          ? `זה בדיוק המבנה של הניסוי: הקלט מהיד ${handName} נפסק, ולכן נסרקה ההמיספרה ה${hemiName} — **הנגדית**. התיאוריה הישנה חזתה שהמפה שם תשתנה. התוצאה: היא לא השתנתה.`
          : `התחושה מהיד ${handName} חוצה את קו האמצע ומגיעה אל ההמיספרה ה${hemiName}. זה הארגון **הקונטרלטרלי** שלמדת — ובלעדיו אי אפשר לדעת באיזו המיספרה בכלל לחפש.`} />
      </Note>

      <Note tone="warn">
        <Rich text="**שימי לב ליוצאים מן הכלל שלמדת:** התחושה מהגוף והראייה — קונטרלטרליים. השמיעה — דו-צדדית. הטעם — איפסילטרלי." />
      </Note>
    </div>
  );
}

/* ============================================ odcolumns: where winner-takes-all actually works */

const N_COL = 8;
const BAND_X = 22;
const BAND_W = 296;

function OdColumns() {
  const [age, setAge] = useState("kitten");
  const [deprived, setDeprived] = useState(false);

  const young = age === "kitten";
  /* how far the open eye takes over, as a fraction of a column's width */
  const k = deprived ? (young ? 0.72 : 0.06) : 0;

  const openW = (BAND_W / N_COL) * (1 + k);
  const shutW = (BAND_W / N_COL) * (1 - k);
  const unit = openW + shutW;
  const scale = BAND_W / ((N_COL / 2) * unit);

  const cols = [];
  let x = BAND_X;
  for (let i = 0; i < N_COL; i++) {
    const isOpen = i % 2 === 0;                    /* even columns belong to the open eye */
    const w = (isOpen ? openW : shutW) * scale;
    cols.push({ x, w, isOpen });
    x += w;
  }

  const mm = (w) => (0.4 * w / (BAND_W / N_COL)).toFixed(2);

  return (
    <div>
      <Seg
        label="גיל"
        options={[{ value: "kitten", label: "גור — תקופה קריטית" }, { value: "adult", label: "בוגר" }]}
        value={age}
        onChange={setAge}
      />
      <Check label="לסגור עין אחת (מניעת קלט)" checked={deprived} onChange={setDeprived} />

      <svg className="nbas-svg" viewBox="0 0 340 170" role="img"
        aria-label="עמודות דומיננטיות עינית בקורטקס הראייתי הראשוני, ומה קורה להן כשסוגרים עין אחת">
        <text x="170" y="18" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={C.ink}>
          שכבה IV ב-V1, מבט מלמעלה
        </text>

        {cols.map((c, i) => (
          <rect key={i} x={c.x} y={30} width={Math.max(c.w - 2, 1)} height="70" rx="2"
            fill={c.isOpen ? "#d9ecff" : (deprived ? "#f7e0e0" : "#ffe3d6")}
            stroke={c.isOpen ? C.blue : (deprived ? C.red : C.orange)} strokeWidth="1.5" />
        ))}

        <line x1={BAND_X} y1="112" x2={BAND_X + BAND_W} y2="112" stroke={GRID} strokeWidth="1" />
        <text x="170" y="126" textAnchor="middle" fontSize="9" fill={C.gray}>
          רוחב עמודה רגיל: כ-0.4 מ״מ
        </text>

        <text x="170" y="152" textAnchor="middle" fontSize="10" fontWeight="700"
          fill={k > 0.3 ? C.red : (deprived ? C.aqua : C.gray)}>
          {!deprived ? "שתי העיניים פתוחות — עמודות שוות"
            : young ? "העין הפתוחה משתלטת על השטח"
              : "כמעט שום שינוי"}
        </text>
      </svg>

      <p className="namp-key">
        <span><i style={{ background: "#d9ecff", border: `1.5px solid ${C.blue}` }} />העין הפתוחה</span>
        <span><i style={{ background: deprived ? "#f7e0e0" : "#ffe3d6", border: `1.5px solid ${deprived ? C.red : C.orange}` }} />
          {deprived ? "העין הסגורה" : "העין השנייה"}</span>
      </p>

      <Stats items={[
        ["עמודת העין הפתוחה", mm(openW) + " מ״מ", deprived && young ? "good" : undefined],
        ["עמודת העין השנייה", mm(shutW) + " מ״מ", deprived && young ? "warn" : undefined],
        ["גודל השינוי", Math.round(k * 100) + "%", young && deprived ? "warn" : "good"],
      ]} />

      <Note tone={young ? "warn" : "good"}>
        <Rich text={young
          ? "**זה ה-winner-takes-all האמיתי.** בתקופה הקריטית, קלט שנפסק מפנה שטח, והקלט השכן באמת משתלט עליו. זה הובל וויזל, וזו הראיה הקלאסית לפלסטיות מונעת-מניעה."
          : "**במוח הבוגר התופעה כמעט נעלמת.** אותה מניעת קלט בדיוק, ואותן עמודות — כמעט בלי שינוי. זה בדיוק הפער שהמאמר על הקטיעה מצביע עליו."} />
      </Note>

      <Note>
        <Rich text="הארגון העמודתי התגלה דווקא ב**קורטקס הסומטוסנסורי**, על ידי Mountcastle ב-1957. הובל וויזל מצאו אותו בקורטקס הראייתי בשנות ה-70. אותו עיקרון, שני חושים." />
      </Note>
    </div>
  );
}

export const BRIDGE_WIDGETS = { pathway: Pathway, odcolumns: OdColumns };

export default BRIDGE_WIDGETS;
