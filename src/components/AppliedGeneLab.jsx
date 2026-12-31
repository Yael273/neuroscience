import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Slider, Check, Stats, Plot, C, rng } from "./labKit";

/* Interactive models for applied-genetics lecture 6 (gene isolation, DNA methylation and
   transposable elements). Registered in AppliedLab.jsx. Every number used here comes from
   the lecture slides; the transposition model is a simulation and says so. */

const Fig = ({ label, children, height = 220, caption }) => (
  <figure className="ilab-fig">
    <svg viewBox={`0 0 620 ${height}`} role="img" aria-label={label} direction="ltr">{children}</svg>
    {caption && <figcaption><Rich text={caption} /></figcaption>}
  </figure>
);

const Tbl = ({ head, rows, label }) => (
  <div className="v2-table-scroll">
    <table className="alab-table" aria-label={label}>
      <thead><tr>{head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>)}</tr>)}</tbody>
    </table>
  </div>
);

/* ------------------------------------------------------- 1. bisulfite sequencing */

const BSEQ = "CCGTCGACCT".split("");
const CPOS = BSEQ.map((b, i) => (b === "C" ? i : -1)).filter(i => i >= 0);

export function Bisulfite() {
  const [met, setMet] = useState([1, 4, 7]);
  const on = i => met.includes(i);
  const toggle = i => setMet(m => (m.includes(i) ? m.filter(x => x !== i) : [...m, i]));
  const after = BSEQ.map((b, i) => (b === "C" && !on(i) ? "U" : b));
  const pcr = after.map(b => (b === "U" ? "T" : b));
  const lost = CPOS.filter(i => !on(i)).length;

  const chip = (letter, kind, key, click) => {
    const bg = kind === "met" ? "#0b5f35" : kind === "c" ? "#eaf3fd" : kind === "conv" ? "#fdeee5" : "#f1f5f3";
    const fg = kind === "met" ? "#fff" : kind === "conv" ? "#b4440f" : "#163c2b";
    const bd = kind === "met" ? "#0b5f35" : kind === "c" ? "#257de0" : kind === "conv" ? "#f47230" : "#dce6e0";
    const inner = <b style={{ background: bg, color: fg, border: `2px solid ${bd}`, position: "relative" }}>{letter}
      {kind === "met" && <span style={{ position: "absolute", top: -9, insetInlineEnd: -7, width: 16, height: 16, borderRadius: 8, background: "#f2a600", color: "#2b1c00", font: "700 11px/16px system-ui", textAlign: "center" }}>M</span>}
    </b>;
    return click
      ? <button key={key} type="button" onClick={click} style={{ padding: 0, border: 0, background: "none", cursor: "pointer" }}
          aria-pressed={kind === "met"} aria-label={`${letter} במקום ${key + 1}`}>{inner}</button>
      : <React.Fragment key={key}>{inner}</React.Fragment>;
  };

  return (
    <>
      <div className="alab-reads" style={{ marginBottom: 14 }}>
        {[
          ["הרצף המקורי", BSEQ.map((b, i) => chip(b, b === "C" ? (on(i) ? "met" : "c") : "x", i, b === "C" ? () => toggle(i) : null))],
          ["אחרי ביסולפיט", after.map((b, i) => chip(b, b === "U" ? "conv" : on(i) ? "met" : "x", i, null))],
          ["אחרי PCR וריצוף", pcr.map((b, i) => chip(b, after[i] === "U" ? "conv" : on(i) ? "met" : "x", i, null))]
        ].map(([label, chips]) => (
          <div key={label}>
            <span style={{ flex: "0 0 auto", fontWeight: 700 }}>{label}</span>
            <div dir="ltr" style={{ flex: "1 1 180px", minWidth: 0, overflowX: "auto" }}><code>{chips}</code></div>
          </div>
        ))}
      </div>
      <Stats items={[["ציטוזינים ברצף", CPOS.length], ["מהם ממותלים", met.length, "good"], ["הפכו ל־T", lost, lost ? "warn" : null]]} />
      <Note tone={met.length ? "good" : "warn"}>
        <Rich text={met.length
          ? `כל **C שנשאר C** אחרי הריצוף היה ממותל. כאן ${met.length} כאלה. כל **C שהפך ל־T** לא היה ממותל.`
          : "בלי מתילציה כלל, **כל** הציטוזינים הופכים ל־T. זה בדיוק מה שהופך את הביסולפיט לקריא: ההבדל בין C ל־T הוא קריאת המתילציה."} />
      </Note>
      <Note><Rich text="לחצי על כל **C** ברצף העליון כדי להוסיף או להוריד קבוצת מתיל. השורה השנייה היא מה שהביסולפיט עושה (C לא ממותל $\to$ U), והשלישית היא מה שתראי ברצף אחרי PCR." /></Note>
    </>
  );
}

/* ------------------------------------------------------- 2. HpaII / MspI */

const MSTATE = [
  { value: "none", label: "לא ממותל", outer: 0, inner: 0, name: "האתר לא ממותל בכלל" },
  { value: "both", label: "שני ה־C", outer: 1, inner: 1, name: "הומו־מתילציה: שני הציטוזינים ממותלים" },
  { value: "outer", label: "C חיצוני", outer: 1, inner: 0, name: "המי־מתילציה: רק הציטוזין החיצוני ממותל" },
  { value: "inner", label: "C פנימי", outer: 0, inner: 1, name: "רק הציטוזין הפנימי ממותל" }
];

export function Isoschizo() {
  const [st, setSt] = useState("none");
  const s = MSTATE.find(x => x.value === st);
  const hCut = !s.inner;   // HpaII is blocked by methylation of the INTERNAL C
  const mCut = !s.outer;   // MspI  is blocked by methylation of the EXTERNAL C
  const lanes = [["לא חתוך", true], ["HpaII (H)", !hCut], ["MspI (M)", !mCut]];

  const base = (x, y, ch, m) => (
    <g key={`${x}-${y}`}>
      <text x={x} y={y} textAnchor="middle" fontSize="30" fontWeight="700" fill={m ? "#0b5f35" : "#163c2b"}>{ch}</text>
      {m && <text x={x} y={y - 26} textAnchor="middle" fontSize="15" fontWeight="700" fill="#f2a600">m</text>}
    </g>
  );
  return (
    <>
      <div className="glab-controls">
        <Seg label="מצב המתילציה באתר CCGG" options={MSTATE.map(o => ({ value: o.value, label: o.label }))} value={st} onChange={setSt} />
      </div>
      <div className="ilab-side">
        <Fig height={210} label="אתר ההגבלה CCGG והאנזימים שחותכים אותו"
          caption={`${s.name}.`}>
          <text x="310" y="26" textAnchor="middle" fontSize="14" fill="#5b7066">5&#39; &#8594; 3&#39;</text>
          {["C", "C", "G", "G"].map((ch, i) => base(240 + i * 48, 78, ch, i === 0 ? s.outer : i === 1 ? s.inner : 0))}
          {["G", "G", "C", "C"].map((ch, i) => base(240 + i * 48, 134, ch, i === 2 ? s.inner : i === 3 ? s.outer : 0))}
          <line x1="150" y1="60" x2="470" y2="60" stroke="#c9d6cf" strokeWidth="2" />
          <line x1="150" y1="150" x2="470" y2="150" stroke="#c9d6cf" strokeWidth="2" />
          {hCut && <g><line x1="264" y1="40" x2="264" y2="170" stroke="#ec4647" strokeWidth="3" strokeDasharray="7 5" />
            <text x="264" y="192" textAnchor="middle" fontSize="14" fontWeight="700" fill="#ec4647">HpaII cuts</text></g>}
          {mCut && <g><line x1="276" y1="40" x2="276" y2="170" stroke="#257de0" strokeWidth="3" strokeDasharray="7 5" />
            <text x="430" y="192" textAnchor="middle" fontSize="14" fontWeight="700" fill="#257de0">MspI cuts</text></g>}
          {!hCut && !mCut && <text x="310" y="192" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0b8a63">no enzyme cuts</text>}
        </Fig>
        <div className="alab-lanes" style={{ gap: 8 }}>
          {lanes.map(([name, band]) => (
            <div className="alab-lane" key={name} style={{ width: 86 }}>
              <b style={{ fontSize: 12 }}>{name}</b>
              <div style={{ height: 120, position: "relative", marginTop: 6 }}>
                {band && <i style={{ position: "absolute", top: 46, insetInline: 4, height: 9, background: "#0b8a63", borderRadius: 2 }} />}
              </div>
              <b style={{ fontSize: 18, color: band ? "#0b8a63" : "#b4440f" }}>{band ? "+" : "\u2212"}</b>
            </div>
          ))}
        </div>
      </div>
      <Note tone={hCut !== mCut ? "good" : null}>
        <Rich text={hCut !== mCut
          ? `**ההבדל בין שתי הנתיבים הוא הסימן למתילציה.** ${hCut ? "‏HpaII חתך ו־MspI לא" : "‏MspI חתך ו־HpaII לא"}, ולכן הפס מופיע רק בנתיב אחד.`
          : hCut ? "שני האנזימים חתכו, אז אין תוצר PCR באף נתיב. **האתר לא ממותל.**"
                 : "שני האנזימים נחסמו, אז יש תוצר PCR בשני הנתיבים. **האתר ממותל בשני ה־C.**"} />
      </Note>
      <Note><Rich text="כלל הזהב: ‏**HpaII** נחסם על ידי מתילציה של ה־**C הפנימי**, ו־**MspI** נחסם על ידי מתילציה של ה־**C החיצוני**. ‏$+$ פירושו **יש תוצר PCR**, כלומר האנזים **לא** חתך." /></Note>
    </>
  );
}

/* ------------------------------------------------------- 3. per cent methylation */

const SLIDE10 = [[0, 0], [0, 0], [1, 0], [0, 1], [0, 0], [1, 0], [1, 0], [0, 1]];
const stateOf = (h, m) => h && m ? "הומו־מתילציה" : h && !m ? "C פנימי ממותל" : !h && m ? "C חיצוני (המי)" : "לא ממותל";

export function MsapCalc() {
  const [g, setG] = useState(SLIDE10);
  const flip = (r, c) => setG(x => x.map((row, i) => (i === r ? row.map((v, j) => (j === c ? 1 - v : v)) : row)));
  const nd = g.filter(([h, m]) => h !== m).length;
  const pct = (nd / g.length) * 100;
  const cell = (r, c) => (
    <button type="button" onClick={() => flip(r, c)} aria-pressed={!!g[r][c]}
      aria-label={`אתר ${r + 1}, ${c ? "MspI" : "HpaII"}: ${g[r][c] ? "יש פס" : "אין פס"}`}
      style={{ width: 62, height: 30, display: "grid", placeItems: "center", border: `2px solid ${g[r][c] ? "#0b5f35" : "#cfdcd5"}`, borderRadius: 7, cursor: "pointer", background: g[r][c] ? "#e3f3ea" : "#fff" }}>
      <i style={{ display: "block", width: 34, height: g[r][c] ? 9 : 2, borderRadius: 2, background: g[r][c] ? "#0b8a63" : "#d8e1dc" }} />
    </button>
  );
  return (
    <>
      <Tbl label="שמונה אתרי CCGG, נוכחות פס בכל נתיב"
        head={["אתר", "HpaII", "MspI", "מה זה אומר", "נספר?"]}
        rows={g.map(([h, m], i) => [
          String(i + 1), cell(i, 0), cell(i, 1), stateOf(h, m),
          h !== m ? <b style={{ color: "#0b8a63" }}>כן</b> : <span style={{ color: "#8a9a92" }}>לא</span>
        ])} />
      <Stats items={[["אתרים שנבדקו", g.length], ["‏Nd (פסים שונים)", nd, "good"], ["אחוז מתילציה", `${pct.toFixed(1)}%`, "good"]]} />
      <Note tone={nd === 5 ? "good" : null}>
        <Rich text={`$\\dfrac{Nd}{total} = \\dfrac{${nd}}{${g.length}} = ${(nd / g.length).toFixed(3)} \\to ${pct.toFixed(1)}\\%$`} />
      </Note>
      <div className="glab-actions">
        <button type="button" onClick={() => setG(SLIDE10)}>הנתונים מהמצגת</button>
        <button type="button" onClick={() => setG(SLIDE10.map(() => [0, 0]))}>הכול לא ממותל</button>
        <button type="button" onClick={() => setG(SLIDE10.map(() => [1, 1]))}>הכול הומו־מתילציה</button>
      </div>
      <Note><Rich text="‏**Nd** הוא מספר האתרים שבהם שני הנתיבים נותנים תוצאה **שונה**. שימי לב למלכודת: אתר שממותל בשני ה־C נותן פס בשני הנתיבים, לכן **הוא לא נספר** — השיטה לא רואה אותו, למרות שהוא ממותל." /></Note>
      <Note><Rich text="לחצי על כל תא כדי להפוך פס לנוכח או נעדר. פס **ירוק ועבה** = יש תוצר PCR (האנזים לא חתך); קו **אפור ודק** = אין פס." /></Note>
    </>
  );
}

/* ------------------------------------------------------- 4. Ac / Ds */

export function AcDs() {
  const [el, setEl] = useState("ds");
  const [hasAc, setHasAc] = useState(false);
  const [early, setEarly] = useState(35);
  const active = el === "ac" || (el === "ds" && hasAc);
  const broken = el !== "none";

  const spots = useMemo(() => {
    if (!active || !broken) return [];
    const r = rng(7);
    const n = Math.round(2 + (100 - early) / 7);
    return Array.from({ length: n }, () => ({ x: 120 + r.u() * 180, y: 42 + r.u() * 116, s: 4 + (early / 100) * 26 * (0.5 + r.u()) }));
  }, [active, broken, early]);

  const verdict = el === "none" ? "הגן שלם ופעיל, אין כאן שום אלמנט נייד."
    : el === "ds" && !hasAc ? "‏Ds הוא אלמנט **לא אוטונומי** — אין לו גן לטרנספוזאז. בלי Ac בגנום אף אחד לא מספק לו את האנזים, ולכן הוא **נשאר במקום לנצח**."
    : el === "ds" ? "יש Ac בגנום, והוא מייצר טרנספוזאז שפועל **גם על ה־Ds** (ה־IR שלהם זהים). לכן ה־Ds קופץ החוצה בחלק מהתאים."
    : "‏Ac הוא אלמנט **אוטונומי**: הוא נושא בתוכו את הגן לטרנספוזאז, ולכן הוא מוציא את עצמו בלי עזרה.";

  return (
    <>
      <div className="glab-controls">
        <Seg label="מה הושתל בתוך גן הפיגמנט" options={[{ value: "ds", label: "Ds" }, { value: "ac", label: "Ac" }, { value: "none", label: "כלום" }]} value={el} onChange={setEl} />
        <Check label="יש עותק של Ac במקום אחר בגנום" checked={hasAc} onChange={setHasAc} />
        {active && <Slider label="מתי קורה השחלוף בהתפתחות הגרגר" value={early} min={5} max={95} step={5} onChange={setEarly} show={early < 40 ? "מאוחר" : early > 65 ? "מוקדם" : "באמצע"} />}
      </div>
      <div className="ilab-side">
        <Fig height={190} label="הכרומוזום עם האלמנט הנייד"
          caption={el === "none" ? "גן תקין, בלי אלמנט." : `**${el === "ds" ? "Ds" : "Ac"}** יושב בתוך גן הפיגמנט${hasAc && el === "ds" ? ", ובמקום אחר בגנום יש **Ac**" : ""}.`}>
          <line x1="40" y1="70" x2="580" y2="70" stroke="#8a9a92" strokeWidth="3" />
          {[70, 150, 230, 310, 390, 470, 550].map(x => <line key={x} x1={x} y1="60" x2={x} y2="80" stroke="#8a9a92" strokeWidth="2" />)}
          <text x="150" y="40" textAnchor="middle" fontSize="13" fill="#5b7066">pigment gene</text>
          <line x1="100" y1="50" x2="210" y2="50" stroke="#5b7066" strokeWidth="1.5" />
          {el !== "none" && <g>
            <rect x="115" y="60" width="82" height="20" rx="4" fill={el === "ds" ? "#9ed96b" : "#f2c200"} stroke="#5b7066" strokeWidth="1.5" />
            <text x="156" y="75" textAnchor="middle" fontSize="14" fontWeight="700" fontStyle="italic" fill="#163c2b">{el === "ds" ? "Ds" : "Ac"}</text>
          </g>}
          {el === "ds" && hasAc && <g>
            <rect x="420" y="60" width="110" height="20" rx="4" fill="#f2c200" stroke="#5b7066" strokeWidth="1.5" />
            <text x="475" y="75" textAnchor="middle" fontSize="14" fontWeight="700" fontStyle="italic" fill="#163c2b">Ac</text>
            <path d="M 420 92 C 340 130 240 130 170 92" fill="none" stroke="#f47230" strokeWidth="2.5" strokeDasharray="6 4" markerEnd="url(#agArr)" />
            <text x="300" y="150" textAnchor="middle" fontSize="13" fill="#b4440f">transposase</text>
          </g>}
          {el === "ac" && <g>
            <path d="M 196 92 C 230 128 160 132 150 96" fill="none" stroke="#f47230" strokeWidth="2.5" strokeDasharray="6 4" markerEnd="url(#agArr)" />
            <text x="250" y="140" fontSize="13" fill="#b4440f">its own transposase</text>
          </g>}
          <defs><marker id="agArr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#f47230" /></marker></defs>
        </Fig>
        <figure className="ilab-fig">
          <svg viewBox="0 0 420 200" role="img" aria-label="הפנוטיפ של גרגר התירס" direction="ltr">
            <path d="M110 30 Q310 20 320 100 Q310 180 110 170 Z" fill={broken ? "#f3ead6" : "#8c3b1a"} stroke="#9a8d72" strokeWidth="2" />
            {spots.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#8c3b1a" opacity="0.92" />)}
            <text x="215" y="196" textAnchor="middle" fontSize="15" fontWeight="700" fill="#163c2b">
              {!broken ? "fully coloured" : active ? (early > 65 ? "few large spots" : early < 40 ? "many small spots" : "spotted") : "colourless"}
            </text>
          </svg>
          <figcaption><Rich text="גרגר התירס של מקלינטוק: כל כתם הוא **שבט תאים** שבו האלמנט קפץ החוצה והגן חזר לעבוד." /></figcaption>
        </figure>
      </div>
      <Note tone={broken && !active ? "good" : active ? "warn" : null}>
        <Rich text={broken && !active ? `**שתילה יציבה.** ${verdict}` : active ? `**שתילה לא יציבה.** ${verdict}` : verdict} />
      </Note>
      {active && <Note><Rich text="שחלוף **מוקדם** בהתפתחות הגרגר נותן מעט כתמים **גדולים** (לשבט התאים היה זמן לגדול). שחלוף **מאוחר** נותן הרבה כתמים **קטנים**." /></Note>}
      <Note><Rich text="זו בדיוק השאלה מהשקופית: **איזו מהאפשרויות היא שתילה יציבה?** התשובה היא Ds לבד, בלי Ac בגנום." /></Note>
    </>
  );
}

/* ------------------------------------------------------- 5. TE content per species */

const SPECIES = [
  { k: "wheat", he: "חיטה", en: "Wheat", pct: 90 },
  { k: "maize", he: "תירס", en: "Maize", pct: 80 },
  { k: "human", he: "אדם", en: "Human", pct: 45 },
  { k: "rice", he: "אורז", en: "Rice", pct: 40 },
  { k: "fly", he: "דרוזופילה", en: "Drosophila", pct: 15 }
];

export function TeContent() {
  const [k, setK] = useState("maize");
  const s = SPECIES.find(x => x.k === k);
  return (
    <>
      <div className="glab-controls">
        <Seg label="מין" options={SPECIES.map(x => ({ value: x.k, label: x.he }))} value={k} onChange={setK} />
      </div>
      <div className="ilab-side">
        <Fig height={200} label="אחוז הגנום שהוא אלמנטים ניידים בכל מין"
          caption="האחוזים מהמצגת. ההבדל בין דרוזופילה לחיטה הוא פי שישה.">
          {SPECIES.map((x, i) => {
            const y = 18 + i * 36;
            return <g key={x.k}>
              <text x="596" y={y + 16} textAnchor="end" fontSize="14" fill="#163c2b" fontWeight={x.k === k ? 700 : 400}>{x.en}</text>
              <rect x="80" y={y} width="420" height="22" rx="4" fill="#eef3f0" />
              <rect x="80" y={y} width={420 * x.pct / 100} height="22" rx="4" fill={x.k === k ? "#257de0" : "#b7cfe9"} />
              <text x="70" y={y + 16} textAnchor="end" fontSize="14" fontWeight="700" fill="#163c2b">{x.pct}%</text>
            </g>;
          })}
        </Fig>
        <figure className="ilab-fig">
          <svg viewBox="0 0 220 230" role="img" aria-label={`מאה חלקים מהגנום של ${s.he}`} direction="ltr">
            {Array.from({ length: 100 }, (_, i) => (
              <rect key={i} x={10 + (i % 10) * 20} y={10 + Math.floor(i / 10) * 20} width="17" height="17" rx="3"
                fill={i < s.pct ? "#257de0" : "#e4ece8"} />
            ))}
            <text x="110" y="226" textAnchor="middle" fontSize="14" fontWeight="700" fill="#163c2b">{s.en}: {s.pct} / 100</text>
          </svg>
          <figcaption><Rich text={`מתוך כל 100 חלקים בגנום של **${s.he}**, ‏**${s.pct}** הם אלמנטים ניידים.`} /></figcaption>
        </figure>
      </div>
      <Note tone="good"><Rich text="‏**TE content varies dramatically from species to species.** גודל הגנום של צמחים נקבע במידה רבה לא ממספר הגנים אלא מכמות האלמנטים הניידים שנצברו בו." /></Note>
    </>
  );
}

/* ------------------------------------------------------- 6. target site duplication */

const HOST = "ACGAT";
export function Tsd() {
  const [n, setN] = useState(5);
  const target = "TCGATCGAT".slice(0, n);
  const comp = c => ({ A: "T", T: "A", C: "G", G: "C" }[c]);
  const seg = (txt, bg, key) => <b key={key} style={{ background: bg, color: "#10261b", padding: "2px 5px", borderRadius: 4, letterSpacing: 1 }}>{txt}</b>;
  return (
    <>
      <div className="glab-controls">
        <Slider label="כמה בסיסים מרחק בין שני החיתוכים בגדילים (חיתוך מדורג)" value={n} min={2} max={9} step={1} onChange={setN} show={`${n} bp`} />
      </div>
      <div className="alab-primer" style={{ fontSize: 14 }}>
        <span><u>לפני</u> &nbsp; 5&#39;&#8230;{HOST}{seg(target, "#ffd98a", "a")}GGTCA&#8230;3&#39;</span>
        <span style={{ textAlign: "start" }}>3&#39;&#8230;{HOST.split("").map(comp).join("")}{seg(target.split("").map(comp).join(""), "#ffd98a", "b")}CCAGT&#8230;5&#39;</span>
      </div>
      <Fig height={150} label="חיתוך מדורג ושכפול אתר המטרה"
        caption={`שני הגדילים נחתכים ב**מרחק ${n} בסיסים** זה מזה, ולכן נוצרים זנבות חד־גדיליים באורך ${n}.`}>
        <line x1="40" y1="52" x2="580" y2="52" stroke="#9ec4ea" strokeWidth="10" strokeLinecap="round" />
        <line x1="40" y1="92" x2="580" y2="92" stroke="#9ec4ea" strokeWidth="10" strokeLinecap="round" />
        <rect x={250} y={40} width={10 * n} height="64" fill="#ffd98a" opacity="0.5" />
        <line x1="250" y1="30" x2="250" y2="64" stroke="#ec4647" strokeWidth="3" />
        <line x1={250 + 10 * n} y1="80" x2={250 + 10 * n} y2="114" stroke="#ec4647" strokeWidth="3" />
        <text x="250" y="24" textAnchor="middle" fontSize="13" fill="#ec4647">cut</text>
        <text x={250 + 10 * n} y="130" textAnchor="middle" fontSize="13" fill="#ec4647">cut</text>
        <text x={250 + 5 * n} y="146" textAnchor="middle" fontSize="13" fontWeight="700" fill="#163c2b">{n} bp stagger</text>
      </Fig>
      <div className="alab-primer" style={{ fontSize: 14 }}>
        <span><u>אחרי</u> &nbsp; 5&#39;&#8230;{HOST}{seg(target, "#ffd98a", "c")}<b style={{ background: "#dff0e6", padding: "2px 8px", borderRadius: 4 }}>IS element</b>{seg(target, "#ffd98a", "d")}GGTCA&#8230;3&#39;</span>
      </div>
      <Stats items={[["אורך החיתוך המדורג", `${n} bp`], ["אורך השכפול", `${n} bp`, "good"], ["כמה עותקים של אתר המטרה", "2", "good"]]} />
      <Note tone={n === 5 ? "good" : null}>
        <Rich text={n === 5
          ? "‏**5 bp** — בדיוק המקרה של אלמנט ה־IS בשקופית. אתר המטרה TCGAT מופיע פעמיים, משני צדי האלמנט."
          : `אם החיתוך המדורג היה באורך ${n}, היה נוצר שכפול של **${n} bp**.`} />
      </Note>
      <Note><Rich text="זה הסימן הבלתי נמחק של שתילה: **target site duplication**. האורך שלו אינו מקרי — הוא **שווה בדיוק** למרחק בין שני החיתוכים שהטרנספוזאז עושה בשני הגדילים. הפערים החד־גדיליים מושלמים על ידי DNA פולימראז וליגאז, וכך אותו רצף נכתב פעמיים." /></Note>
    </>
  );
}

/* ------------------------------------------------------- 7. class I vs class II */

export function TeClass() {
  const [p, setP] = useState(20);
  const [repair, setRepair] = useState(0);
  const gens = 20;
  const rate = p / 100, r = repair / 100;
  const sI = [], sII = [];
  let a = 1, b = 1;
  for (let g = 0; g <= gens; g++) { sI.push([g, a]); sII.push([g, b]); a *= 1 + rate; b *= 1 + rate * r; }
  const endI = sI[gens][1], endII = sII[gens][1];
  return (
    <>
      <div className="glab-controls">
        <Slider label="הסתברות שאלמנט יקפוץ בדור" value={p} min={0} max={40} step={5} onChange={setP} show={`${p}%`} />
        <Slider label="איזה חלק מהפערים מתוקן מהכרומטידה האחות" value={repair} min={0} max={100} step={10} onChange={setRepair} show={`${repair}%`} />
      </div>
      <Plot height={250} series={[
        { pts: sI, color: C.blue, name: "Class I — RNA, copy & paste" },
        { pts: sII, color: C.orange, name: "Class II — DNA, cut & paste", dash: true }
      ]} x={[0, gens]} y={[0, Math.max(4, Math.ceil(endI * 1.1))]} xLabel="דורות" yLabel="מספר עותקים בגנום"
        desc="מספר עותקי האלמנט לאורך הדורות בשתי המחלקות" />
      <Stats items={[["עותקים אחרי 20 דורות, Class I", endI.toFixed(1), "good"], ["עותקים אחרי 20 דורות, Class II", endII.toFixed(1)], ["יחס", `${(endI / Math.max(endII, 1e-9)).toFixed(1)} : 1`]]} />
      <Note tone="good">
        <Rich text="‏**Class I** עובר דרך RNA: התעתיק מועתק חזרה ל־DNA ומשתלב במקום חדש, **והמקור נשאר במקום**. כל קפיצה מוסיפה עותק, ולכן העקומה הכחולה גדלה אקספוננציאלית." />
      </Note>
      <Note tone={repair > 0 ? "warn" : null}>
        <Rich text={repair > 0
          ? "‏**Class II** בעיקרון רק **זז** (cut & paste), אז מספר העותקים אמור להישאר קבוע. אבל הפער שנשאר באתר התורם מתוקן מהכרומטידה האחות — שעדיין נושאת את האלמנט — וכך הוא **משוחזר**, והעותקים כן מתרבים. זה בדיוק ה־gap repair by Holliday junction שבשקופית."
          : "‏**Class II** זז במנגנון cut & paste: האלמנט יוצא ממקום אחד ונכנס לאחר, ומספר העותקים נשאר **קבוע**. הזיזי את המחוון השני כדי לראות מה קורה כשהפער באתר התורם מתוקן מהכרומטידה האחות." } />
      </Note>
      <Note><Rich text="הדמיה פשוטה להמחשת ההיגיון, לא נתונים מהמצגת. היא מסבירה למה גנומים של צמחים מלאים דווקא ב**רטרואלמנטים**." /></Note>
    </>
  );
}

/* ------------------------------------------------------- 8. transposon display */

const POPS = ["Tabgha", "Mt. Aamasa", "Amiad", "Mt. Hermon", "Jaba"];
const LOCI = 6;
const TD0 = [
  [1, 1, 0, 1, 0, 1],
  [1, 1, 1, 0, 0, 1],
  [1, 0, 0, 1, 1, 1],
  [1, 1, 0, 0, 1, 1],
  [1, 0, 1, 1, 0, 1]
];

export function TdMarker() {
  const [g, setG] = useState(TD0);
  const flip = (i, j) => setG(x => x.map((row, a) => (a === i ? row.map((v, b) => (b === j ? 1 - v : v)) : row)));
  const poly = [], mono = [];
  for (let j = 0; j < LOCI; j++) {
    const col = g.map(r => r[j]);
    (col.every(v => v === col[0]) ? mono : poly).push(j + 1);
  }
  return (
    <>
      <div className="alab-lanes" style={{ flexWrap: "wrap", gap: 10 }}>
        {POPS.map((p, i) => (
          <div className="alab-lane" key={p} style={{ width: 104 }}>
            <b style={{ fontSize: 11 }}>{p}</b>
            {g[i].map((v, j) => (
              <button type="button" key={j} onClick={() => flip(i, j)} aria-pressed={!!v}
                aria-label={`${p}, אתר ${j + 1}`} className={v ? (poly.includes(j + 1) ? "is-only" : "is-shared") : ""}>
                <i />
              </button>
            ))}
            <b style={{ fontSize: 12, color: "#5b7066", fontWeight: 400 }}>{g[i].reduce((s, v) => s + v, 0)} פסים</b>
          </div>
        ))}
      </div>
      <Stats items={[["אתרים שנסרקו", LOCI], ["פולימורפיים", poly.length, poly.length ? "good" : "warn"], ["מונומורפיים", mono.length]]} />
      <Note tone={poly.length ? "good" : "warn"}>
        <Rich text={poly.length
          ? `**רק ${poly.length} האתרים הפולימורפיים** (הכתומים) מבדילים בין האוכלוסיות. ${mono.length ? `${mono.length} האתרים הירוקים זהים בכולן ולכן לא נושאים מידע.` : ""}`
          : "כל האתרים זהים בכל האוכלוסיות. **סמן מונומורפי לא נושא שום מידע** — אי אפשר להבדיל בעזרתו בין פרטים."} />
      </Note>
      <div className="glab-actions">
        <button type="button" onClick={() => setG(TD0)}>איפוס</button>
        <button type="button" onClick={() => setG(TD0.map(r => r.map(() => 1)))}>כולם נושאים את כל השתילות</button>
      </div>
      <Note><Rich text="ב־**Transposon Display** תחל אחד יושב בתוך ה־LTR של האלמנט והשני במתאם שהודבק לאתר ההגבלה. לכן מתקבל תוצר **רק אם יש שתילה** באותו מקום: פס = שתילה נוכחת, אין פס = אין שתילה." /></Note>
      <Note><Rich text="‏**זהו סמן דומיננטי**, כמו AFLP: הוא לא מבדיל בין הטרוזיגוט (שתילה בעותק אחד) להומוזיגוט (בשני העותקים). לחצי על כל משבצת כדי להוסיף או להסיר שתילה." /></Note>
    </>
  );
}

export const GENE6_WIDGETS = {
  bisulfite: Bisulfite, isoschizo: Isoschizo, msapcalc: MsapCalc, acds: AcDs,
  tecontent: TeContent, tsd: Tsd, teclass: TeClass, tdmarker: TdMarker
};
