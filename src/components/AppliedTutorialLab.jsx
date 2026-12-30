import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Slider, Check, Stats, Plot, C, rng } from "./labKit";

/*
 * Interactive models for applied-genetics tutorials 4 and 5.
 * A section opts in with  visual: { type: "lab", widget: "<name>", title, lead }.
 * Registered in AppliedLab.jsx through TUTORIAL_WIDGETS at the bottom of this file.
 */

const LTR = { direction: "ltr" };
const INK = "#163c2b";
const GRID = "#d8e3dd";
const SCROLL = { overflowX: "auto" };
const FINE = { margin: ".3rem 0 0", fontSize: ".82rem", color: "#7d8f87" };

/* ============================================================ tutorial 4 */

/* ---------------------------------------------- question 1: the marker table */

const COLS = [
  { key: "src", label: "מקור הפולימורפיזם", opts: ["אתר החיתוך", "אתר קישור הפריימר", "מספר חזרות", "מוטציה נקודתית"] },
  { key: "tech", label: "טכניקה לקביעת גנוטיפ", opts: ["Southern blot", "PCR", "Sequencing"] },
  { key: "mode", label: "מופע הסמן", opts: ["דומיננטי", "קו־דומיננטי"] },
  { key: "loci", label: "כמות אתרים", opts: ["חד־אתרי", "רב־אתרי"] }
];
const MARKERS = [
  { name: "RFLP", a: [0, 0, 1, 0], note: "מוטציה שמבטלת או יוצרת אתר חיתוך משנה את אורך המקטע. רואים את שני האללים בבלוט." },
  { name: "RAPD", a: [1, 1, 0, 1], note: "פריימר אקראי אחד נקשר בהרבה מקומות בגנום. יש פס או אין פס, ולכן דומיננטי." },
  { name: "SCAR", a: [1, 1, 0, 0], note: "RAPD שרוצף והומר לזוג פריימרים ארוכים וספציפיים. לכן אתר אחד בלבד." },
  { name: "SSR", a: [2, 1, 1, 0], note: "חזרות קצרות (מיקרוסטליט) באתר אחד. הפריימרים מעגנים אותו, ורואים את שני האללים לפי אורך." },
  { name: "DFP", a: [2, 0, 0, 1], note: "חזרות ארוכות (מיניסטליט). גשוש אחד נקשר להרבה אתרים בבת אחת, ולכן רב־אתרי ודומיננטי." },
  { name: "SNP", a: [3, 2, 1, 0], note: "החלפה של בסיס בודד. קוראים אותה ברצף, ורואים את שני האללים." },
  { name: "AFLP", a: [0, 1, 0, 1], note: "חיתוך בשני אנזימים ואחריו PCR סלקטיבי. עשרות פסים בבת אחת, כל אחד נוכח או חסר." }
];

export function MarkerTable() {
  const [row, setRow] = useState(0);
  const [ans, setAns] = useState({});
  const [reveal, setReveal] = useState(false);
  const cur = MARKERS[row];
  const got = ans[cur.name] || {};
  const pick = (key, v) => setAns({ ...ans, [cur.name]: { ...got, [key]: v } });
  const right = (m, i) => (ans[m.name] || {})[COLS[i].key] === m.a[i];
  const done = MARKERS.reduce((n, m) => n + COLS.filter((_, i) => right(m, i)).length, 0);
  const filled = MARKERS.reduce((n, m) => n + COLS.filter(c => (ans[m.name] || {})[c.key] != null).length, 0);
  const rowOk = COLS.every((_, i) => right(cur, i));
  return (
    <>
      <Seg label="איזו שורה ממלאים" value={row} onChange={setRow} options={MARKERS.map((m, i) => ({ value: i, label: m.name }))} />
      <div className="glab-controls">
        {COLS.map(c => (
          <Seg key={c.key} label={c.label} value={got[c.key] ?? null} onChange={v => pick(c.key, v)}
            options={c.opts.map((label, value) => ({ value, label }))} />
        ))}
      </div>
      <div style={SCROLL}><table className="alab-table">
        <thead><tr><th>סוג הסמן</th>{COLS.map(c => <th key={c.key}>{c.label}</th>)}</tr></thead>
        <tbody>
          {MARKERS.map((m, r) => (
            <tr key={m.name} className={!reveal && COLS.some((_, i) => (ans[m.name] || {})[COLS[i].key] != null && !right(m, i)) ? "is-bad" : ""}>
              <th scope="row"><bdi>{m.name}</bdi></th>
              {COLS.map((c, i) => {
                const v = reveal ? m.a[i] : (ans[m.name] || {})[c.key];
                return <td key={c.key} style={{ color: v == null ? "#b6c4bd" : reveal || right(m, i) ? "#0b5f35" : "#9a3412", fontWeight: v == null ? 400 : 700 }}>{v == null ? "—" : c.opts[v]}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table></div>
      <Stats items={[["תאים שמולאו", `${filled} מתוך 28`], ["תאים נכונים", `${done} מתוך 28`, done === 28 ? "good" : "warn"]]} />
      <div className="glab-actions">
        <button type="button" onClick={() => setReveal(!reveal)}>{reveal ? "חזרה לתשובות שלי" : "הראי את כל התשובות"}</button>
        <button type="button" onClick={() => { setAns({}); setReveal(false); }}>לנקות הכול</button>
      </div>
      <Note tone={rowOk ? "good" : undefined}><Rich text={rowOk ? `**${cur.name}:** ${cur.note}` : `מלאי את ארבעת השדות של **${cur.name}** ותקבלי הסבר.`} /></Note>
      <p style={FINE}>SSR ו־DFP חולקים את אותו מקור פולימורפיזם — מספר חזרות — אבל SSR הוא מיקרוסטליט באתר אחד ו־DFP מיניסטליט בהרבה אתרים.</p>
    </>
  );
}

/* ---------------------------------------------- dominant vs co-dominant scoring */

const GENOS = [{ g: "AA", n: 2 }, { g: "Aa", n: 1 }, { g: "aa", n: 0 }];
export function DomCo() {
  const [mode, setMode] = useState("co");
  const co = mode === "co";
  const lane = (n) => co ? [n >= 1, n <= 1] : [n >= 1];
  return (
    <>
      <Seg label="סוג הסמן" value={mode} onChange={setMode}
        options={[{ value: "co", label: "קו־דומיננטי (RFLP, SSR, SNP)" }, { value: "dom", label: "דומיננטי (RAPD, AFLP, DFP)" }]} />
      <figure className="ilab-fig">
        <svg viewBox="0 0 560 210" role="img" aria-label="שלושה גנוטיפים על ג׳ל, בסמן קו־דומיננטי ובסמן דומיננטי" style={LTR}>
          <rect x="78" y="18" width="440" height="150" fill="#f3f7f5" stroke={GRID} />
          {GENOS.map((x, i) => {
            const cx = 148 + i * 140;
            const on = lane(x.n);
            return (
              <g key={x.g}>
                <rect x={cx - 46} y="24" width="92" height="138" fill="#fff" stroke={GRID} />
                {on[0] && <rect x={cx - 36} y="58" width="72" height="9" rx="2" fill={C.blue} />}
                {co && on[1] && <rect x={cx - 36} y="110" width="72" height="9" rx="2" fill={C.orange} />}
                <text x={cx} y="184" textAnchor="middle" fontSize="17" fontWeight="700" fill={INK}>{x.g}</text>
              </g>
            );
          })}
          <text x="6" y="66" fontSize="12" fill="#4d6358">allele A</text>
          {co && <text x="6" y="118" fontSize="12" fill="#4d6358">allele a</text>}
        </svg>
        <figcaption>{co ? "שני אללים, שני פסים אפשריים: כל גנוטיפ נראה אחרת." : "פס אחד בלבד. AA ו־Aa נראים זהים לגמרי."}</figcaption>
      </figure>
      <Stats items={[
        ["גנוטיפים שאפשר להבחין ביניהם", co ? "שלושה" : "שניים", co ? "good" : "warn"],
        ["האם מזהים הטרוזיגוט", co ? "כן" : "לא", co ? "good" : "warn"]
      ]} />
      <Note tone={co ? "good" : "warn"}><Rich text={co
        ? "**קו־דומיננטי**: שני האללים נראים בו־זמנית. אפשר לספור תדירויות אללים ישירות, ולכן הסמן אינפורמטיבי במיוחד למיפוי ולבדיקות אבהות."
        : "**דומיננטי**: הסמן אומר רק נוכח או חסר. אי אפשר להפריד AA מ־Aa, ולכן באוכלוסיית F2 מאבדים מידע משליש מהפרטים."} /></Note>
    </>
  );
}

/* ---------------------------------------------- AFLP: the three ligation products */

const PROD = {
  em: { label: "EcoRI–MseI", ok: true, text: "**התוצר השימושי.** בצד אחד אדפטור EcoRI ובצד השני אדפטור MseI. הפריימר המסומן נקשר לצד EcoRI, ולכן התוצר מוגבר **וגם** נראה. בנוסף הוא קצר מספיק כדי להיכנס לג׳ל." },
  ee: { label: "EcoRI–EcoRI", ok: false, text: "**מוגבר, אבל לא שימושי.** EcoRI חותך נדיר, ולכן שני אתרי EcoRI רצופים רחוקים זה מזה. המקטע גדול מדי לקיבולת הג׳ל ולא ייפרד." },
  mm: { label: "MseI–MseI", ok: false, text: "**לא נראה.** רק הפריימר של EcoRI נושא את הסימון. מקטע עם שני קצות MseI אמנם מוגבר, אבל אין עליו סימון ולכן הוא לא מופיע בקריאה." }
};
export function AflpEnds() {
  const [p, setP] = useState("em");
  const [eco, setEco] = useState(20);
  const f = eco / 100;
  const frac = { ee: f * f, em: 2 * f * (1 - f), mm: (1 - f) * (1 - f) };
  const cur = PROD[p];
  const bar = (k, y, color) => (
    <g key={k}>
      <text x="96" y={y + 15} textAnchor="end" fontSize="13" fill={INK}>{PROD[k].label}</text>
      <rect x="104" y={y} width={Math.max(2, frac[k] * 360)} height="20" rx="3" fill={color} opacity={k === p ? 1 : .42} />
      <text x={112 + frac[k] * 360} y={y + 15} fontSize="13" fill="#4d6358">{Math.round(frac[k] * 100) + "%"}</text>
    </g>
  );
  return (
    <>
      <Seg label="איזה תוצר בוחנים" value={p} onChange={setP} options={Object.entries(PROD).map(([value, x]) => ({ value, label: x.label }))} />
      <figure className="ilab-fig">
        <svg viewBox="0 0 520 120" role="img" aria-label="מקטע עם אדפטור בכל קצה" style={LTR}>
          <rect x="150" y="48" width="220" height="12" fill="#cbd8d2" />
          <rect x="60" y="42" width="92" height="24" rx="4" fill={p === "mm" ? C.aqua : C.blue} />
          <rect x="368" y="42" width="92" height="24" rx="4" fill={p === "ee" ? C.blue : C.aqua} />
          <text x="106" y="59" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">{p === "mm" ? "Mse adapter" : "Eco adapter"}</text>
          <text x="414" y="59" textAnchor="middle" fontSize="12" fontWeight="700" fill="#fff">{p === "ee" ? "Eco adapter" : "Mse adapter"}</text>
          <text x="260" y="40" textAnchor="middle" fontSize="12" fill="#4d6358">genomic fragment</text>
          {p !== "mm" && <circle cx={p === "ee" ? 414 : 106} cy="30" r="7" fill={C.yellow} stroke={INK} />}
          {p !== "mm" && <text x={p === "ee" ? 430 : 122} y="34" fontSize="11" fill="#4d6358">fluorescent dye</text>}
          <text x="260" y="98" textAnchor="middle" fontSize="14" fontWeight="700" fill={cur.ok ? "#0b5f35" : "#9a3412"}>{cur.ok ? "amplified and visible" : p === "ee" ? "too long for the gel" : "amplified but unlabelled"}</text>
        </svg>
        <figcaption>העיגול הצהוב הוא הסימון שיושב על פריימר ה־EcoRI. בלעדיו לא רואים את המקטע.</figcaption>
      </figure>
      <Slider label="אחוז מאתרי החיתוך שהם EcoRI" value={eco} min={5} max={50} step={1} onChange={setEco} show={`${eco}%`} />
      <figure className="ilab-fig">
        <svg viewBox="0 0 520 100" role="img" aria-label="חלקם היחסי של שלושת סוגי התוצרים" style={LTR}>
          {bar("ee", 6, C.blue)}{bar("em", 36, C.aqua)}{bar("mm", 66, C.gray)}
        </svg>
        <figcaption>החלוקה הצפויה אם הקצוות מתערבבים באקראי: <bdi dir="ltr">p²</bdi>, <bdi dir="ltr">2p(1−p)</bdi> ו־<bdi dir="ltr">(1−p)²</bdi>.</figcaption>
      </figure>
      <Note tone={cur.ok ? "good" : "warn"}><Rich text={cur.text} /></Note>
      <Note><Rich text="‏**MseI חותך הרבה יותר מ־EcoRI** (אתר של ארבעה בסיסים מול שישה), ולכן רוב הקצוות הם MseI. זה בדיוק מה שרוצים: הרבה מקטעים קצרים, ורק חלק קטן מהם נושא סימון." /></Note>
    </>
  );
}

/* ---------------------------------------------- touchdown PCR */

export function Touchdown() {
  const [tm, setTm] = useState(60);
  const [up, setUp] = useState(10);
  const [nTd, setNTd] = useState(12);
  const [step, setStep] = useState(1);
  const total = 35;
  const temp = (c) => (c <= nTd ? Math.max(tm, tm + up - (c - 1) * step) : tm);
  const pts = Array.from({ length: total }, (_, i) => [i + 1, temp(i + 1)]);
  const reached = temp(nTd) <= tm + 0.001;
  const start = tm + up;
  return (
    <>
      <div className="glab-controls">
        <Slider label="טמפרטורת ההיצמדות הסופית (Tm)" value={tm} min={50} max={68} onChange={setTm} show={`${tm}°C`} />
        <Slider label="כמה מעלות מתחילים מעל ה־Tm" value={up} min={4} max={14} onChange={setUp} show={`+${up}°C`} />
        <Slider label="מחזורי ה־touchdown" value={nTd} min={4} max={20} onChange={setNTd} show={nTd} />
        <Slider label="ירידה בכל מחזור" value={step} min={0.5} max={2} step={0.5} onChange={setStep} show={`${step}°C`} />
      </div>
      <Plot
        series={[{ name: "טמפרטורת היצמדות", color: C.blue, pts }]}
        x={[1, total]} y={[tm - 4, start + 3]}
        xTicks={[1, 10, 20, 30, 35]} yTicks={[tm, Math.round((tm + start) / 2), Math.round(start)]}
        xLabel="cycle" yLabel="annealing °C" height={230}
        marks={[{ y: tm, label: "Tm", color: C.red }, { x: nTd, label: "סוף שלב הירידה", color: C.orange }]}
        desc="טמפרטורת ההיצמדות יורדת מדרגה בכל מחזור ואז מתייצבת"
      />
      <Stats items={[
        ["מחזור ראשון", `${start}°C`],
        ["אחרי מחזורי ה־touchdown", `${temp(nTd).toFixed(1)}°C`, reached ? "good" : "warn"],
        ["מחזורים בטמפרטורה הסופית", total - nTd]
      ]} />
      <Note tone={reached ? "good" : "warn"}><Rich text={reached
        ? "**ירדת עד ה־Tm בזמן.** המחזורים הראשונים, החמים, מרשים רק לפריימר שמותאם במדויק להיצמד, ולכן התוצר הנכון מקבל יתרון מספרי. אחר כך מורידים את הטמפרטורה כדי להגביר את היבול."
        : "**לא הגעת ל־Tm.** התגובה נשארת כל הזמן בתנאים מחמירים מדי, והיבול יהיה נמוך. הגדילי את מספר מחזורי ה־touchdown או את הירידה בכל מחזור."} /></Note>
      <Note><Rich text="זו בדיוק הסיבה ש־AFLP משתמש ב־touchdown: הבסיסים הסלקטיביים בקצה ה־3׳ חייבים להתאים במדויק, ובטמפרטורה גבוהה אי־התאמה בודדת מספיקה כדי למנוע הגברה." /></Note>
    </>
  );
}

/* ---------------------------------------------- reproducibility across labs */

const METH = {
  rapd: { label: "RAPD", p: 0.26, why: "פריימר קצר ואקראי, תנאים שמשתנים ממעבדה למעבדה, ותחרות בין תוצרים על אותם רכיבים." },
  aflp: { label: "AFLP", p: 0.08, why: "פריימרים ארוכים, חיתוך אנזימטי מוגדר ו־touchdown. הדפוס יציב הרבה יותר, אבל עדיין יש פסים חלשים ששנויים במחלוקת." },
  ssr: { label: "SSR", p: 0.03, why: "זוג פריימרים ספציפי לאתר אחד ומוכר. רוב אי־ההסכמה היא בקריאת הגודל המדויק, לא בשאלה אם יש פס." }
};
const LABS = 9, LOCI = 14;
export function Repro() {
  const [m, setM] = useState("rapd");
  const [gsp, setGsp] = useState(true);
  const p = METH[m].p * (gsp ? 1 : 1.9);
  const grid = useMemo(() => {
    const r = rng(m === "rapd" ? 11 : m === "aflp" ? 23 : 31);
    return Array.from({ length: LABS }, () => Array.from({ length: LOCI }, () => r.u()));
  }, [m]);
  let bad = 0;
  grid.forEach(row => row.forEach(v => { if (v < p) bad++; }));
  const agree = 1 - bad / (LABS * LOCI);
  return (
    <>
      <div className="glab-controls">
        <Seg label="סוג הסמן" value={m} onChange={setM} options={Object.entries(METH).map(([value, x]) => ({ value, label: x.label }))} />
        <Check label="כל המעבדות קיבלו חבילת GSP אחידה" checked={gsp} onChange={setGsp} />
      </div>
      <figure className="ilab-fig">
        <svg viewBox="0 0 520 230" role="img" aria-label="תשע מעבדות קוראות את אותה דוגמה בארבעה עשר אתרים" style={LTR}>
          {grid.map((row, i) => (
            <g key={i}>
              <text x="52" y={26 + i * 22} textAnchor="end" fontSize="12" fill="#4d6358">{"L" + (i + 1)}</text>
              {row.map((v, j) => <rect key={j} x={60 + j * 32} y={12 + i * 22} width="29" height="17" rx="2" fill={v < p ? C.orange : C.aqua} />)}
            </g>
          ))}
          <text x="60" y="222" fontSize="12" fill="#4d6358">one sample, fourteen scored bands</text>
        </svg>
        <figcaption>ירוק: המעבדה קראה את הפס כמו שאר הרשת. כתום: קריאה חורגת. <b>הדגמה בלבד — לא נתוני המאמר.</b></figcaption>
      </figure>
      <Stats items={[["קריאות חורגות", bad], ["שיעור ההסכמה", `${Math.round(agree * 100)}%`, agree > .9 ? "good" : "warn"]]} />
      <Note tone={agree > .9 ? "good" : "warn"}><Rich text={`**${METH[m].label}:** ${METH[m].why}`} /></Note>
      <Note><Rich text={gsp
        ? "עם **חבילת GSP** משותפת — אותו DNA, אותם פריימרים, אותם ריאגנטים ואותו פרוטוקול — ההבדל שנשאר נובע מהשיטה עצמה ולא מהמעבדה. זו בדיוק מטרת התכנון של המחקר."
        : "**בלי חבילה אחידה** כל מעבדה מביאה ריאגנטים ופרוטוקול משלה, ואי אפשר לדעת אם הפער נובע מהשיטה או מהמעבדה."} /></Note>
    </>
  );
}

/* ============================================================ tutorial 5 */

/* ---------------------------------------------- RIL: homozygosity per generation */

const SLIDE_TBL = [[3, 75.0], [4, 87.5], [5, 92.25], [6, 96.875], [7, 98.4375], [8, 99.21875]];
export function RilHomo() {
  const [g, setG] = useState(4);
  const homo = 1 - 0.5 ** (g - 1);
  const pts = Array.from({ length: 11 }, (_, i) => [i + 2, (1 - 0.5 ** (i + 1)) * 100]);
  const enough = homo >= 0.95;
  return (
    <>
      <Slider label="הדור" value={g} min={2} max={12} onChange={setG} show={`F${g}`} />
      <Plot
        series={[{ name: "הומוזיגוטיות באתר נתון", color: C.blue, pts }]}
        x={[2, 12]} y={[40, 100]} xTicks={[2, 4, 6, 8, 10, 12]} yTicks={[50, 75, 87.5, 100]}
        xLabel="generation" yLabel="homozygous %" height={220}
        marks={[{ x: g, label: "הדור שבחרת", color: C.orange }, { y: 95, label: "סף של תשעים וחמישה אחוז", color: C.red }]}
        desc="עקומת ההומוזיגוטיות לפי דור של הכלאה עצמית"
      />
      <Stats items={[
        ["הומוזיגוטיות צפויה", `${(homo * 100).toFixed(homo > .99 ? 3 : 1)}%`, enough ? "good" : "warn"],
        ["הטרוזיגוטיות שנשארה", `${((1 - homo) * 100).toFixed(homo > .99 ? 3 : 1)}%`],
        ["דורות שעברו מאז F1", g - 1]
      ]} />
      <div style={SCROLL}><table className="alab-table">
        <thead><tr><th>דור</th><th>הומוזיגוטיות לפי החישוב</th><th>הערך שבשקופית</th></tr></thead>
        <tbody>
          {SLIDE_TBL.map(([n, v]) => {
            const calc = (1 - 0.5 ** (n - 1)) * 100;
            const off = Math.abs(calc - v) > 0.01;
            return (
              <tr key={n} className={off ? "is-bad" : ""}>
                <th scope="row"><bdi dir="ltr">{`F${n}:${n + 1}`}</bdi></th>
                <td><bdi dir="ltr">{calc.toFixed(calc % 1 ? 5 : 1).replace(/0+$/, "").replace(/\.$/, "")}</bdi></td>
                <td><bdi dir="ltr">{v}</bdi></td>
              </tr>
            );
          })}
        </tbody>
      </table></div>
      <Note tone="warn"><Rich text="השורה המסומנת: בשקופית רשום **92.25** בדור החמישי, אבל לפי הכלל הערך הוא **93.75**. ככל הנראה שגיאת הקלדה — שאר השורות מתאימות בדיוק." /></Note>
      <Note><Rich text="הכלל פשוט: בכל דור של הכלאה עצמית **חצי** מההטרוזיגוטים שנשארו הופכים להומוזיגוטים. לכן ההומוזיגוטיות היא **1 פחות חצי בחזקת מספר הדורות מאז F1**." /></Note>
    </>
  );
}

/* ---------------------------------------------- question 4: LOD for ten pairs */

const PAIRS = [
  ["S1, S2", 30], ["S1, S3", 31], ["S1, S4", 34], ["S2, S3", 16], ["S2, S4", 25],
  ["S3, S4", 20], ["S1, T", 33], ["S2, T", 30], ["S3, T", 4], ["S4, T", 5]
];
const odds = (z) => (z > 8 ? `פי 10 בחזקת ${z.toFixed(1)}` : `פי ${Math.round(10 ** z).toLocaleString("en")}`);
const zscore = (n, k) => {
  const th = k / n;
  if (th <= 0) return n * Math.log10(2);
  return k * Math.log10(th) + (n - k) * Math.log10(1 - th) + n * Math.log10(2);
};
export function LodTable() {
  const [n, setN] = useState(100);
  const [thr, setThr] = useState(3);
  const [sel, setSel] = useState(8);
  const rows = PAIRS.map(([name, k]) => ({ name, k, th: k / n, z: zscore(n, Math.min(k, n)) }));
  const pass = rows.filter(r => r.z >= thr).length;
  const cur = rows[sel];
  const ok = cur.z >= thr;
  return (
    <>
      <div className="glab-controls">
        <Slider label="גודל המדגם (n)" value={n} min={50} max={300} step={10} onChange={setN} show={n} />
        <Slider label="סף ההחלטה" value={thr} min={2} max={5} step={0.5} onChange={setThr} show={`Z = ${thr}`} />
      </div>
      <Seg label="איזה זוג בודקים" value={sel} onChange={setSel} options={PAIRS.map(([label], value) => ({ value, label }))} />
      <div style={SCROLL}><table className="alab-table">
        <thead><tr><th>הזוג</th><th>רקומביננטים</th><th>theta</th><th>Z</th><th>תאחיזה</th></tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.name} className={!(r.z >= thr) ? "is-bad" : ""} style={i === sel ? { outline: `2px solid ${C.orange}` } : undefined}>
              <th scope="row"><bdi dir="ltr">{r.name}</bdi></th>
              <td><bdi dir="ltr">{r.k}</bdi></td>
              <td><bdi dir="ltr">{r.th.toFixed(2)}</bdi></td>
              <td><bdi dir="ltr">{r.z.toFixed(2)}</bdi></td>
              <td style={{ color: r.z >= thr ? "#0b5f35" : "#9a3412", fontWeight: 700 }}>{r.z >= thr ? "יש" : "לא הוכחה"}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <Stats items={[
        ["זוגות שעברו את הסף", `${pass} מתוך 10`],
        ["Z של הזוג שנבחר", cur.z.toFixed(2), ok ? "good" : "warn"],
        ["יחס הסבירויות לטובת תאחיזה", ok ? odds(cur.z) : "מתחת לסף"]
      ]} />
      <Note tone={ok ? "good" : "warn"}><Rich text={ok
        ? `**${cur.k} רקומביננטים מתוך ${n}.** ההשערה שיש תאחיזה סבירה ${odds(cur.z)} מההשערה שאין. זה עובר את הסף.`
        : `**${cur.k} רקומביננטים מתוך ${n}.** theta קרוב מדי לחצי. הנתונים לא שוללים תאחיזה, אבל גם לא מוכיחים אותה.`} /></Note>
      <Note><Rich text="שימי לב מה קורה כשמגדילים את **n**: אותו אחוז רקומביננטים בדיוק עובר את הסף, כי יש יותר ראיות. הסף של 3 הוא יחס של **אחד לאלף** לטובת תאחיזה." /></Note>
    </>
  );
}

/* ---------------------------------------------- question 4: building the map */

const STEPS = [
  { pair: "S1, S2", cm: 30, z: 3.57, add: "S2" },
  { pair: "S2, S3", cm: 16, z: 11.01, add: "S3" },
  { pair: "S3, T", cm: 4, z: 22.81, add: "T" },
  { pair: "T, S4", cm: 5, z: 21.48, add: "S4" }
];
export function GeneMap() {
  const [s, setS] = useState(1);
  const used = STEPS.slice(0, s);
  const loci = ["S1", ...used.map(x => x.add)];
  const pos = [0]; used.forEach(x => pos.push(pos[pos.length - 1] + x.cm));
  const total = pos[pos.length - 1];
  const K = 7.6, x0 = 44, y = 72;
  const X = cm => x0 + cm * K;
  const done = s === 4;
  return (
    <>
      <Slider label="כמה קשרים הוספנו למפה" value={s} min={1} max={4} onChange={setS} show={`${s} מתוך 4`} />
      <figure className="ilab-fig">
        <svg viewBox="0 0 520 150" role="img" aria-label="מפת תאחיזה נבנית קשר אחר קשר" style={LTR}>
          <line x1={X(0) - 18} x2={X(total) + 14} y1={y} y2={y} stroke={INK} strokeWidth="2.5" />
          {loci.map((l, i) => (
            <g key={l}>
              <line x1={X(pos[i])} x2={X(pos[i])} y1={y - 13} y2={y + 13} stroke={l === "T" ? C.red : INK} strokeWidth="3" />
              <text x={X(pos[i])} y={y - 22} textAnchor="middle" fontSize="15" fontWeight="700" fill={l === "T" ? C.red : INK}>{l}</text>
            </g>
          ))}
          {used.map((x, i) => {
            const a = X(pos[i]), b = X(pos[i + 1]), m = (a + b) / 2, yy = y + 26 + (i % 2) * 24;
            return (
              <g key={x.pair}>
                <path d={`M${a} ${y + 16} L${a} ${yy} L${b} ${yy} L${b} ${y + 16}`} fill="none" stroke={C.blue} strokeWidth="1.6" />
                <text x={m} y={yy + 15} textAnchor="middle" fontSize="13" fill={C.blue}>{x.cm + " cM"}</text>
              </g>
            );
          })}
          <text x={X(total) + 20} y={y + 5} fontSize="14" fontWeight="700" fill={C.blue}>{total + " cM"}</text>
        </svg>
        <figcaption>בונים את המפה מהקשרים החזקים ביותר ומטה. ככל ש־Z גבוה יותר, כך המרחק מהימן יותר.</figcaption>
      </figure>
      <Stats items={[
        ["הקשר שנוסף עכשיו", used[s - 1].pair],
        ["ציון ה־LOD שלו", used[s - 1].z],
        ["המרחק", `${used[s - 1].cm} cM`],
        ["אורך קבוצת התאחיזה", `${total} cM`, done ? "good" : undefined]
      ]} />
      <Note tone={done ? "good" : undefined}><Rich text={done
        ? "**המפה שלמה: 55 סנטימורגן.** התכונה T יושבת בין S3 ל־S4, במרחק של 4 ו־5 סנטימורגן. שני סמנים צמודים משני צדי הגן — בדיוק מה שצריך כדי לבחור צאצאים לפני שהם מראים פנוטיפ."
        : "הוסיפי עוד קשר. בכל שלב בוחרים את הזוג עם ה־Z הגבוה ביותר שמחבר אתר חדש למפה."} /></Note>
      <Note tone="warn"><Rich text="לא כל הזוגות שעברו את הסף נכנסים למפה. **S2, T** נתן 30 רקומביננטים ו־**S2, S4** נתן 25, ולפי המפה הסדר הפוך. במרחקים גדולים יש שחלוף כפול, ואחוז הרקומביננטים כבר לא משקף את המרחק. לכן בונים ממרחקים קצרים." /></Note>
    </>
  );
}

/* ---------------------------------------------- question 3: three breeding plans */

const PLANS = {
  a: {
    label: "א. בניית קווים כמעט איזוגנים", months: 42, show: "3 to 4 years", time: "שלוש עד ארבע שנים", ok: "warn",
    steps: ["הכלאה בין זן הבר העמיד לזן המסחרי", "שש עד שמונה הכלאות חוזרות לזן המסחרי", "בכל דור: אילוח בווירוס ובחירת הצמחים ששרדו", "בסוף מתקבל זן מסחרי שנושא את הגן"],
    text: "**שלוש עד ארבע שנים.** מחזור הגידול בעגבנייה הוא חצי שנה, ושש עד שמונה הכלאות חוזרות הן שלוש עד ארבע שנים. התוצאה מצוינת, אבל זה הזמן הארוך מכולם."
  },
  b: {
    label: "ב. חיפוש סמן אחוז לגן העמידות", months: 18, show: "1.5 years", time: "שנה וחצי", ok: "good",
    steps: ["הכלאה ליצירת משפחה מתפצלת מסוג F2", "קביעת פנוטיפ: אילוח כל צאצאי ה־F2 בווירוס", "קביעת גנוטיפ של סמני DNA בכל הצאצאים", "הזנת הנתונים לתוכנת MAPMAKER", "איתור תאחיזה בין סמן לתכונה"],
    text: "**שנה וחצי.** שנה של הכלאות ועוד חצי שנה של עבודת מעבדה. בסוף יש סמן שאפשר לבדוק בשתיל צעיר, בלי לחכות שהצמח יבשיל ובלי לאלח אותו."
  },
  c: {
    label: "ג. לבודד קודם את הגן", months: 72, show: "many years", time: "שנים רבות", ok: "warn",
    steps: ["מיפוי גס של הגן", "הליכה על הכרומוזום עד לבידוד הגן", "ריצוף ואימות תפקודי", "ורק אז: חיפוש סמן אחוז לגן"],
    text: "**ההצעה מעגלית.** אם הגן כבר מבודד וידוע, אפשר לבדוק אותו ישירות ואין בכלל צורך בסמן. בידוד גן הוא תהליך ארוך ויקר, והסמנים הם בדיוק הכלי שנועד לקצר אותו."
  },
  d: {
    label: "ד. להשתמש באוכלוסיית ה־IL הקיימת", months: 6, show: "half a year", time: "חצי שנה", ok: "good",
    steps: ["הנבטת זרעים מכל קווי האינטרוגרסיה הקיימים", "אילוח כל הקווים בווירוס", "הקו שלא נפגע הוא הקו שנושא את הגן", "מציאת סמנים בקטע הזה לשימוש עתידי"],
    text: "**חצי שנה, והתשובה המועדפת.** מין הבר העמיד הוא בדיוק המין שממנו נבנתה אוכלוסיית קווי האינטרוגרסיה בעגבנייה. האוכלוסייה כבר קיימת, כל הגנום של הבר מיוצג בה, ולכן אפשר פשוט לאלח ולראות מי שורד."
  }
};
export function TylcvPlan() {
  const [p, setP] = useState("b");
  const cur = PLANS[p];
  const max = 72;
  return (
    <>
      <Seg label="ההצעה" value={p} onChange={setP} options={Object.entries(PLANS).map(([value, x]) => ({ value, label: x.label }))} />
      <figure className="ilab-fig">
        <svg viewBox="0 0 520 150" role="img" aria-label="משך הזמן של ארבע ההצעות" style={LTR}>
          {Object.entries(PLANS).map(([k, x], i) => (
            <g key={k}>
              <text x="36" y={24 + i * 32} textAnchor="end" fontSize="14" fontWeight="700" fill={INK}>{k === "a" ? "A" : k === "b" ? "B" : k === "c" ? "C" : "D"}</text>
              <rect x="44" y={10 + i * 32} width={Math.max(4, (x.months / max) * 380)} height="19" rx="3"
                fill={x.ok === "good" ? C.aqua : C.orange} opacity={k === p ? 1 : .4} />
              <text x={52 + (x.months / max) * 380} y={25 + i * 32} fontSize="13" fill="#4d6358">{x.show}</text>
            </g>
          ))}
          <text x="44" y="146" fontSize="12" fill="#4d6358">tomato cycle: six months</text>
        </svg>
        <figcaption>אורך הפס הוא זמן העבודה המשוער, לפי מספר ההכלאות הדרושות. בהצעה ג אין מספר הכלאות ידוע מראש, ולכן הפס הוא המחשה בלבד.</figcaption>
      </figure>
      <ol style={{ margin: ".4rem 0", paddingInlineStart: "1.4rem", lineHeight: 1.75 }}>
        {cur.steps.map(s => <li key={s}><Rich text={s} /></li>)}
      </ol>
      <Stats items={[["זמן מוערך", cur.time, cur.ok], ["מחזורי גידול", p === "c" ? "לא ידוע מראש" : cur.months / 6]]} />
      <Note tone={cur.ok}><Rich text={cur.text} /></Note>
    </>
  );
}

export const TUTORIAL_WIDGETS = {
  mtable: MarkerTable, domco: DomCo, aflpends: AflpEnds, touchdown: Touchdown, repro: Repro,
  rilhomo: RilHomo, lodtable: LodTable, genemap: GeneMap, tylcvplan: TylcvPlan
};

export default TUTORIAL_WIDGETS;
