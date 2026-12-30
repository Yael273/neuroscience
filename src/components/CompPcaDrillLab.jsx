import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Stats, C, rng } from "./labKit";
import { num } from "./CompPlane";

/* Drills for the PCA tutorial: the graphical exam question, and Oja and Sanger by hand.
   The clouds are simulated from the covariance matrices written in the question itself. */

const S2 = Math.SQRT1_2;
/* Each row of the exam table: the two columns of U, and the two eigenvalues. */
const ROWS = [
  { k: "A", u1: [1, 0], u2: [0, 1], lam: [3, 1] },
  { k: "B", u1: [0, 1], u2: [1, 0], lam: [3, 1] },
  { k: "C", u1: [S2, S2], u2: [S2, -S2], lam: [3, 1] },
  { k: "D", u1: [S2, S2], u2: [-S2, S2], lam: [3, 1] },
  { k: "E", u1: [1, 0], u2: [0, 1], lam: [1, 0] },
  { k: "F", u1: [-S2, S2], u2: [S2, S2], lam: [1, 0] },
  { k: "G", u1: [S2, S2], u2: [-S2, S2], lam: [1, 0] },
  { k: "H", u1: [-S2, S2], u2: [S2, S2], lam: [1, 1] },
  { k: "I", u1: [1, 0], u2: [0, 1], lam: [1, 1] }
];
const SAMPLES = [
  { k: "א", from: "B", ok: ["B"], why: "אליפסה מאונכת: השונות הגדולה לאורך הציר השני, ולכן PC1 הוא (0, 1)." },
  { k: "ב", from: "H", ok: ["H", "I"], why: "ענן עגול: שני הערכים העצמיים שווים, ולכן כל בסיס אורתונורמלי הוא תשובה נכונה. גם H וגם I." },
  { k: "ג", from: "C", ok: ["C", "D"], why: "אליפסה באלכסון עולה, עם שונות גם בכיוון הניצב. C ו־D נותנות את אותם שני צירים, רק עם סימן הפוך ב־u₂." },
  { k: "ד", from: "F", ok: ["F"], why: "קו באלכסון יורד: כל השונות על כיוון אחד, ולכן λ₂ = 0, ו־PC1 הוא (−1, 1) חלקי שורש 2." },
  { k: "ה", from: "G", ok: ["G"], why: "קו באלכסון עולה: λ₂ = 0, ו־PC1 הוא (1, 1) חלקי שורש 2." },
  { k: "ו", from: "E", ok: ["E"], why: "קו אופקי: כל השונות על הציר הראשון, ולכן λ₂ = 0 ו־PC1 הוא (1, 0)." }
];
const vecText = v => `(${num(v[0])}, ${num(v[1])})`;

/* The two-sigma ellipse of the same covariance, so the shape is unmistakable. */
function ellipseOf(row, n = 64) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const th = (2 * Math.PI * i) / n, a = 2 * Math.sqrt(row.lam[0]) * Math.cos(th), b = 2 * Math.sqrt(row.lam[1]) * Math.sin(th);
    return [a * row.u1[0] + b * row.u2[0], a * row.u1[1] + b * row.u2[1]];
  });
}

/* Points drawn from the covariance that the row describes. */
function sampleCloud(row, seed, n = 140) {
  const r = rng(seed), [l1, l2] = row.lam;
  return Array.from({ length: n }, () => {
    const a = Math.sqrt(l1) * r.n(), b = Math.sqrt(l2) * r.n();
    return [a * row.u1[0] + b * row.u2[0], a * row.u1[1] + b * row.u2[1]];
  });
}

function MiniCloud({ pts, label, ring }) {
  const W = 150, m = 18, s = (W - 2 * m) / 10;
  const X = v => m + (v + 5) * s, Y = v => W - m - (v + 5) * s;
  return (
    <svg viewBox={`0 0 ${W} ${W}`} className="clab-mini" role="img" aria-label={`מדגם ${label}`}>
      <rect x={m} y={m} width={W - 2 * m} height={W - 2 * m} fill="#fff" stroke="#cfdcd5" />
      <line x1={m} x2={W - m} y1={Y(0)} y2={Y(0)} stroke="#e6ece9" />
      <line x1={X(0)} x2={X(0)} y1={m} y2={W - m} stroke="#e6ece9" />
      {pts.map(([a, b], i) => <circle key={i} cx={X(Math.max(-5, Math.min(5, a)))} cy={Y(Math.max(-5, Math.min(5, b)))} r="1.7" fill="#163c2b" opacity=".45" />)}
      {ring && <path d={ring.map(([a, b], i) => `${i ? "L" : "M"}${X(a).toFixed(1)},${Y(b).toFixed(1)}`).join("") + "Z"} fill="none" stroke="#d9541a" strokeWidth="1.6" />}
      <text x={W / 2} y={14} textAnchor="middle" className="glab-tick">{label}</text>
    </svg>
  );
}

export function PcaMatch() {
  const [pick, setPick] = useState({});
  const [checked, setChecked] = useState(false);
  const clouds = useMemo(() => SAMPLES.map((s, i) => sampleCloud(ROWS.find(r => r.k === s.from), 17 + i * 5)), []);
  const rings = useMemo(() => SAMPLES.map(s => ellipseOf(ROWS.find(r => r.k === s.from))), []);
  const right = SAMPLES.filter((s, i) => s.ok.includes(pick[i])).length;
  const done = SAMPLES.every((_, i) => pick[i]);
  return (
    <>
      <div className="clab-match">
        {SAMPLES.map((s, i) => {
          const state = !checked || !pick[i] ? "" : s.ok.includes(pick[i]) ? " is-good" : " is-bad";
          return (
            <div key={s.k} className={`clab-match-cell${state}`}>
              <MiniCloud pts={clouds[i]} ring={rings[i]} label={s.k} />
              <label>
                <span>מדגם {s.k}</span>
                <select value={pick[i] || ""} onChange={e => { setPick({ ...pick, [i]: e.target.value }); setChecked(false); }}>
                  <option value="">בחרי תוצאה…</option>
                  {ROWS.map(r => <option key={r.k} value={r.k}>{r.k}</option>)}
                </select>
              </label>
              {checked && pick[i] && <p className="clab-why"><Rich text={s.ok.includes(pick[i]) ? s.why : "לא מתאים. השוו את שני הערכים העצמיים לצורת הענן, ואז את הכיוון של u₁."} /></p>}
            </div>
          );
        })}
      </div>
      <div className="glab-actions">
        <button type="button" disabled={!done} onClick={() => setChecked(true)}>לבדוק</button>
        <button type="button" disabled={!Object.keys(pick).length} onClick={() => { setPick({}); setChecked(false); }}>לנקות</button>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table className="alab-table clab-table" aria-label="טבלת התוצאות האפשריות">
          <thead><tr><th>תוצאה</th><th>u₁ (העמודה הראשונה)</th><th>u₂</th><th>λ₁</th><th>λ₂</th></tr></thead>
          <tbody>
            {ROWS.map(r => <tr key={r.k}><td><b>{r.k}</b></td><td dir="ltr">{vecText(r.u1)}</td><td dir="ltr">{vecText(r.u2)}</td><td>{r.lam[0]}</td><td>{r.lam[1]}</td></tr>)}
          </tbody>
        </table>
      </div>
      {checked && <Stats items={[["התאמות נכונות", `${right} מתוך 6`, right === 6 ? "good" : "warn"]]} />}
      <Note tone={checked && right === 6 ? "good" : undefined}><Rich text={checked
        ? right === 6
          ? "יפה. שימי לב שלמדגם העגול מתאימות **שתי** תשובות, וגם למדגם האלכסוני — כי כששני הערכים העצמיים שווים, או כשרק הסימן משתנה, יש יותר מבסיס אחד נכון."
          : "שתי שאלות בכל ענן: האם יש שונות בשני הכיוונים (אם לא — λ₂ = 0), ולאן מצביע הכיוון עם השונות הגדולה (זו העמודה הראשונה של U)."
        : "לכל ענן, קודם קבעי את שני הערכים העצמיים מהצורה, ורק אז את הכיוון. ייתכן שליותר מתוצאה אחת מתאים אותו ענן."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- Oja and Sanger by hand, exam 2025 */

const EX = [[1, 1], [2, 2]];
const W1_CONV = [S2, S2];
export function OjaExam() {
  const [who, setWho] = useState(1);
  const [n, setN] = useState(0);
  const eta = .5;
  const rows = useMemo(() => {
    let w = who === 1 ? [1, 0] : [0, 1];
    const out = [];
    for (let s = 0; s < 4; s++) {
      const x = EX[s % 2];
      const y1 = x[0] * W1_CONV[0] + x[1] * W1_CONV[1];
      const y = who === 1 ? x[0] * w[0] + x[1] * w[1] : x[0] * w[0] + x[1] * w[1];
      const d = [0, 1].map(i => eta * (who === 1
        ? x[i] * y - y * y * w[i]
        : y * (x[i] - y1 * W1_CONV[i]) - y * y * w[i]));
      const next = [w[0] + d[0], w[1] + d[1]];
      out.push({ x, y, y1, w: [...w], d, next });
      w = next;
    }
    return out;
  }, [who]);
  const show = rows.slice(0, n);
  const w = n ? rows[n - 1].next : (who === 1 ? [1, 0] : [0, 1]);
  return (
    <>
      <div className="glab-controls">
        <Seg label="איזה נוירון מאמנים" value={who} onChange={v => { setWho(v); setN(0); }}
          options={[{ value: 1, label: "נוירון 1 — כלל Oja" }, { value: 2, label: "נוירון 2 — כלל Sanger" }]} />
      </div>
      <div className="glab-actions">
        <button type="button" disabled={n >= 4} onClick={() => setN(n + 1)}>הצעד הבא</button>
        <button type="button" disabled={!n} onClick={() => setN(0)}>מהתחלה</button>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table className="alab-table clab-table" aria-label="טבלת העדכונים">
          <thead><tr><th>צעד</th><th>הדוגמה</th><th>y</th><th>Δw₁</th><th>Δw₂</th><th>w אחרי</th></tr></thead>
          <tbody>
            {show.map((r, i) => (
              <tr key={i}>
                <td>{i + 1}</td>
                <td dir="ltr">({r.x[0]}, {r.x[1]})</td>
                <td dir="ltr">{num(r.y)}</td>
                <td dir="ltr">{num(r.d[0])}</td>
                <td dir="ltr">{num(r.d[1])}</td>
                <td dir="ltr">({num(r.next[0])}, {num(r.next[1])})</td>
              </tr>
            ))}
            {!show.length && <tr><td colSpan="6">עוד לא התחלנו. המשקל ההתחלתי הוא {who === 1 ? "(1, 0)" : "(0, 1)"}.</td></tr>}
          </tbody>
        </table>
      </div>
      <Stats items={[
        ["קצב הלמידה η", "0.5"],
        ["w אחרי הצעדים", `(${num(w[0])}, ${num(w[1])})`],
        ["הכיוון שאליו שואפים", who === 1 ? "(0.71, 0.71)" : "ניצב ל־PC1"]
      ]} />
      <Note><Rich text={who === 1
        ? n < 2
          ? "שני הצעדים הראשונים הם בדיוק סעיף א׳ בשאלה: מעבר אחד על שתי הדוגמאות."
          : "אחרי מעבר אחד מתקבל $(-0.5,\\,1.25)$. בטווח הארוך הכלל מתכנס לכיוון $(1,1)$ מנורמל — שתי הדוגמאות יושבות על הישר הזה."
        : "כאן $\\vec w^{\\,1}$ כבר התכנס, ולכן מחסירים מהקלט את השחזור שלו. מה שנשאר הוא השארית, והנוירון השני לומד את כיוונה — וכאן השונות של השארית היא אפס, ולכן המשקל נשחק לכיוון אפס."} /></Note>
    </>
  );
}

export const PCA_DRILL_WIDGETS = { pcamatch: PcaMatch, ojaexam: OjaExam };
export default PCA_DRILL_WIDGETS;
