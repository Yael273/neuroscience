import React, { useState } from "react";
import { Rich, Seg, Note, Slider, Check, Stats } from "./labKit";

/* Interactive models for genetics tutorial 9: chromosomal aberrations.
   Deletion mapping, inversion heterozygotes, recombination inside an inversion,
   reciprocal translocation segregation, and ploidy bookkeeping.
   Registered in GeneticsLab.jsx. Every number here is an exact calculation on the
   data in the tutorial slides, not a simulation. */

const GOOD = "#0b8a6a";
const BAD = "#d4552f";

/* ------------------------------------------------------------ shared pieces */

/* One chromosome drawn as a bar of lettered blocks with a centromere circle.
   segs: array of letters. cen: how many letters sit left of the centromere. */
function Chrom({ segs, cen, x = 0, y = 0, w = 230, tone = GOOD, faded }) {
  const bw = w / segs.length;
  return (
    <g transform={`translate(${x} ${y})`} opacity={faded ? 0.45 : 1}>
      <rect x="0" y="0" width={w} height="18" rx="7" fill={tone} opacity=".16" stroke={tone} />
      {segs.map((s, i) => (
        <text key={i} x={bw * (i + 0.5)} y="13" textAnchor="middle" className="glab-tick" fill="#163c2b">{s}</text>
      ))}
      {cen >= 0 && <circle cx={bw * cen} cy="9" r="6" fill="#bfe0ea" stroke="#5b8f9f" />}
    </g>
  );
}

/* ====================================================== 1. deletion mapping */

const DEL_GENES = ["a", "b", "c", "d", "e", "f"];
const DELS = [
  { name: "Del 1", out: ["a", "b", "c"] },
  { name: "Del 2", out: ["a", "c"] },
  { name: "Del 3", out: ["a", "c", "e"] },
  { name: "Del 4", out: ["c", "d", "e"] },
  { name: "Del 5", out: ["d", "e", "f"] },
];
const SOLUTION = ["b", "a", "c", "e", "d", "f"];

function contiguous(order, out) {
  const ix = out.map(g => order.indexOf(g)).sort((p, q) => p - q);
  return ix[ix.length - 1] - ix[0] === ix.length - 1;
}

export function DelMap() {
  const [order, setOrder] = useState([...DEL_GENES]);
  const [pick, setPick] = useState(null);
  const rows = DELS.map(d => ({ ...d, ok: contiguous(order, d.out) }));
  const solved = rows.every(r => r.ok);

  const tap = g => {
    if (pick === null) { setPick(g); return; }
    if (pick === g) { setPick(null); return; }
    const next = [...order];
    const i = next.indexOf(pick), j = next.indexOf(g);
    next[i] = g; next[j] = pick;
    setOrder(next); setPick(null);
  };

  return (
    <>
      <p className="gmap-lead">
        כל חסר מוחק רצף <strong>אחד ורציף</strong> של בנדים. לכן הסדר הנכון הוא זה שבו בכל שורה
        המינוסים נופלים צמודים זה לזה. החליפי בין גנים עד שכל חמש השורות יהיו רציפות.
      </p>
      <div dir="ltr">
      <div className="glab-gametes" role="group" aria-label="סדר הגנים הנוכחי">
        {order.map(g => (
          <span key={g} className={pick === g ? "is-odd" : ""} style={{ cursor: "pointer", padding: 0 }}>
            <button type="button" onClick={() => tap(g)}
              style={{ all: "unset", display: "block", padding: "8px 10px", cursor: "pointer", fontStyle: "italic", minWidth: 34, textAlign: "center" }}
              aria-pressed={pick === g} aria-label={`הגן ${g}`}>{g}</button>
          </span>
        ))}
      </div>
      <table className="gmap-table">
        <thead>
          <tr>
            <th>החסר</th>
            {order.map(g => <th key={g} style={{ textAlign: "center", fontStyle: "italic" }}>{g}</th>)}
            <th style={{ textAlign: "center" }}>רציף?</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.name}>
              <td>{r.name}</td>
              {order.map(g => {
                const gone = r.out.includes(g);
                return (
                  <td key={g} style={{
                    textAlign: "center", fontWeight: 700,
                    background: gone ? (r.ok ? "#e7f4ee" : "#fdeee7") : "transparent",
                    color: gone ? (r.ok ? "#0b5f35" : "#9a3412") : "#8a9a92",
                  }}>{gone ? "−" : "+"}</td>
                );
              })}
              <td style={{ textAlign: "center", color: r.ok ? GOOD : BAD, fontWeight: 700 }}>{r.ok ? "כן" : "לא"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      <Stats items={[
        ["שורות רציפות", `${rows.filter(r => r.ok).length} מתוך 5`, solved ? "good" : "warn"],
        ["הסדר הנוכחי", order.join("–")],
      ]} />
      <Note tone={solved ? "good" : null}>
        <Rich text={solved
          ? "זה הסידור. בכל חמשת החסרים המינוסים צמודים, ולכן **b-a-c-e-d-f** הוא סדר הגנים על הכרומוזום."
          : "עדיין יש חסר שבו המינוסים מפוזרים. חפשי שורה אדומה ושאלי: איזה גן צריך לזוז כדי שהמינוסים שלה ייגעו זה בזה?"} />
      </Note>
      <div className="glab-actions">
        <button type="button" onClick={() => { setOrder([...DEL_GENES]); setPick(null); }}>להתחיל מחדש</button>
        <button type="button" onClick={() => { setOrder([...SOLUTION]); setPick(null); }}>להראות את הפתרון</button>
      </div>
    </>
  );
}

/* ================================================ 2. inversion heterozygote */

/* Normal chromosome A B C D E. The inverted segment is B C D.
   paracentric: centromere between A and B, so it stays outside the inversion.
   pericentric:  centromere between B and C, so the inversion carries it along. */
function invProducts(kind, xo) {
  if (kind === "para") {
    if (!xo) return [
      { segs: ["A", "B", "C", "D", "E"], cen: 1, label: "כרומוזום רגיל", ok: true },
      { segs: ["A", "B", "C", "D", "E"], cen: 1, label: "כרומוזום רגיל", ok: true },
      { segs: ["A", "D", "C", "B", "E"], cen: 1, label: "כרומוזום ההיפוך", ok: true },
      { segs: ["A", "D", "C", "B", "E"], cen: 1, label: "כרומוזום ההיפוך", ok: true },
    ];
    return [
      { segs: ["A", "B", "C", "D", "E"], cen: 1, label: "תוצר רגיל", ok: true },
      { segs: ["A", "B"], cen: 1, label: "תוצר חסר — מהגשר הדי-צנטרי שנקרע", ok: false },
      { segs: ["A", "D", "C"], cen: 1, label: "תוצר חסר — מהגשר הדי-צנטרי שנקרע", ok: false },
      { segs: ["A", "D", "C", "B", "E"], cen: 1, label: "תוצר ההיפוך", ok: true },
    ];
  }
  if (!xo) return [
    { segs: ["A", "B", "C", "D", "E"], cen: 2, label: "כרומוזום רגיל", ok: true },
    { segs: ["A", "B", "C", "D", "E"], cen: 2, label: "כרומוזום רגיל", ok: true },
    { segs: ["A", "D", "C", "B", "E"], cen: 3, label: "כרומוזום ההיפוך", ok: true },
    { segs: ["A", "D", "C", "B", "E"], cen: 3, label: "כרומוזום ההיפוך", ok: true },
  ];
  return [
    { segs: ["A", "B", "C", "D", "E"], cen: 2, label: "תוצר רגיל", ok: true },
    { segs: ["A", "B", "C", "D", "A"], cen: 2, label: "הכפלה של A, חסר של E", ok: false },
    { segs: ["E", "B", "C", "D", "E"], cen: 2, label: "הכפלה של E, חסר של A", ok: false },
    { segs: ["A", "D", "C", "B", "E"], cen: 3, label: "תוצר ההיפוך", ok: true },
  ];
}

export function InvLoop() {
  const [kind, setKind] = useState("para");
  const [xo, setXo] = useState(true);
  const prod = invProducts(kind, xo);
  const okN = prod.filter(p => p.ok).length;
  return (
    <>
      <div className="glab-controls">
        <Seg label="איזה היפוך" value={kind} onChange={setKind} options={[
          { value: "para", label: "פארצנטרית" }, { value: "peri", label: "פריצנטרית" }]} />
        <Check label="שחלוף יחיד בתוך הלולאה" checked={xo} onChange={setXo} />
      </div>
      <p className="gmap-lead">
        שני ההומולוגים: <span className="gmap-geno">A B C D E</span> מול <span className="gmap-geno">A D C B E</span>.
        הקטע ההפוך הוא <span className="gmap-geno">B C D</span>, והצנטרומר יושב{" "}
        {kind === "para" ? "בין A ל-B — מחוץ להיפוך." : "בין B ל-C — בתוך ההיפוך."}
      </p>
      <figure className="glab-plot" dir="ltr">
        <svg viewBox="0 0 430 160" role="img" aria-label="ארבעת תוצרי המיוזה">
          {prod.map((p, i) => (
            <g key={i}>
              <Chrom segs={p.segs} cen={p.cen} x="8" y={10 + i * 36} w={46 * p.segs.length}
                tone={p.ok ? GOOD : BAD} faded={!p.ok} />
              <text x="300" y={24 + i * 36} className="glab-tick" fill={p.ok ? "#2a4338" : BAD}>
                {p.ok ? "תקין" : "לא מאוזן"}
              </text>
            </g>
          ))}
        </svg>
      </figure>
      <div className="glab-outcomes">
        {prod.map((p, i) => (
          <div key={i} className={`glab-outcome${p.ok ? "" : " is-bad"}`}>
            <b className="glab-ltr">{p.segs.join(" ")}</b>
            <span>{p.label}</span>
          </div>
        ))}
      </div>
      <Stats items={[
        ["גמטות תקינות", `${okN} מתוך 4`, okN === 4 ? "good" : undefined],
        ["גמטות אבודות", `${4 - okN} מתוך 4`, okN === 4 ? "good" : "warn"],
      ]} />
      <Note tone={xo ? "warn" : "good"}>
        <Rich text={!xo
          ? "בלי שחלוף בתוך הלולאה כל ארבע הכרומטידות שלמות: שתיים נושאות את הסדר הרגיל ושתיים את סדר ההיפוך. ההיפוך עצמו אינו מזיק — הוא רק **משנה סדר**, לא כמות."
          : kind === "para"
            ? "בהיפוך **פארצנטרי** שתי הכרומטידות ששחלפו נושאות שני צנטרומרים (גשר די-צנטרי) ואפס צנטרומרים (פרגמנט א-צנטרי). הגשר נקרע באקראי והפרגמנט אובד — ולכן שתי הגמטות האלה מתות."
            : "בהיפוך **פריצנטרי** לכל אחת מהכרומטידות ששחלפו יש צנטרומר אחד, ולכן אין גשר ואין פרגמנט. אבל כל אחת מהן נושאת **הכפלה בקצה אחד וחסר בקצה השני** — ולכן היא לא מאוזנת."} />
      </Note>
      {xo && kind === "peri" && (
        <Note>
          <Rich text="שימי לב: תוצר ההיפוך נכתב במצגת כ-**E B C D A** — זה בדיוק אותו כרומוזום **A D C B E**, רק נקרא מהקצה השני. אל תחשבי אותו בטעות כתוצר נוסף." />
        </Note>
      )}
    </>
  );
}

/* ============================== 3. recombination across an inverted interval */

const FRACS = [
  { value: "0", label: "ללא היפוך", f: 0 },
  { value: "q", label: "רבע", f: 0.25 },
  { value: "t", label: "שליש", f: 1 / 3 },
  { value: "h", label: "חצי", f: 0.5 },
];

export function InvRf() {
  const [d, setD] = useState(42);
  const [fr, setFr] = useState("t");
  const [zyg, setZyg] = useState("het");
  const f = FRACS.find(x => x.value === fr).f;
  const het = zyg === "het";
  const rf = het ? d * (1 - f) : d;
  const round = n => (Math.round(n * 10) / 10).toString().replace(/\.0$/, "");
  const W = 380;
  return (
    <>
      <div className="glab-controls">
        <Slider label="המרחק בין הגנים" value={d} min={10} max={50} step={1} onChange={setD} show={`${d} m.u.`} />
        <Seg label="כמה מהמרווח התהפך" value={fr} onChange={setFr} options={FRACS.map(x => ({ value: x.value, label: x.label }))} />
        <Seg label="הצמח" value={zyg} onChange={setZyg} options={[
          { value: "het", label: "הטרוזיגוט להיפוך" }, { value: "hom", label: "הומוזיגוט להיפוך" }]} />
      </div>
      <figure className="glab-plot" dir="ltr">
        <svg viewBox="0 0 420 92" role="img" aria-label="המרווח בין שני הגנים והחלק שהתהפך">
          <rect x="20" y="30" width={W} height="18" rx="7" fill={GOOD} opacity=".16" stroke={GOOD} />
          {f > 0 && <rect x={20 + W * 0.5 - (W * f) / 2} y="30" width={W * f} height="18" rx="7"
            fill={het ? BAD : "#8a7ad4"} opacity={het ? ".3" : ".25"} stroke={het ? BAD : "#8a7ad4"} />}
          <text x="20" y="24" className="glab-mark">Bz</text>
          <text x={20 + W} y="24" textAnchor="end" className="glab-mark">P</text>
          <text x={20 + W / 2} y="66" textAnchor="middle" className="glab-tick">
            {f > 0 ? `${het ? "אבודים" : "עובדים כרגיל"}: ${round(d * f)} יחידות מפה` : "כל המרווח פעיל"}
          </text>
          <text x={20 + W / 2} y="82" textAnchor="middle" className="glab-tick">{`המרווח כולו: ${d} יחידות מפה`}</text>
        </svg>
      </figure>
      <Stats items={[
        ["תדירות רקומביננטים צפויה", `${round(rf)}%`, het && f > 0 ? "warn" : "good"],
        ["החלק ההפוך", f > 0 ? `${round(d * f)} m.u.` : "אין"],
        ["החלק שנשאר פעיל", het ? `${round(d - d * f)} m.u.` : `${d} m.u.`],
      ]} />
      <Note tone={het && f > 0 ? "warn" : "good"}>
        <Rich text={!het
          ? "בצמח **הומוזיגוט** שני ההומולוגים נושאים את אותו היפוך, ולכן הם נצמדים ישר, בלי לולאה. השחלוף מתרחש כרגיל בכל אורך המרווח וכל התוצרים מאוזנים — התדירות חוזרת למרחק המלא."
          : f > 0
            ? "בצמח **הטרוזיגוט** נוצרת לולאה. כל שחלוף שנופל בתוך הלולאה מייצר גמטות לא מאוזנות, והגנים חיוניים ליצירת גמטות — ולכן הגמטות האלה מתות ואינן נספרות. בפועל רק החלק שמחוץ להיפוך תורם רקומביננטים."
            : "בלי היפוך כלל, התדירות שווה פשוט למרחק המפה."} />
      </Note>
    </>
  );
}

/* ======================================= 4. reciprocal translocation at meiosis */

const N1 = ["A", "B", "C", "D", "E", "F"];
const N2 = ["M", "N", "O", "P", "Q", "R"];
const T1 = ["A", "B", "C", "P", "Q", "R"];
const T2 = ["M", "N", "O", "D", "E", "F"];

const SEGS = {
  alt: {
    label: "אלטרנטיבית",
    pairs: [[N1, N2, "שני הכרומוזומים הרגילים"], [T1, T2, "שני כרומוזומי הטרנסלוקציה"]],
    ok: true,
    note: "בסגרגציה **אלטרנטיבית** שני הצנטרומרים שיושבים זה מול זה בצלב הולכים יחד. כל גמטה מקבלת את כל ששת הקטעים בדיוק פעם אחת — או שניהם רגילים, או שניהם מתורגמים. שתי הגמטות **מאוזנות ופוריות**.",
  },
  adj1: {
    label: "סמוכה מסוג 1",
    pairs: [[N1, T2, "רגיל 1 עם מתורגם 2"], [T1, N2, "מתורגם 1 עם רגיל 2"]],
    ok: false,
    note: "בסגרגציה **סמוכה מסוג 1** צנטרומרים לא הומולוגיים הולכים יחד. בכל גמטה קטע אחד מופיע פעמיים והקטע המקביל חסר לגמרי — **הכפלה וחסר באותה גמטה**. הגמטות לא מאוזנות.",
  },
  adj2: {
    label: "סמוכה מסוג 2",
    pairs: [[N1, T1, "שני הצנטרומרים ההומולוגיים יחד"], [N2, T2, "שני הצנטרומרים ההומולוגיים יחד"]],
    ok: false,
    note: "בסגרגציה **סמוכה מסוג 2**, הנדירה מבין השלוש, שני הצנטרומרים ההומולוגיים הולכים לאותו קוטב. גם כאן התוצאה היא הכפלה של קטע אחד וחסר של קטע אחר.",
  },
};

function missingDup(a, b) {
  const have = [...a, ...b];
  const all = [...N1, ...N2];
  const miss = all.filter(g => !have.includes(g));
  const dup = [...new Set(have.filter(g => have.indexOf(g) !== have.lastIndexOf(g)))];
  return { miss, dup };
}

export function TransQuad() {
  const [mode, setMode] = useState("alt");
  const s = SEGS[mode];
  return (
    <>
      <div className="glab-controls">
        <Seg label="איך נפרד הצלב במיוזה I" value={mode} onChange={setMode}
          options={Object.entries(SEGS).map(([k, v]) => ({ value: k, label: v.label }))} />
      </div>
      <p className="gmap-lead">
        בתירס: כרומוזום I הוא <span className="gmap-geno">A B C D E F</span>, כרומוזום II הוא{" "}
        <span className="gmap-geno">M N O P Q R</span>, ואחרי הטרנסלוקציה הרציפרוקלית נוצרו{" "}
        <span className="gmap-geno">A B C P Q R</span> ו-<span className="gmap-geno">M N O D E F</span>.
        בהטרוזיגוט ארבעתם נצמדים במיוזה לצורת צלב.
      </p>
      <figure className="glab-plot" dir="ltr">
        <svg viewBox="0 0 440 180" role="img" aria-label="שתי הגמטות שנוצרות בסגרגציה שנבחרה">
          {s.pairs.map(([a, b], i) => {
            const { miss, dup } = missingDup(a, b);
            const bad = miss.length > 0;
            return (
              <g key={i} transform={`translate(0 ${i * 88})`}>
                <text x="10" y="18" className="glab-mark">{`גמטה ${i + 1}`}</text>
                <Chrom segs={a} cen={1} x="10" y="26" w="190" tone={bad ? BAD : GOOD} faded={bad} />
                <Chrom segs={b} cen={1} x="220" y="26" w="190" tone={bad ? BAD : GOOD} faded={bad} />
                <text x="10" y="66" className="glab-tick" fill={bad ? BAD : GOOD}>
                  {bad ? `הכפלה: ${dup.join("")} · חסר: ${miss.join("")}` : "מאוזנת — כל קטע בדיוק פעם אחת"}
                </text>
              </g>
            );
          })}
        </svg>
      </figure>
      <Stats items={[
        ["סוג הסגרגציה", s.label],
        ["הגמטות", s.ok ? "מאוזנות" : "לא מאוזנות", s.ok ? "good" : "warn"],
      ]} />
      <Note tone={s.ok ? "good" : "warn"}><Rich text={s.note} /></Note>
      <Note>
        <Rich text="שלוש הדרכים מתרחשות, ובקירוב **מחצית** מהגמטות של הטרוזיגוט לטרנסלוקציה יוצאות לא מאוזנות. זו הסיבה לתופעה שנקראת **פוריות למחצה (semi-sterility)** — חצי מהזרעים אינם נקלטים." />
      </Note>
    </>
  );
}

/* ================================================= 5. ploidy and aneuploidy */

const ORGANISMS = [
  { value: "human", label: "אדם", n: 23 },
  { value: "maize", label: "תירס", n: 10 },
  { value: "wheat", label: "חיטה (הסט הבסיסי)", n: 7 },
];

const EUNAME = { 1: "הפלואיד (n)", 2: "דיפלואיד (2n)", 3: "טריפלואיד (3n)", 4: "טטרפלואיד (4n)" };
const ANNAME = { "-2": "נוליזומיה לזוג אחד (2n−2)", "-1": "מונוזומיה (2n−1)", 1: "טריזומיה (2n+1)", 2: "טטרהזומיה (2n+2)" };

export function Ploidy() {
  const [org, setOrg] = useState("human");
  const [sets, setSets] = useState(2);
  const [delta, setDelta] = useState(0);
  const [origin, setOrigin] = useState("auto");
  const n = ORGANISMS.find(o => o.value === org).n;
  const total = sets * n + delta;
  const aneu = delta !== 0;
  const poly = !aneu && sets > 2;
  const kind = aneu ? "אנאאופלואיד" : "אאופלואיד";
  const name = aneu ? (ANNAME[String(delta)] || `${sets}n${delta > 0 ? "+" : ""}${delta}`) : EUNAME[sets];
  let example = "";
  if (aneu && org === "human" && delta === -1) example = "תסמונת טרנר: XO, כלומר 45 כרומוזומים.";
  if (aneu && org === "human" && delta === 1) example = "תסמונת דאון: טריזומיה 21, כלומר 47 כרומוזומים.";
  if (poly) example = origin === "auto"
    ? "אוטופוליפלואידיה: כל הסטים הגיעו מאותו זן — למשל הכפלת מספר הכרומוזומים בטעות מיוטית."
    : "אלופוליפלואידיה: הסטים הגיעו מזנים שונים, אך קרובים — כמו חיטת הלחם, שהיא אלו-הקסה-פלואיד.";
  return (
    <>
      <div className="glab-controls">
        <Seg label="האורגניזם" value={org} onChange={setOrg} options={ORGANISMS.map(o => ({ value: o.value, label: o.label }))} />
        <Slider label="כמה סטים שלמים" value={sets} min={1} max={6} step={1} onChange={setSets} show={`${sets}n`} />
        <Slider label="שינוי בכרומוזום בודד" value={delta} min={-2} max={2} step={1} onChange={setDelta}
          show={delta === 0 ? "אין" : `${delta > 0 ? "+" : ""}${delta}`} />
        {poly && <Seg label="מאיפה הגיעו הסטים" value={origin} onChange={setOrigin} options={[
          { value: "auto", label: "מאותו זן" }, { value: "allo", label: "מזנים שונים" }]} />}
      </div>
      <div className="glab-compare">
        <div className="glab-compare-card">
          <span>מספר הכרומוזומים</span>
          <b className="glab-ltr">{total}</b>
          <p className="glab-ltr">{`${sets} × ${n}${delta === 0 ? "" : ` ${delta > 0 ? "+" : "−"} ${Math.abs(delta)}`}`}</p>
        </div>
        <div className={`glab-compare-card${aneu ? " is-warn" : ""}`}>
          <span>הסיווג</span>
          <b>{kind}</b>
          <p>{name}{poly ? ` · ${origin === "auto" ? "אוטופוליפלואידיה" : "אלופוליפלואידיה"}` : ""}</p>
        </div>
      </div>
      <Note tone={aneu ? "warn" : "good"}>
        <Rich text={aneu
          ? "**אנאאופלואידיה**: המספר אינו כפולה שלמה של הסט. השינוי נוצר כמעט תמיד מ-**nondisjunction** — אי-הפרדה של הומולוגים במיוזה I או של כרומטידות אחיות במיוזה II. חוסר האיזון בין הגנים הוא שגורם לנזק."
          : sets === 2
            ? "**דיפלואיד תקין**: שני סטים שלמים, בלי עודף או חוסר."
            : sets === 1
              ? "**הפלואיד**: סט אחד שלם. עדיין אאופלואיד — המספר הוא כפולה שלמה של הסט."
              : "**פוליפלואידיה**: יותר משני סטים שלמים. בצמחים זה נפוץ ולרוב נסבל היטב, ביונקים זה לרוב קטלני — אבל לא תמיד."} />
      </Note>
      {example && <Note>{example}</Note>}
    </>
  );
}

export const ABERRATION_WIDGETS = {
  delmap: DelMap, invloop: InvLoop, invrf: InvRf, transquad: TransQuad, ploidy: Ploidy,
};

export default ABERRATION_WIDGETS;
