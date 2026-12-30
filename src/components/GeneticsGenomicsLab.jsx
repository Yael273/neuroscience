import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Slider, Check, Stats, C } from "./labKit";
import "../styles/imaging-lab.css";

/* Interactive models for genetics lecture 10: genomics.
   Cost per genome, whole genome versus exome, what the other 99% holds,
   the T2T gaps, the epigenetic layer, linkage narrowing, and the four roles
   of a paper's abstract. Registered in GeneticsLab.jsx.
   Every number is taken from the lecture slides; where a value is read off a
   figure rather than written out, the widget says so. */

const LTR = { direction: "ltr" };
const INK = "#163c2b";
const GRID = "#d8e3dd";
const FINE = { margin: ".3rem 0 0", fontSize: ".82rem", color: "#7d8f87" };

/* =============================================================== cost lab */

/* Read off the NIH "Cost per Human Genome" curve on slide 8. Orders of
   magnitude, not exact invoices - the widget says as much on screen. */
const COST = [
  [2001, 95000000], [2002, 70000000], [2003, 42000000], [2004, 25000000],
  [2005, 16000000], [2006, 12000000], [2007, 9400000], [2008, 1400000],
  [2009, 230000], [2010, 48000], [2011, 10500], [2012, 7700],
  [2013, 5800], [2014, 4000], [2015, 1400], [2016, 1100],
  [2017, 1100], [2018, 1100], [2019, 940], [2020, 690],
];

const money = (v) =>
  v >= 1000000 ? `$${Math.round(v / 1000000)}M` :
  v >= 1000 ? `$${Math.round(v / 1000)}K` : `$${Math.round(v)}`;

function CostLab() {
  const [year, setYear] = useState(2007);
  const [moore, setMoore] = useState(true);

  const W = 560, H = 290, L = 64, R = 16, T = 20, B = 40;
  const x = (yr) => L + ((yr - 2001) / 19) * (W - L - R);
  const lg = (v) => Math.log10(v);
  const y = (v) => T + ((lg(95000000) - lg(v)) / (lg(95000000) - lg(100))) * (H - T - B);

  const path = COST.map(([yr, v], i) => `${i ? "L" : "M"}${x(yr).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  // Moore's law from the 2007 point: halving every 2 years.
  const mooreAt = (yr) => 9400000 / Math.pow(2, (yr - 2007) / 2);
  const mpath = COST.filter(([yr]) => yr >= 2007)
    .map(([yr], i) => `${i ? "L" : "M"}${x(yr).toFixed(1)},${y(mooreAt(yr)).toFixed(1)}`).join(" ");

  const now = COST.find(([yr]) => yr === year)[1];
  const many = Math.round(95000000 / now);
  const behind = mooreAt(year) / now;

  return (
    <>
      <div className="glab-controls">
        <Slider label="שנה" value={year} min={2001} max={2020} step={1}
          onChange={setYear} show={String(year)} />
        <Check label="הראי גם את קצב חוק מור" checked={moore} onChange={setMoore} />
      </div>

      <div className="glab-plot">
        <svg viewBox={`0 0 ${W} ${H}`} style={LTR} role="img"
          aria-label="עלות ריצוף גנום אנושי לאורך השנים, בסולם לוגריתמי">
          {[100, 1000, 10000, 100000, 1000000, 10000000, 100000000].map((v) => (
            <g key={v}>
              <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke={GRID} strokeWidth="1" />
              <text x={L - 8} y={y(v) + 4} fontSize="11" fill="#6f8279" textAnchor="end">{money(v)}</text>
            </g>
          ))}
          {[2001, 2005, 2010, 2015, 2020].map((yr) => (
            <text key={yr} x={x(yr)} y={H - 16} fontSize="11" fill="#6f8279" textAnchor="middle">{yr}</text>
          ))}
          {moore && <path d={mpath} fill="none" stroke={C.gray} strokeWidth="2" strokeDasharray="5 4" />}
          {moore && <text x={x(2018)} y={y(mooreAt(2018)) - 10} fontSize="12" fill={C.gray} textAnchor="middle">Moore</text>}
          <path d={path} fill="none" stroke={C.aqua} strokeWidth="2.5" />
          <text x={x(2004)} y={y(25000000) - 12} fontSize="12" fill={C.aqua}>Cost per genome</text>
          <line x1={x(year)} x2={x(year)} y1={T} y2={H - B} stroke={C.orange} strokeWidth="1.5" strokeDasharray="3 3" />
          <circle cx={x(year)} cy={y(now)} r="5.5" fill={C.orange} stroke="#fff" strokeWidth="2" />
          <text x={x(year) < W / 2 ? x(year) + 10 : x(year) - 10} y={y(now) - 12} fontSize="13"
            fill={C.orange} fontWeight="600" textAnchor={x(year) < W / 2 ? "start" : "end"}>{money(now)}</text>
        </svg>
      </div>

      <Stats items={[
        ["העלות בשנה שבחרת", money(now)],
        ["ריצופים במחיר הריצוף הראשון", String(many)],
        ["לעומת קצב חוק מור", Math.abs(behind - 1) < 0.08 ? "נקודת הייחוס" : behind > 1 ? `פי ${behind.toFixed(0)} זול יותר` : "עדיין לא עקפה"],
      ]} />

      {year >= 2008 && year <= 2010
        ? <Note tone="good"><Rich text="כאן נמצאת הצניחה. **ריצוף מהדור הבא** החליף את שיטת סנגר, והמחיר ירד בשלוש ספרות בתוך שלוש שנים — הרבה מעבר לקצב שחוק מור היה מנבא." /></Note>
        : <Note><Rich text="חוק מור הוא קו הייחוס: כך משתפרת טכנולוגיית מחשבים. הנקודה של השקופית היא שהריצוף **עקף** אותו, ולכן גנומיקה הפכה לכלי יומיומי." /></Note>}
      <p style={FINE}>הערכים נקראו מהעקומה שבשקופית ומעוגלים לסדר גודל.</p>
    </>
  );
}

/* ============================================================== exome lab */

/* A single gene: promoter, five exons, four introns, and the space between genes. */
const TRACK = [
  { id: "inter", kind: "inter", w: 70, he: "בין־גני" },
  { id: "prom", kind: "prom", w: 42, he: "פרומוטור" },
  { id: "e1", kind: "exon", w: 34, he: "אקסון" },
  { id: "i1", kind: "intron", w: 62, he: "אינטרון" },
  { id: "e2", kind: "exon", w: 30, he: "אקסון" },
  { id: "i2", kind: "intron", w: 70, he: "אינטרון" },
  { id: "e3", kind: "exon", w: 26, he: "אקסון" },
  { id: "i3", kind: "intron", w: 58, he: "אינטרון" },
  { id: "e4", kind: "exon", w: 32, he: "אקסון" },
  { id: "i4", kind: "intron", w: 66, he: "אינטרון" },
  { id: "e5", kind: "exon", w: 36, he: "אקסון" },
  { id: "inter2", kind: "inter", w: 74, he: "בין־גני" },
];

function ExomeLab() {
  const [method, setMethod] = useState("wes");
  const [pos, setPos] = useState(5);

  const total = TRACK.reduce((s, b) => s + b.w, 0);
  const W = 600, L = 20, SCALE = (W - 2 * L) / total;
  let acc = L;
  const laid = TRACK.map((b) => { const o = { ...b, x: acc, px: b.w * SCALE }; acc += o.px; return o; });

  const hit = laid[pos];
  const captured = method === "wgs" || hit.kind === "exon";
  const covered = method === "wgs" ? laid : laid.filter((b) => b.kind === "exon");

  const COLORS = { exon: C.aqua, intron: "#cfe0d8", prom: C.yellow, inter: "#eef3f0" };

  return (
    <>
      <div className="glab-controls">
        <Seg label="שיטת הריצוף"
          options={[{ value: "wgs", label: "גנום שלם" }, { value: "wes", label: "אקסום" }]}
          value={method} onChange={setMethod} />
        <Slider label="מיקום המוטציה" value={pos} min={0} max={TRACK.length - 1} step={1}
          onChange={setPos} show={hit.he} />
      </div>

      <div className="glab-plot">
        <svg viewBox={`0 0 ${W} 170`} style={LTR} role="img"
          aria-label="מקטע גנום עם פרומוטור, אקסונים ואינטרונים, ומה כל שיטת ריצוף קוראת">
          <text x={L} y="18" fontSize="12" fill="#6f8279">one gene on the chromosome</text>
          {laid.map((b) => (
            <rect key={b.id} x={b.x + 1} y="28" width={Math.max(2, b.px - 2)} height="30"
              rx={b.kind === "exon" ? 4 : 2} fill={COLORS[b.kind]} />
          ))}
          <text x={laid[2].x} y="76" fontSize="11" fill={C.aqua}>exons</text>
          <text x={laid[1].x - 10} y="76" fontSize="11" fill="#b07d00">promoter</text>

          <text x={L} y="106" fontSize="12" fill="#6f8279">
            {method === "wgs" ? "whole genome sequencing reads" : "exome capture reads"}
          </text>
          {covered.map((b) => (
            <rect key={b.id} x={b.x + 1} y="114" width={Math.max(2, b.px - 2)} height="14"
              rx="3" fill={C.blue} opacity="0.85" />
          ))}

          <g>
            <line x1={hit.x + hit.px / 2} x2={hit.x + hit.px / 2} y1="24" y2="136"
              stroke={captured ? C.aqua : C.red} strokeWidth="2" strokeDasharray="4 3" />
            <polygon points={`${hit.x + hit.px / 2 - 6},18 ${hit.x + hit.px / 2 + 6},18 ${hit.x + hit.px / 2},26`}
              fill={captured ? C.aqua : C.red} />
            <text x={hit.x + hit.px / 2} y="156" fontSize="12" textAnchor="middle"
              fill={captured ? C.aqua : C.red} fontWeight="600">
              {captured ? "variant seen" : "variant missed"}
            </text>
          </g>
        </svg>
      </div>

      <Stats items={[
        ["מה מרוצף", method === "wgs" ? "כל הגנום" : "כ־1% מהגנום"],
        ["כמות רצף", method === "wgs" ? "פי עשרים" : "יחידה אחת"],
        ["המוטציה שבחרת", captured ? "נמצאת" : "לא נראית", captured ? "good" : "warn"],
      ]} />

      {captured
        ? <Note tone="good"><Rich text="המוטציה יושבת בתוך **אקסון**, ולכן שתי השיטות רואות אותה. זה בדיוק ההימור של ריצוף אקסום: רוב המוטציות בעלות חדירות גבוהה במחלות מנדליות משנות חלבון." /></Note>
        : <Note tone="warn"><Rich text="ריצוף אקסום **לא קורא** את המקטע הזה. מוטציה בפרומוטור, באינטרון או באזור בין־גני תיעלם — וזו הסיבה שהשיעור ממשיך לשאול אם רק רצפים מקודדים מכילים מידע." /></Note>}
    </>
  );
}

/* =========================================================== dark genome */

const LAYERS = [
  { id: "genes", he: "גנים מקודדי חלבון", en: "protein-coding genes", col: C.aqua, cells: 1,
    note: "כאן מתרכז ריצוף האקסום. השקופית מציינת שזה כ־1% בלבד מגנום האדם." },
  { id: "reg", he: "אזורי בקרה", en: "regulatory elements", col: C.blue, cells: 0,
    note: "פרומוטורים, אנהנסרים, מדכאים ומבודדים. אינם מקודדים חלבון אבל קובעים מתי ובאיזו רקמה גן נדלק." },
  { id: "rna", he: "RNA שאינו מקודד", en: "non-coding RNA", col: C.orange, cells: 0,
    note: "rRNA, tRNA, miRNA ו־lincRNA. מתועתקים ועובדים כ־RNA, בלי לעבור תרגום לחלבון." },
];

function DarkGenome() {
  const [open, setOpen] = useState("genes");
  const layer = LAYERS.find((l) => l.id === open);
  const S = 30, COLS = 10;

  return (
    <>
      <div className="glab-controls">
        <Seg label="מה מסומן" options={LAYERS.map((l) => ({ value: l.id, label: l.he }))}
          value={open} onChange={setOpen} />
      </div>

      <div className="gmap-two">
        <div className="gmap-col">
          <svg viewBox={`0 0 ${COLS * S + 2} ${COLS * S + 2}`} style={LTR} role="img"
            aria-label="מאה ריבועים, ריבוע אחד הוא אחוז אחד מהגנום">
            {Array.from({ length: 100 }, (_, i) => {
              const on = i < layer.cells;
              return <rect key={i} x={(i % COLS) * S + 1} y={Math.floor(i / COLS) * S + 1}
                width={S - 2} height={S - 2} rx="3"
                fill={on ? layer.col : "#f0f4f2"} stroke={on ? layer.col : "#dce6e1"} strokeWidth="1" />;
            })}
          </svg>
          <p style={FINE}>ריבוע אחד = אחוז אחד מגנום האדם.</p>
        </div>
        <div className="gmap-col">
          <h5 style={{ color: layer.col, margin: "0 0 .3rem" }}>{layer.he}</h5>
          <p style={{ fontSize: ".9rem", color: "#6f8279", margin: "0 0 .5rem" }} dir="ltr">{layer.en}</p>
          <p>{layer.note}</p>
        </div>
      </div>

      {open === "genes"
        ? <Note><Rich text="זהו כל מה שריצוף הגנומים השלמים מצא כמקודד לגנים: **ריבוע אחד מתוך מאה**. השאלה של השיעור היא מה יושב בתשעים ותשעה הנותרים." /></Note>
        : <Note tone="good"><Rich text="השקופית לא נותנת אחוז לשכבה הזו, ולכן אין כאן ריבועים מסומנים — רק ההכרה שהיא קיימת בתוך אותם תשעים ותשעה אחוזים ש**אינם** חומר אפל ריק." /></Note>}
    </>
  );
}

/* ================================================================ T2T lab */

const CHR = { meta: { he: "כרומוזום מטא־צנטרי", cen: 0.46 }, acro: { he: "כרומוזום אקרוצנטרי", cen: 0.17 } };

function T2tLab() {
  const [era, setEra] = useState("2001");
  const [kind, setKind] = useState("acro");
  const done = era === "2022";
  const c = CHR[kind];
  const W = 520, H = 200, X0 = 60, X1 = W - 60, Y = 82, TH = 34;
  const px = (f) => X0 + f * (X1 - X0);

  // row: -1 above, 1 below, 2 below-far. Fixed per region so labels never meet.
  const gaps = [
    { id: "tel1", f0: 0, f1: 0.035, he: "טלומר", row: -1 },
    { id: "cen", f0: c.cen - 0.045, f1: c.cen + 0.045, he: "צנטרומר", row: 1 },
    { id: "tel2", f0: 0.965, f1: 1, he: "טלומר", row: -1 },
    ...(kind === "acro" ? [{ id: "short", f0: 0.035, f1: c.cen - 0.045, he: "זרוע קצרה", row: 2 }] : []),
    ...(kind === "meta" ? [{ id: "dup", f0: 0.68, f1: 0.75, he: "אזור משוכפל", row: -1 }] : []),
  ];

  return (
    <>
      <div className="glab-controls">
        <Seg label="הרצף שבידינו"
          options={[{ value: "2001", label: "פרויקט הגנום" }, { value: "2022", label: "פרויקט T2T" }]}
          value={era} onChange={setEra} />
        <Seg label="סוג הכרומוזום"
          options={[{ value: "acro", label: "אקרוצנטרי" }, { value: "meta", label: "מטא־צנטרי" }]}
          value={kind} onChange={setKind} />
      </div>

      <div className="glab-plot">
        <svg viewBox={`0 0 ${W} ${H}`} style={LTR} role="img" aria-label="כרומוזום עם האזורים שחסרו ברצף הגנום">
          <rect x={px(0)} y={Y - TH / 2} width={px(1) - px(0)} height={TH} rx={TH / 2}
            fill={done ? "#bfe6d8" : "#e7efeb"} stroke={done ? C.aqua : "#cbd8d2"} strokeWidth="1.5" />
          {!done && gaps.map((g) => (
            <rect key={g.id} x={px(g.f0)} y={Y - TH / 2} width={px(g.f1) - px(g.f0)} height={TH}
              fill="#fff" stroke={C.red} strokeWidth="1.5" strokeDasharray="4 3" />
          ))}
          {done && gaps.map((g) => (
            <rect key={g.id} x={px(g.f0)} y={Y - TH / 2} width={px(g.f1) - px(g.f0)} height={TH}
              fill={C.aqua} opacity="0.55" />
          ))}
          <circle cx={px(c.cen)} cy={Y} r="9" fill="#fff" stroke={done ? C.aqua : C.red} strokeWidth="2" />
          {gaps.map((g) => {
            const cx = px((g.f0 + g.f1) / 2);
            const ty = g.row === -1 ? Y - 40 : g.row === 1 ? Y + 48 : Y + 74;
            const ly = g.row === -1 ? Y - 34 : g.row === 1 ? Y + 36 : Y + 62;
            return (
              <g key={g.id}>
                <line x1={cx} x2={cx} y1={g.row === -1 ? Y - TH / 2 : Y + TH / 2} y2={ly}
                  stroke="#9fb0a8" strokeWidth="1" />
                <text x={cx} y={ty} fontSize="12" textAnchor="middle" fill={INK}>{g.he}</text>
              </g>
            );
          })}
        </svg>
      </div>

      <Stats items={[
        ["הרצף", done ? "מטלומר לטלומר" : "עם פערים"],
        ["מה חסר", done ? "כלום" : "כשמונה אחוזים"],
      ]} />

      {done
        ? <Note tone="good"><Rich text="פרויקט T2T סגר את הפערים. לפי השקופית הוא משרת בעיקר שלושה דברים: **רפואה מותאמת אישית**, ניתוח גנומים של אוכלוסיות, ועריכה גנומית." /></Note>
        : <Note tone="warn"><Rich text="אלה שמונת האחוזים שחסרו: זרועות קצרות של כרומוזומים אקרוצנטריים, צנטרומרים וטלומרים, ואזורי אאוכרומטין משוכפלים. כולם רצפים **חוזרים**, שקשה להרכיב מקריאות קצרות." /></Note>}
    </>
  );
}

/* =============================================================== epi lab */

function EpiLab() {
  const [meth, setMeth] = useState(false);
  const [open, setOpen] = useState(true);
  const on = !meth && open;

  const W = 560, H = 250;
  const DNA = 150, CH = 56;
  const nucX = open ? [70, 142, 214, 286, 358, 430] : [196, 226, 256, 286, 316, 346];
  const PX0 = 50, PW = 120, GX0 = 195, GW = 235;

  return (
    <>
      <div className="glab-controls">
        <Check label="מתילציה על ה־CpG island שבפרומוטור" checked={meth} onChange={setMeth} />
        <Check label="כרומטין פתוח (אצטילציה, H3K4me3)" checked={open} onChange={setOpen} />
      </div>

      <div className="glab-plot">
        <svg viewBox={`0 0 ${W} ${H}`} style={LTR} role="img"
          aria-label="אותו רצף דנא עם סימונים אפיגנטיים שונים, והגן נדלק או כבוי">
          <text x="20" y="22" fontSize="12" fill="#6f8279">chromatin packing</text>
          <line x1="40" x2="520" y1={CH} y2={CH} stroke="#dbe5e0" strokeWidth="2" />
          {nucX.map((cx, i) => (
            <circle key={i} cx={cx} cy={CH} r="13" fill={open ? "#e6efe9" : "#b9cbc3"}
              stroke="#9fb0a8" strokeWidth="1.5" />
          ))}
          <text x="40" y={CH + 38} fontSize="12" fill={open ? C.aqua : C.orange} fontWeight="600">
            {open ? "euchromatin" : "heterochromatin"}
          </text>
          <text x="520" y={CH + 38} fontSize="12" fill="#6f8279" textAnchor="end">identical DNA sequence</text>
          <line x1="40" x2="520" y1={DNA} y2={DNA} stroke="#b9c9c2" strokeWidth="3" />
          <rect x={PX0} y={DNA - 16} width={PW} height="32" rx="4" fill="#fdf6cf"
            stroke={C.yellow} strokeWidth="2" strokeDasharray="4 3" />
          <rect x={GX0} y={DNA - 14} width={GW} height="28" rx="4" fill={on ? C.aqua : "#dfe8e4"} />
          <text x={GX0 + GW / 2} y={DNA + 5} fontSize="13" textAnchor="middle"
            fill={on ? "#fff" : "#8a9a92"}>gene</text>
          <text x={PX0 + PW / 2} y={DNA + 42} fontSize="12" textAnchor="middle" fill="#6f8279">promoter</text>
          <text x={PX0 + PW / 2} y={DNA + 58} fontSize="11" textAnchor="middle" fill="#9fb0a8">CpG island</text>

          {meth && <text x={PX0 + PW + 10} y={DNA - 34} fontSize="11" fill={C.red}>methylation</text>}
          {meth && [0, 1, 2].map((i) => {
            const cx = PX0 + 22 + i * 38;
            return (
              <g key={i}>
                <line x1={cx} x2={cx} y1={DNA - 16} y2={DNA - 34} stroke={C.red} strokeWidth="1.5" />
<circle cx={cx} cy={DNA - 38} r="6" fill={C.red} />
              </g>
            );
          })}

          <rect x="448" y={DNA - 16} width="102" height="32" rx="6" fill={on ? C.aqua : "#dfe8e4"} />
          <text x="499" y={DNA + 5} fontSize="13" textAnchor="middle" fill={on ? "#fff" : "#8a9a92"}>
            {on ? "gene ON" : "gene OFF"}
          </text>
        </svg>
      </div>

      <Stats items={[["הרצף", "לא השתנה"], ["מצב הגן", on ? "פעיל" : "דומם", on ? "good" : "warn"]]} />

      <Note tone={on ? "good" : undefined}>
        <Rich text={on
          ? "הכרומטין פתוח והפרומוטור נקי ממתילציה, ולכן ה־RNA פולימראז מגיע והגן מתבטא."
          : "אותו רצף בדיוק, ובכל זאת הגן שותק. זה הרובד שהשקופית קוראת לו **אפיגנטיקה**: לא שינוי בקוד, אלא בסימונים שמעליו."} />
      </Note>
      <Note><Rich text="זה גם ההבדל בטבלה שבשקופית: מוטציה בדנא היא **יציבה** ועוברת בתורשה, בעוד הסימון האפיגנטי הוא **פלסטי** ומגיב לסביבה." /></Note>
    </>
  );
}

/* ============================================================== link lab */

const STEPS = [
  { n: 1, he: "מיקום כרומוזומלי", en: "Chromosomal localisation", span: [0.08, 0.92],
    text: "ארבע מאות סמנים פולימורפיים פרושים על הגנום במרחקים של עשרה סנטימורגן. מחפשים סמן שמופיע בחולים ולא בשאר בני המשפחה." },
  { n: 2, he: "מיפוי עדין", en: "Fine mapping", span: [0.38, 0.66],
    text: "מוסיפים סמנים צפופים יותר באזור שנמצא, ומצמצמים אותו לקטע קצר הרבה יותר." },
  { n: 3, he: "רשימת הגנים", en: "Gene inventory", span: [0.5, 0.58],
    text: "בודקים אילו גנים יושבים בקטע שנותר, ובוחרים מועמדים לפי תפקידם." },
  { n: 4, he: "המוטציה הסיבתית", en: "Causal mutation", span: [0.537, 0.545],
    text: "מרצפים את הגן המועמד ומשווים בין פרטים: בסיס אחד נבדל ביניהם." },
];

function LinkLab() {
  const [step, setStep] = useState(1);
  const s = STEPS[step - 1];
  const W = 560, H = 196, X0 = 60, X1 = W - 40;
  const px = (f) => X0 + f * (X1 - X0);
  const width = (s.span[1] - s.span[0]) * (X1 - X0);

  return (
    <>
      <div className="glab-controls">
        <Seg label="שלב בחיפוש" options={STEPS.map((t) => ({ value: String(t.n), label: t.he }))}
          value={String(step)} onChange={(v) => setStep(Number(v))} />
      </div>

      <div className="glab-plot">
        <svg viewBox={`0 0 ${W} ${H}`} style={LTR} role="img"
          aria-label="הקטע החשוד על הכרומוזום מצטמצם משלב לשלב, עד לבסיס בודד">
          <text x={X0} y="22" fontSize="12" fill="#6f8279">chromosome</text>
          <rect x={X0} y="34" width={X1 - X0} height="26" rx="13" fill="#eef3f0" stroke="#cbd8d2" />
          <rect x={px(s.span[0])} y="34" width={Math.max(3, width)} height="26"
            rx={width > 10 ? 10 : 2} fill={C.orange} opacity={step === 4 ? 1 : 0.75} />
          {Array.from({ length: 21 }, (_, i) => (
            <line key={i} x1={X0 + (i * (X1 - X0)) / 20} x2={X0 + (i * (X1 - X0)) / 20}
              y1="66" y2={step === 1 ? 80 : 72} stroke={step === 1 ? C.blue : "#cbd8d2"} strokeWidth="1.5" />
          ))}
          <text x={X1} y="94" fontSize="11" fill={step === 1 ? C.blue : "#9fb0a8"} textAnchor="end">markers</text>
          <text x={px((s.span[0] + s.span[1]) / 2)} y="110" fontSize="13" textAnchor="middle"
            fill={C.orange} fontWeight="600">{s.en}</text>

          {step === 3 && [0, 1, 2, 3].map((i) => (
            <g key={i}>
              <line x1={px(0.505 + i * 0.025)} x2={X0 + 60 + i * 110} y1="60" y2="140" stroke="#dbe5e0" strokeWidth="1" />
              <rect x={X0 + 30 + i * 110} y="140" width="60" height="24" rx="4" fill="#dfe8e4" />
              <text x={X0 + 60 + i * 110} y="157" fontSize="11" textAnchor="middle" fill="#5b7066">{`gene ${i + 1}`}</text>
            </g>
          ))}
          {step === 3 && <text x={X0} y="186" fontSize="12" fill="#6f8279">candidate genes in the interval</text>}

          {step === 4 && (
            <g>
              <line x1={px(0.541)} x2={210} y1="60" y2="132" stroke="#dbe5e0" strokeWidth="1" />
              <line x1={px(0.541)} x2={350} y1="60" y2="132" stroke="#dbe5e0" strokeWidth="1" />
              {["A", "C", "T", "G", "T", "T", "A", "T", "G"].map((ch, i) => (
                <g key={`a${i}`}>
                  <rect x={210 + i * 16} y="134" width="15" height="20" fill={i === 3 ? "#fdf6cf" : "#f3f7f5"}
                    stroke={i === 3 ? C.red : "#e3ebe6"} strokeWidth={i === 3 ? 1.5 : 1} />
                  <text x={217.5 + i * 16} y="149" fontSize="11" textAnchor="middle" fill={i === 3 ? C.red : "#5b7066"}>{ch}</text>
                </g>
              ))}
              {["A", "C", "T", "A", "T", "T", "A", "T", "G"].map((ch, i) => (
                <g key={`b${i}`}>
                  <rect x={210 + i * 16} y="158" width="15" height="20" fill={i === 3 ? "#fdf6cf" : "#f3f7f5"}
                    stroke={i === 3 ? C.red : "#e3ebe6"} strokeWidth={i === 3 ? 1.5 : 1} />
                  <text x={217.5 + i * 16} y="173" fontSize="11" textAnchor="middle" fill={i === 3 ? C.red : "#5b7066"}>{ch}</text>
                </g>
              ))}
              <text x="202" y="149" fontSize="11" textAnchor="end" fill="#6f8279">healthy</text>
              <text x="202" y="173" fontSize="11" textAnchor="end" fill="#6f8279">affected</text>
            </g>
          )}
        </svg>
      </div>

      <Stats items={[
        ["שלב", ["ראשון", "שני", "שלישי", "רביעי"][step - 1]],
        ["רוחב הקטע החשוד", ["כל הכרומוזום", "קטע", "כמה גנים", "בסיס אחד"][step - 1]],
      ]} />

      <Note tone={step === 4 ? "good" : undefined}><Rich text={s.text} /></Note>
      {step === 1 && <Note><Rich text="המדד שמכריע אם סמן באמת מוצמד לתכונה הוא **LOD score** — לוגריתם של יחס הסיכויים בין תאחיזה לבין צירוף מקרים." /></Note>}
    </>
  );
}

/* ============================================================ paper lab */

const ROLES = [
  { id: "known", he: "מה ידוע", col: "#e8c93a", bg: "#fdf6cf" },
  { id: "gap", he: "מה לא ידוע", col: "#d4557f", bg: "#fbe3ec" },
  { id: "how", he: "כיצד ענו על כך", col: "#6f8279", bg: "#eef3f0" },
  { id: "take", he: "מסקנה והשלכה", col: "#0b8a6a", bg: "#ddf1e9" },
];

const ABSTRACT = [
  { r: "known", t: "Genome-wide association studies suggest that common genetic variants explain only a modest fraction of heritable risk for common diseases, raising the question of whether rare variants account for a significant fraction of unexplained heritability." },
  { r: "gap", t: "Although DNA sequencing costs have fallen markedly, they remain far from what is necessary for rare and novel variants to be routinely identified at a genome-wide scale in large cohorts." },
  { r: "how", t: "We have therefore sought to develop second-generation methods for targeted sequencing of all protein-coding regions ('exomes'), to reduce costs while enriching for discovery of highly penetrant variants. Here we report on the targeted capture and massively parallel sequencing of the exomes of 12 humans. These include eight HapMap individuals representing three populations, and four unrelated individuals with a rare dominantly inherited disorder, Freeman-Sheldon syndrome (FSS). We demonstrate the sensitive and specific identification of rare and common variants in over 300 megabases of coding sequence. Using FSS as a proof-of-concept, we show that candidate genes for Mendelian disorders can be identified by exome sequencing of a small number of unrelated, affected individuals." },
  { r: "take", t: "This strategy may be extendable to diseases with more complex genetics through larger sample sizes and appropriate weighting of non-synonymous variants by predicted functional impact." },
];

const ROLE_HELP = {
  known: "התמונה שהתחום כבר מסכים עליה. כאן: וריאנטים נפוצים מסבירים רק חלק קטן מהתורשתיות של מחלות נפוצות.",
  gap: "החור שנשאר. כאן: הריצוף עדיין יקר מכדי לחפש וריאנטים נדירים בקוהורטות גדולות.",
  how: "מה החוקרים עשו בפועל. כאן: לכדו ורצפו את האקסום של שנים עשר אנשים, ובדקו על תסמונת פרימן־שלדון.",
  take: "מה זה אומר הלאה. כאן: אפשר להרחיב את הגישה למחלות מורכבות, עם מדגם גדול יותר ושקלול של וריאנטים.",
};

function PaperLab() {
  const [role, setRole] = useState("known");
  const cur = ROLES.find((r) => r.id === role);

  return (
    <>
      <div className="glab-controls">
        <Seg label="איזה תפקיד להדגיש" options={ROLES.map((r) => ({ value: r.id, label: r.he }))}
          value={role} onChange={setRole} />
      </div>

      <div className="glab-ltr" dir="ltr" style={{ lineHeight: 1.65, fontSize: ".95rem" }}>
        {ABSTRACT.map((s, i) => {
          const on = s.r === role;
          return (
            <span key={i} style={{
              background: on ? cur.bg : "transparent",
              color: on ? INK : "#90a099",
              boxShadow: on ? `inset 0 -2px 0 ${cur.col}` : "none",
              padding: "1px 0",
            }}>{s.t}{" "}</span>
          );
        })}
      </div>

      <p style={FINE} dir="ltr">Ng et al., Nature 2009</p>
      <Note tone="good"><Rich text={`**${cur.he}.** ${ROLE_HELP[role]}`} /></Note>
      <Note><Rich text="זו המסגרת שהמרצה נתנה לקריאת מאמר, ואפשר להריץ אותה על כל תקציר: ארבעה תפקידים, ולכל משפט בתקציר יש אחד מהם." /></Note>
    </>
  );
}

export const GENOMICS_WIDGETS = {
  costlab: CostLab, exomelab: ExomeLab, darkgenome: DarkGenome,
  t2tlab: T2tLab, epilab: EpiLab, linklab: LinkLab, paperlab: PaperLab,
};

export default GENOMICS_WIDGETS;
