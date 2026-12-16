import React, { useState } from "react";
import { Rich, Seg, Note, Slider, Stats, C } from "./labKit";

/* Interactive models for genetics lecture 7 and tutorial 7: linkage and recombination.
   Registered in GeneticsLab.jsx. Every number here is an exact calculation, not a simulation. */

const P_COLOR = "#0b8a6a", R_COLOR = C.blue;

/* ------------------------------------------------------- a testcross of a double heterozygote */

/* Chromosome pair drawn as two bars with the two alleles on them. */
function Pair({ top, bottom, x, y, w = 118, tone = "p" }) {
  const col = tone === "r" ? R_COLOR : tone === "p" ? P_COLOR : "#6b7a73";
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="0" y="0" width={w} height="15" rx="4" fill={tone === "n" ? "#e3eae6" : col} opacity={tone === "n" ? 1 : .18} stroke={tone === "n" ? "#cbd6d0" : col} />
      <text x={w * .24} y="11.5" textAnchor="middle" className="glab-tick" fontStyle="italic">{top[0]}</text>
      <text x={w * .76} y="11.5" textAnchor="middle" className="glab-tick" fontStyle="italic">{top[1]}</text>
      <rect x="0" y="19" width={w} height="15" rx="4" fill="#e3eae6" stroke="#cbd6d0" />
      <text x={w * .24} y="30.5" textAnchor="middle" className="glab-tick" fontStyle="italic">{bottom[0]}</text>
      <text x={w * .76} y="30.5" textAnchor="middle" className="glab-tick" fontStyle="italic">{bottom[1]}</text>
    </g>
  );
}

export function Testcross({ start = "cis", startRf = 20 }) {
  const [rf, setRf] = useState(startRf);
  const [arr, setArr] = useState(start);
  const r = rf / 100;
  const cis = arr === "cis";
  const f1 = cis ? ["A", "B"] : ["A", "b"];
  const f1b = cis ? ["a", "b"] : ["a", "B"];
  /* The four gamete classes, in the fixed order AB, Ab, aB, ab. */
  const classes = [
    { g: ["A", "B"], par: cis }, { g: ["A", "b"], par: !cis },
    { g: ["a", "B"], par: !cis }, { g: ["a", "b"], par: cis }
  ].map(c => ({ ...c, p: c.par ? (1 - r) / 2 : r / 2 }));
  const indep = Math.abs(rf - 50) < .5, complete = rf === 0;
  return (
    <>
      <div className="glab-controls">
        <Seg label="הסידור בהטרוזיגוט הכפול" value={arr} onChange={setArr}
          options={[{ value: "cis", label: "ציס (coupling)" }, { value: "trans", label: "טרנס (repulsion)" }]} />
        <Slider label="אחוז הרקומביננטים" value={rf} min={0} max={50} step={1} onChange={setRf} show={`${rf}%`} />
      </div>
      <figure className="glab-plot" dir="ltr">
        <svg viewBox="0 0 640 230" role="img" aria-label="הכלאת מבחן של הטרוזיגוט כפול וארבע מחלקות הצאצאים">
          <text x="60" y="16" textAnchor="middle" className="glab-mark">F1</text>
          <Pair top={f1} bottom={f1b} x="12" y="24" tone="p" />
          <text x="155" y="48" textAnchor="middle" className="glab-axis">×</text>
          <text x="238" y="16" textAnchor="middle" className="glab-mark">tester</text>
          <Pair top={["a", "b"]} bottom={["a", "b"]} x="180" y="24" tone="n" />
          <line x1="320" y1="42" x2="356" y2="42" stroke="#8a9a92" markerEnd="" />
          <polygon points="356,42 348,38 348,46" fill="#8a9a92" />
          {classes.map((c, i) => (
            <g key={i} transform={`translate(${12 + i * 157} 104)`}>
              <Pair top={c.g} bottom={["a", "b"]} x="0" y="0" w="128" tone={c.par ? "p" : "r"} />
              <text x="64" y="54" textAnchor="middle" className="glab-mark" fill={c.par ? P_COLOR : R_COLOR}>
                {(100 * c.p).toFixed(1)}%
              </text>
              <text x="64" y="72" textAnchor="middle" className="glab-tick" fill={c.par ? P_COLOR : R_COLOR}>
                {c.par ? "P" : "R"}
              </text>
            </g>
          ))}
          <text x="320" y="206" textAnchor="middle" className="glab-tick">ירוק = טיפוס הורי · כחול = טיפוס רקומביננטי</text>
        </svg>
      </figure>
      <Stats items={[
        ["הוריים יחד", `${(100 * (1 - r)).toFixed(0)}%`, complete ? "good" : null],
        ["רקומביננטים יחד", `${rf}%`],
        ["המרחק על המפה", `${rf} cM`, indep ? "warn" : null]
      ]} />
      <Note tone={complete ? "good" : indep ? "warn" : null}>
        <Rich text={complete
          ? "‏**תאחיזה מלאה**: רק שני טיפוסים, כל אחד בחצי. בדיוק כמו שהתרגול מראה בצד ימין."
          : indep
            ? "ב־50% כל ארבע המחלקות שוות, ואי אפשר להבדיל בין תאחיזה רחוקה לבין **הפרדה בלתי תלויה**. לכן המרחק המרבי שאפשר למדוד בהכלאה אחת הוא 50 cM."
            : "‏**תאחיזה חלקית**: שני טיפוסים הוריים גדולים משני הרקומביננטיים. זה הסימן לתאחיזה."} />
      </Note>
      <Note><Rich text="החליפי בין ציס לטרנס: **המספרים זהים**, ורק הזהות של המחלקות מתחלפת. זה בדיוק למה חייבים לדעת מה היה סידור האללים בהורה." /></Note>
    </>
  );
}

/* ------------------------------------------------------- recombination frequency from counts */

const SETS = {
  maize: {
    label: "תירס (שאלה 4)",
    rows: [["צהוב מכווץ", 21379, true], ["לבן לא מכווץ", 21096, true], ["צהוב לא מכווץ", 638, false], ["לבן מכווץ", 672, false]],
    note: "הכלאה חוזרת של F1 צהוב מכווץ עם ההורה הלבן שאינו מכווץ."
  },
  fly: {
    label: "דרוזופילה (שאלה 3)",
    rows: [["זיפים קצרים, כנפיים מסולסלות", 40, true], ["זיפים תקינים, כנפיים תקינות", 40, true], ["זיפים קצרים, כנפיים תקינות", 10, false], ["זיפים תקינים, כנפיים מסולסלות", 10, false]],
    note: "הכלאת מבחן של נקבה בסידור טרנס. המספרים הם אחוזים."
  },
  morgan: {
    label: "הניסוי של מורגן",
    rows: [["wild type", 586, true], ["white miniature", 157, true], ["white", 226, false], ["miniature", 221, false]],
    note: "זכרי F2, סך הכול 1190. בשקופית מופיעים הסכומים: 743 הוריים ו־447 רקומביננטים."
  }
};

export function Rf() {
  const [k, setK] = useState("maize");
  const s = SETS[k];
  const tot = s.rows.reduce((a, r) => a + r[1], 0);
  const rec = s.rows.filter(r => !r[2]).reduce((a, r) => a + r[1], 0);
  const rf = (100 * rec) / tot;
  const linked = rf < 45;
  return (
    <>
      <div className="glab-controls">
        <Seg label="הנתונים" value={k} onChange={setK}
          options={Object.entries(SETS).map(([v, x]) => ({ value: v, label: x.label }))} />
      </div>
      <figure className="glab-plot" dir="rtl">
        <div style={{ padding: "4px 2px 10px" }}>
          {s.rows.map(([name, n, par]) => (
            <div key={name} style={{ display: "flex", alignItems: "baseline", gap: 10, padding: "3px 0", borderBottom: "1px solid #eef2f0" }}>
              <b style={{ color: par ? P_COLOR : R_COLOR, width: 20 }}>{par ? "P" : "R"}</b>
              <span style={{ flex: 1 }}>{name}</span>
              <span style={{ fontVariantNumeric: "tabular-nums" }}>{n.toLocaleString("en")}</span>
            </div>
          ))}
        </div>
        <svg viewBox="0 0 620 34" role="img" aria-label="החלק היחסי של הרקומביננטים">
          <rect x="4" y="6" width="612" height="22" rx="6" fill={P_COLOR} opacity=".22" />
          <rect x="4" y="6" width={Math.max(2, (612 * rec) / tot)} height="22" rx="6" fill={R_COLOR} />
        </svg>
      </figure>
      <Stats items={[
        ["רקומביננטים", rec.toLocaleString("en")],
        ["סך הצאצאים", tot.toLocaleString("en")],
        ["אחוז רקומביננטים", `${rf.toFixed(2)}%`, linked ? "good" : "warn"],
        ["המרחק", `${rf.toFixed(2)} cM`]
      ]} />
      <Note tone={linked ? "good" : "warn"}>
        <Rich text={`${s.note} אחוז הרקומביננטים הוא **מספר הרקומביננטים חלקי סך כל הצאצאים**, כפול 100. ${linked ? "התוצאה רחוקה מ־50%, ולכן יש תאחיזה." : "התוצאה קרובה ל־50%, ולכן אי אפשר להוכיח תאחיזה."}`} />
      </Note>
      <Note><Rich text="שימי לב לשם: בקורס מחשבים **אחוז רקומביננטים**, ולא אחוז רקומבינציה. גם כשכל התאים עוברים שחלוף, רק מחצית מהגמטות יוצאות רקומביננטיות." /></Note>
    </>
  );
}

/* ------------------------------------------------------- crossover in meiosis */

export function Chiasma() {
  const [on, setOn] = useState("yes");
  const cross = on === "yes";
  /* Four chromatids: two from each homologue. With a crossover, the two inner ones swap their tips. */
  const tips = cross ? ["AB", "Ab", "aB", "ab"] : ["AB", "AB", "ab", "ab"];
  const col = i => (i < 2 ? "#0b8a6a" : "#d4552f");
  return (
    <>
      <div className="glab-controls">
        <Seg label="האם התרחש שחלוף בין הגנים" value={on} onChange={setOn}
          options={[{ value: "no", label: "ללא שחלוף" }, { value: "yes", label: "עם שחלוף" }]} />
      </div>
      <figure className="glab-plot" dir="ltr">
        <svg viewBox="0 0 620 250" role="img" aria-label="ביוולנט עם שחלוף ובלעדיו, וארבע הגמטות שנוצרות">
          <text x="110" y="18" textAnchor="middle" className="glab-mark">ביוולנט במיוזה I</text>
          {[0, 1, 2, 3].map(i => {
            const y = 36 + i * 26, mid = i === 1 || i === 2;
            const swap = cross && mid;
            return (
              <g key={i}>
                <rect x="14" y={y} width="96" height="14" rx="5" fill={col(i)} opacity=".9" />
                <rect x="110" y={y} width="96" height="14" rx="5" fill={swap ? col(3 - i) : col(i)} opacity=".9" />
                <text x="58" y={y + 11} textAnchor="middle" fill="#fff" className="glab-tick" fontStyle="italic">{i < 2 ? "A" : "a"}</text>
                <text x="158" y={y + 11} textAnchor="middle" fill="#fff" className="glab-tick" fontStyle="italic">{tips[i][1]}</text>
              </g>
            );
          })}
          {cross && <path d="M110,76 L110,102" stroke="#163c2b" strokeWidth="2" strokeDasharray="3 3" />}
          {cross && <text x="110" y="156" textAnchor="middle" className="glab-mark">כיאזמה</text>}
          <text x="420" y="18" textAnchor="middle" className="glab-mark">ארבע הגמטות</text>
          {tips.map((g, i) => {
            const par = g === "AB" || g === "ab";
            return (
              <g key={i} transform={`translate(330 ${32 + i * 30})`}>
                <rect x="0" y="0" width="180" height="22" rx="7" fill={par ? P_COLOR : R_COLOR} opacity=".15" stroke={par ? P_COLOR : R_COLOR} />
                <text x="36" y="16" className="glab-tick" fontStyle="italic">{g[0]} {g[1]}</text>
                <text x="168" y="16" textAnchor="end" className="glab-tick" fill={par ? P_COLOR : R_COLOR}>{par ? "הורית" : "רקומביננטית"}</text>
              </g>
            );
          })}
          <text x="420" y="172" textAnchor="middle" className="glab-tick">
            {cross ? "שתי גמטות הוריות ושתיים רקומביננטיות" : "כל ארבע הגמטות הוריות"}
          </text>
        </svg>
      </figure>
      <Note tone={cross ? null : "good"}>
        <Rich text={cross
          ? "השחלוף מערב **שתיים מארבע** הכרומטידות, ולכן גם כשהוא קורה, מחצית הגמטות עדיין הוריות. זאת הסיבה שאחוז הרקומביננטים לעולם אינו עובר 50%."
          : "בלי שחלוף בין שני הגנים, כל ארבע הגמטות נושאות את צירופי האללים של ההורים."} />
      </Note>
    </>
  );
}
