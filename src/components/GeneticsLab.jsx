import React, { useMemo, useState } from "react";
import "../styles/genetics-lab.css";
import * as Link from "./GeneticsLinkageLab";

import { MAP_WIDGETS } from "./GeneticsMapLab";
import { ABERRATION_WIDGETS } from "./GeneticsAberrationLab";
import { GENOMICS_WIDGETS } from "./GeneticsGenomicsLab";
// Interactive genetics models ("labs") for the v2 lesson layout.
// A section opts in with  visual: { type: "lab", widget: "<name>", title, lead, ...props }.
// Each widget is a small working model the student changes and watches respond,
// instead of a click-through list of steps.

/* ---------------------------------------------------------------- shared */

const COLORS = {
  blue: "#3b6fd8", red: "#d9480f", white: "#f1f3f5", purple: "#7e3fbf", black: "#2b2f33",
  gray: "#8a949c", brown: "#8b5a2b", yellow: "#f2c94c", green: "#2f9e44", orange: "#f08c00",
  albino: "#fdfdfd", dead: "#ced4da", teal: "#0c8599", pink: "#e64980", olive: "#94a83b"
};
const color = (c) => COLORS[c] || c || COLORS.gray;
const isLight = (hex) => {
  const h = color(hex).replace("#", "");
  const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 165;
};
const ink = (c) => (isLight(c) ? "#1d2b24" : "#fff");

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
// Smallest whole-number ratio for a list of fractions (thirds included, as in 2:1).
function ratioInts(values) {
  for (let d = 1; d <= 4096; d++) {
    const ints = values.map(v => v * d);
    if (ints.every(x => Math.abs(x - Math.round(x)) < 1e-6)) {
      const r = ints.map(Math.round);
      const g = r.filter(Boolean).reduce((a, c) => gcd(a, c), 0) || 1;
      return r.map(x => x / g);
    }
  }
  return values.map(v => Math.round(v * 100));
}
const NICE = { "1/2": "½", "1/4": "¼", "3/4": "¾", "1/3": "⅓", "2/3": "⅔", "1/8": "⅛", "3/8": "⅜", "5/8": "⅝", "7/8": "⅞" };
function frac(p) {
  if (p >= 0.9999) return "100%";
  if (p <= 0) return "0";
  for (const d of [2, 3, 4, 8, 16, 32, 64]) {
    const n = Math.round(p * d);
    if (Math.abs(n / d - p) < 1e-9) {
      const k = gcd(n, d);
      const key = `${n / k}/${d / k}`;
      return NICE[key] || key;
    }
  }
  return `${Math.round(p * 100)}%`;
}

// Latin genotype runs (A_, aaB_, Cʸ, X⁺Y) keep their order inside Hebrew text.
const LATIN = /([A-Za-z][A-Za-z0-9_ʸᵃᵇᴬᴮˡʷʳᴿ⁺̂]*(?:\/[A-Za-z+]+)?_?)/g;
const iso = (text, key) => String(text).split(LATIN).map((part, i) =>
  i % 2 ? <span key={`${key}-${i}`} dir="ltr" className="glab-ltr">{part}</span> : part);
function Rich({ text }) {
  if (!text) return null;
  return String(text).split(/\*\*(.+?)\*\*/g).map((part, i) =>
    i % 2 ? <strong key={i}>{iso(part, i)}</strong> : <React.Fragment key={i}>{iso(part, i)}</React.Fragment>);
}
const Ltr = ({ children }) => <span dir="ltr" className="glab-ltr">{children}</span>;

function Seg({ label, options, value, onChange }) {
  return (
    <div className="glab-seg" role="group" aria-label={label}>
      {label && <span className="glab-seg-label">{label}</span>}
      <div className="glab-seg-options">
        {options.map(o => (
          <button key={String(o.value)} type="button" aria-pressed={o.value === value}
            className={o.value === value ? "is-on" : ""} onClick={() => onChange(o.value)}>
            {o.ltr ? <Ltr>{o.label}</Ltr> : <Rich text={o.label} />}
          </button>
        ))}
      </div>
    </div>
  );
}

// parts: [{ key, label, p, color }]
function Bar({ parts, caption, onFocus, focus }) {
  const shown = parts.filter(x => x.p > 1e-9);
  return (
    <div className="glab-bar">
      {caption && <span className="glab-bar-caption">{caption}</span>}
      <div className="glab-bar-track" aria-hidden="true">
        {shown.map(x => (
          <span key={x.key || x.label} style={{ flexGrow: x.p, background: color(x.color), color: ink(x.color) }}
            className={focus && focus !== (x.key || x.label) ? "is-dim" : ""}>
            {x.p >= 0.12 ? frac(x.p) : ""}
          </span>
        ))}
      </div>
      <div className="glab-legend">
        {shown.map(x => (
          <button type="button" key={x.key || x.label} className="glab-legend-item"
            onMouseEnter={onFocus ? () => onFocus(x.key || x.label) : undefined}
            onMouseLeave={onFocus ? () => onFocus(null) : undefined}
            onClick={onFocus ? () => onFocus(focus === (x.key || x.label) ? null : (x.key || x.label)) : undefined}
            tabIndex={onFocus ? 0 : -1}>
            <i style={{ background: color(x.color) }} /> <Rich text={x.label} /> <b>{frac(x.p)}</b>
          </button>
        ))}
      </div>
    </div>
  );
}

const Note = ({ children, tone }) => <p className={`glab-note${tone ? ` glab-note--${tone}` : ""}`} aria-live="polite">{children}</p>;

function RatioLine({ parts }) {
  const shown = parts.filter(x => x.p > 1e-9);
  const ints = ratioInts(shown.map(x => x.p));
  return (
    <div className="glab-ratio" aria-label="היחס">
      {shown.map((x, i) => (
        <React.Fragment key={x.key || x.label}>
          {i > 0 && <span className="glab-ratio-colon">:</span>}
          <span className="glab-ratio-part" style={{ borderColor: color(x.color) }}>
            <b>{ints[i]}</b><small><Rich text={x.label} /></small>
          </span>
        </React.Fragment>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- dihybrid */

const RULES = {
  classic: {
    name: "9:3:3:1 · בלי אינטראקציה", order: ["AB", "Ab", "aB", "ab"],
    labels: { AB: "A_B_", Ab: "A_bb", aB: "aaB_", ab: "aabb" },
    colors: { AB: "blue", Ab: "red", aB: "yellow", ab: "white" },
    phen: (A, B) => (A ? "A" : "a") + (B ? "B" : "b"),
    why: () => "כל גן פועל לבד, ולכן כל צירוף של A ו־B נראה אחרת: ארבע מחלקות."
  },
  recessive: {
    name: "9:3:4 · אפיסטזיס רצסיבי", order: ["blue", "red", "white"],
    labels: { blue: "כחול", red: "אדום", white: "לבן" },
    colors: { blue: "blue", red: "red", white: "white" },
    phen: (A, B) => (!A ? "white" : B ? "blue" : "red"),
    why: (A, B) => (!A ? "aa סוגר את הברז: לבן, בלי קשר לגן B." : B ? "A_ פותח את הברז, ו־B_ נותן כחול." : "A_ פותח את הברז, ו־bb נותן אדום.")
  },
  dominant: {
    name: "12:3:1 · אפיסטזיס דומיננטי", order: ["white", "blue", "red"],
    labels: { white: "לבן", blue: "כחול", red: "אדום" },
    colors: { white: "white", blue: "blue", red: "red" },
    phen: (A, B) => (A ? "white" : B ? "blue" : "red"),
    why: (A, B) => (A ? "A_ סוגר את הברז: לבן, בלי קשר לגן B." : B ? "aa פותח, ו־B_ נותן כחול." : "aa פותח, ו־bb נותן אדום.")
  },
  complement: {
    name: "9:7 · רצסיבי כפול", order: ["blue", "white"],
    labels: { blue: "כחול", white: "לבן" }, colors: { blue: "blue", white: "white" },
    phen: (A, B) => (A && B ? "blue" : "white"),
    why: (A, B) => (A && B ? "יש גם חומר א׳ (A_) וגם חומר ב׳ (B_): נוצר התוצר הכחול." : `חסר ${!A && !B ? "גם חומר א׳ וגם חומר ב׳" : !A ? "חומר א׳ (aa)" : "חומר ב׳ (bb)"}: אין תוצר, לבן.`)
  },
  duplicate: {
    name: "15:1 · דומיננטי כפול", order: ["blue", "white"],
    labels: { blue: "כחול", white: "לבן" }, colors: { blue: "blue", white: "white" },
    phen: (A, B) => (A || B ? "blue" : "white"),
    why: (A, B) => (A || B ? `מספיק אלל דומיננטי אחד (${A && B ? "יש גם A וגם B" : A ? "יש A" : "יש B"}): כחול.` : "רק aabb חסר את שני הגנים הפעילים: לבן.")
  },
  additive: {
    name: "9:6:1 · השפעה מצטברת", order: ["dark", "mid", "light"],
    labels: { dark: "כהה", mid: "בינוני", light: "בהיר" },
    colors: { dark: "brown", mid: "orange", light: "yellow" },
    phen: (A, B) => (A && B ? "dark" : A || B ? "mid" : "light"),
    why: (A, B) => (A && B ? "שני הגנים פעילים: הצבע המלא." : A || B ? "רק גן אחד פעיל: צבע בינוני, ולא משנה איזה." : "אף גן לא פעיל: בהיר.")
  },
  suppressor: {
    name: "13:3 · Suppressor", order: ["red", "purple"],
    labels: { red: "אדום", purple: "סגול" }, colors: { red: "red", purple: "purple" },
    phen: (A, B) => (!A && B ? "purple" : "red"),
    why: (A, B) => (A ? "A_ נותן אדום." : B ? "aa נותן סגול, ו־B_ לא מדכא אותו." : "aa היה אמור לתת סגול, אבל bb מדכא ומשחזר אדום.")
  },
  pineapple: {
    name: "12:3:1 · אננס", order: ["piping", "tip", "spiny"],
    labels: { piping: "Piping", tip: "Spiny tip", spiny: "Spiny" },
    colors: { piping: "green", tip: "olive", spiny: "brown" },
    phen: (A, B) => (A ? "piping" : B ? "tip" : "spiny"),
    why: (A, B) => (A ? "A_ נותן Piping בלי קשר לגן B." : B ? "aa, ו־B_ נותן Spiny tip." : "aabb: Spiny.")
  },
  rat: {
    name: "חולדות · A, B ו־C", order: ["black", "gray", "brown", "yellow", "albino"],
    labels: { black: "שחור", gray: "אפור", brown: "חום", yellow: "צהוב", albino: "לבקן" },
    colors: { black: "black", gray: "gray", brown: "brown", yellow: "yellow", albino: "albino" },
    phen: (A, B, C = true) => (!C ? "albino" : A ? (B ? "black" : "gray") : (B ? "brown" : "yellow")),
    why: (A, B, C = true) => (!C ? "cc: אין פיגמנט בכלל, ולכן לבקן בלי קשר ל־A ול־B." : `C_ מאפשר צבע, ואז ${A ? "A_" : "aa"} ${B ? "B_" : "bb"} נותן ${A ? (B ? "שחור" : "אפור") : (B ? "חום" : "צהוב")}.`)
  }
};
const CRIT = { 1: 3.841, 2: 5.991, 3: 7.815, 4: 9.488 };
const GAMETES = [[1, 1], [1, 0], [0, 1], [0, 0]];
const gameteName = ([A, B]) => (A ? "A" : "a") + (B ? "B" : "b");

function Dihybrid({ rules = ["recessive"], labels = {}, observed, cGene }) {
  const [ruleId, setRuleId] = useState(rules[0]);
  const [picked, setPicked] = useState([0, 0]);
  const [focus, setFocus] = useState(null);
  const [hasC, setHasC] = useState(true);
  const base = RULES[ruleId] || RULES.recessive;
  const rule = { ...base, labels: { ...base.labels, ...(labels[ruleId] || {}) } };
  const isRat = ruleId === "rat";
  const C = isRat ? hasC : true;

  const cells = GAMETES.map(m => GAMETES.map(f => {
    const A = m[0] || f[0], B = m[1] || f[1];
    const g = [m[0] + f[0], m[1] + f[1]];
    const geno = (g[0] === 2 ? "AA" : g[0] === 1 ? "Aa" : "aa") + (g[1] === 2 ? "BB" : g[1] === 1 ? "Bb" : "bb");
    const key = rule.phen(!!A, !!B, C);
    return { geno, key, A: !!A, B: !!B };
  }));
  const counts = {};
  cells.flat().forEach(c => { counts[c.key] = (counts[c.key] || 0) + 1; });
  const parts = rule.order.map(k => ({ key: k, label: rule.labels[k], p: (counts[k] || 0) / 16, color: rule.colors[k] }));
  const sel = cells[picked[0]][picked[1]];

  let fit = null;
  if (observed) {
    const obsLabels = Object.keys(observed);
    const modelLabels = parts.filter(x => x.p > 0).map(x => x.label);
    const same = obsLabels.length === modelLabels.length && obsLabels.every(l => modelLabels.includes(l));
    if (same) {
      const N = obsLabels.reduce((s, l) => s + observed[l], 0);
      const rows = parts.filter(x => x.p > 0).map(x => {
        const O = observed[x.label], E = N * x.p;
        return { label: x.label, O, E, chi: (O - E) ** 2 / E };
      });
      const chi = rows.reduce((s, r) => s + r.chi, 0);
      const df = rows.length - 1;
      fit = { rows, chi, df, crit: CRIT[df], ok: chi < CRIT[df] };
    } else fit = { mismatch: modelLabels };
  }

  return (
    <>
      <div className="glab-controls">
        {rules.length > 1 && <Seg label="הכלל" value={ruleId} onChange={(v) => { setRuleId(v); setFocus(null); }}
          options={rules.map(r => ({ value: r, label: RULES[r]?.name || r }))} />}
        {isRat && cGene !== false && <Seg label="גן C" value={hasC} onChange={setHasC}
          options={[{ value: true, label: "C_ · יש פיגמנט" }, { value: false, label: "cc · אין פיגמנט" }]} />}
      </div>
      <p className="glab-cross"><Ltr>{isRat ? (hasC ? "C_ AaBb × C_ AaBb" : "cc AaBb × cc AaBb") : "AaBb × AaBb"}</Ltr> · לחצי על משבצת</p>
      <div className="glab-punnett" dir="ltr" style={{ "--cols": 4 }}>
        <span className="glab-corner">♀ \ ♂</span>
        {GAMETES.map((g, i) => <span key={`t${i}`} className="glab-gamete">{gameteName(g)}</span>)}
        {cells.map((row, r) => (
          <React.Fragment key={r}>
            <span className="glab-gamete">{gameteName(GAMETES[r])}</span>
            {row.map((c, f) => {
              const bg = rule.colors[c.key];
              const on = picked[0] === r && picked[1] === f;
              return (
                <button key={f} type="button" className={`glab-cell${on ? " is-picked" : ""}${focus && focus !== c.key ? " is-dim" : ""}`}
                  style={{ background: color(bg), color: ink(bg) }} onClick={() => setPicked([r, f])}
                  aria-label={`${c.geno}: ${rule.labels[c.key]}`}>
                  {c.geno}
                </button>
              );
            })}
          </React.Fragment>
        ))}
      </div>
      <Note><Ltr>{sel.geno}</Ltr> ← <strong><Rich text={rule.labels[sel.key]} /></strong>. <Rich text={rule.why(sel.A, sel.B, C)} /></Note>
      <RatioLine parts={parts} />
      <Bar parts={parts} onFocus={setFocus} focus={focus} />
      {isRat && <Note>בהכלאה <Ltr>CcAaBb × CcAaBb</Ltr>: ¾ מהצאצאים <Ltr>C_</Ltr> ומתחלקים 9:3:3:1, ו־¼ הם <Ltr>cc</Ltr> לבקנים. יחד: <strong>27 שחור : 9 אפור : 9 חום : 3 צהוב : 16 לבקן</strong> (מתוך 64).</Note>}
      {fit && (fit.mismatch ? (
        <Note tone="warn">המודל הזה נותן מחלקות אחרות ({fit.mismatch.join(", ")}), ולא את שתי המחלקות שנצפו. הוא לא מתאים לנתונים.</Note>
      ) : (
        <div className="glab-fit">
          <table>
            <thead><tr><th>פנוטיפ</th><th>נצפה (O)</th><th>צפוי (E)</th><th>(O−E)²/E</th></tr></thead>
            <tbody>{fit.rows.map(r => <tr key={r.label}><th>{r.label}</th><td>{r.O}</td><td>{r.E.toFixed(1)}</td><td>{r.chi.toFixed(2)}</td></tr>)}</tbody>
          </table>
          <Note tone={fit.ok ? "good" : "warn"}>χ² = <strong>{fit.chi.toFixed(2)}</strong> {fit.ok ? "<" : ">"} {fit.crit} (דרגות חופש: {fit.df}). {fit.ok ? "אין סיבה לדחות את המודל: הוא מתאים לנתונים." : "דוחים את המודל: הוא לא מתאים לנתונים."}</Note>
        </div>
      ))}
    </>
  );
}

/* ---------------------------------------------------------------- punnett (data-driven) */

function Punnett({ parents, side = [], top = [], cells = [], colors = {}, lethalLabel = "רק השורדים" }) {
  const [survivors, setSurvivors] = useState(false);
  const [picked, setPicked] = useState(null);
  const hasLethal = cells.flat().some(c => c.lethal);
  const live = cells.flat().filter(c => !(survivors && c.lethal));
  const order = [];
  cells.flat().forEach(c => { if (!order.includes(c.p)) order.push(c.p); });
  const parts = order.map(p => ({ key: p, label: p, color: colors[p] || "gray", p: live.filter(c => c.p === p).length / (live.length || 1) }));
  const sel = picked && cells[picked[0]][picked[1]];
  return (
    <>
      {hasLethal && (
        <div className="glab-controls">
          <Seg label="סופרים" value={survivors} onChange={setSurvivors}
            options={[{ value: false, label: "את כל הזיגוטות" }, { value: true, label: lethalLabel }]} />
        </div>
      )}
      {parents && <p className="glab-cross"><Ltr>{parents}</Ltr> · לחצי על משבצת</p>}
      <div className="glab-punnett glab-punnett--wide" dir="ltr" style={{ "--cols": top.length }}>
        <span className="glab-corner">♀ \ ♂</span>
        {top.map((g, i) => <span key={`t${i}`} className="glab-gamete">{g}</span>)}
        {cells.map((row, r) => (
          <React.Fragment key={r}>
            <span className="glab-gamete">{side[r]}</span>
            {row.map((c, f) => {
              const dead = survivors && c.lethal;
              const bg = dead ? "dead" : colors[c.p] || "gray";
              const on = picked && picked[0] === r && picked[1] === f;
              return (
                <button key={f} type="button" className={`glab-cell glab-cell--tall${dead ? " is-dead" : ""}${on ? " is-picked" : ""}`}
                  style={{ background: color(bg), color: ink(bg) }} onClick={() => setPicked([r, f])}>
                  <b>{c.g}</b><small dir="rtl">{dead ? "✕ מת" : c.p}</small>
                </button>
              );
            })}
          </React.Fragment>
        ))}
      </div>
      {sel && <Note><Ltr>{sel.g}</Ltr>: <Rich text={sel.why || sel.p} /></Note>}
      <RatioLine parts={parts} />
      <Bar parts={parts} />
    </>
  );
}

/* ---------------------------------------------------------------- sex-linked crosses */

function SexCross({ system = "XY", alleles = { D: "⁺", d: "ʷ" }, phen = { D: "אדום", d: "לבן" },
  colors = { D: "red", d: "white" }, presets = [], start }) {
  const XY = system === "XY";
  const chr = XY ? "X" : "Z";
  const other = XY ? "Y" : "W";
  const first = start || presets[0] || { homo: "DD", hetero: "d" };
  const [homo, setHomo] = useState(first.homo);
  const [hetero, setHetero] = useState(first.hetero);
  const [gen, setGen] = useState(0);
  const a = (x) => chr + alleles[x];
  const homoName = (g) => a(g[0]) + a(g[1]);
  const hetName = (x) => a(x) + other;
  const mother = XY ? homoName(homo) : hetName(hetero);
  const father = XY ? hetName(hetero) : homoName(homo);
  const momGam = XY ? [a(homo[0]), a(homo[1])] : [a(hetero), other];
  const dadGam = XY ? [a(hetero), other] : [a(homo[0]), a(homo[1])];
  const momAl = XY ? [homo[0], homo[1]] : [hetero, null];
  const dadAl = XY ? [hetero, null] : [homo[0], homo[1]];

  const kids = [];
  momAl.forEach((m, i) => dadAl.forEach((d, j) => {
    const al = [m, d].filter(Boolean).sort();
    const homoKid = al.length === 2;
    const female = XY ? homoKid : !homoKid;
    const p = al.includes("D") ? "D" : "d";
    const geno = homoKid ? homoName(al.join("")) : hetName(al[0]);
    kids.push({ r: i, c: j, geno, female, p, al: al.join("") });
  }));
  const bySex = (female) => {
    const set = kids.filter(k => k.female === female);
    return ["D", "d"].map(p => ({ key: p, label: phen[p], color: colors[p], p: set.filter(k => k.p === p).length / set.length }));
  };
  const daughters = bySex(true), sons = bySex(false);
  const homoKids = [...new Set(kids.filter(k => k.al.length === 2).map(k => k.al))];
  const hetKids = [...new Set(kids.filter(k => k.al.length === 1).map(k => k.al))];
  const canNext = homoKids.length === 1 && hetKids.length === 1;
  const canSwap = homo[0] === homo[1];
  const pOf = (g) => (g.includes("D") ? "D" : "d");
  const momP = XY ? pOf(homo) : hetero, dadP = XY ? hetero : pOf(homo);
  const sonsLikeMom = sons.find(s => s.key === momP).p === 1;
  const daughtersLikeDad = daughters.find(s => s.key === dadP).p === 1;
  const crisscross = momP !== dadP && sonsLikeMom && daughtersLikeDad;
  const genLabel = gen === 0 ? "P" : `F${gen}`;

  return (
    <>
      <div className="glab-controls">
        {presets.length > 1 && <Seg label="הכלאה" value={presets.findIndex(p => p.homo === homo && p.hetero === hetero)}
          onChange={(i) => { if (i >= 0) { setHomo(presets[i].homo); setHetero(presets[i].hetero); setGen(0); } }}
          options={presets.map((p, i) => ({ value: i, label: p.label }))} />}
        <Seg label={XY ? "האם ♀" : "האב ♂"} value={homo} onChange={(v) => { setHomo(v); setGen(0); }}
          options={["DD", "Dd", "dd"].map(g => ({ value: g, label: homoName(g), ltr: true }))} />
        <Seg label={XY ? "האב ♂" : "האם ♀"} value={hetero} onChange={(v) => { setHetero(v); setGen(0); }}
          options={["D", "d"].map(x => ({ value: x, label: hetName(x), ltr: true }))} />
      </div>
      <p className="glab-cross">דור {genLabel}: <Ltr>♀ {mother} × ♂ {father}</Ltr></p>
      <div className="glab-punnett glab-punnett--wide" dir="ltr" style={{ "--cols": 2 }}>
        <span className="glab-corner">♀ \ ♂</span>
        {dadGam.map((g, i) => <span key={i} className="glab-gamete">{g}</span>)}
        {[0, 1].map(r => (
          <React.Fragment key={r}>
            <span className="glab-gamete">{momGam[r]}</span>
            {[0, 1].map(c => {
              const k = kids.find(x => x.r === r && x.c === c);
              const bg = colors[k.p];
              return (
                <div key={c} className="glab-cell glab-cell--tall" style={{ background: color(bg), color: ink(bg) }}>
                  <b>{k.geno}</b><small dir="rtl">{k.female ? "♀ נקבה" : "♂ זכר"} · {phen[k.p]}</small>
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </div>
      <div className="glab-two">
        <Bar caption="♀ הבנות" parts={daughters} />
        <Bar caption="♂ הבנים" parts={sons} />
      </div>
      {crisscross && <Note tone="good"><strong>Criss-cross:</strong> הבנים נראים כמו האם, והבנות כמו האב. סימן מובהק לגן על כרומוזום {chr}.</Note>}
      {!crisscross && <Note>{XY ? "הבן מקבל את ה־X מהאם בלבד, ולכן הבנים מראים את האלל של האם. הבת מקבלת X מכל הורה." : "הבת מקבלת את ה־Z מהאב בלבד (ומהאם W), ולכן הבנות מראות את האלל של האב. הבן מקבל Z מכל הורה."}</Note>}
      <div className="glab-actions">
        <button type="button" disabled={!canNext} onClick={() => { setHomo(homoKids[0]); setHetero(hetKids[0]); setGen(gen + 1); }}>
          הכלאת F{gen + 1} × F{gen + 1} ←
        </button>
        <button type="button" disabled={!canSwap} onClick={() => { const h = homo[0]; setHomo(hetero + hetero); setHetero(h); setGen(0); }}>
          הכלאה הדדית ⇄
        </button>
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- generations */

const GENO = [0, 1, 2]; // DD, Dd, dd
const GAM = [[1, 0], [0.5, 0.5], [0, 1]];
function crossDist(m, f) {
  const pm = GAM[m], pf = GAM[f];
  return [pm[0] * pf[0], pm[0] * pf[1] + pm[1] * pf[0], pm[1] * pf[1]];
}
function nextGen(pop) {
  const marg = [0, 0, 0];
  pop.forEach(x => { marg[x.g] += x.p; });
  const out = {};
  GENO.forEach(m => GENO.forEach(f => {
    const w = marg[m] * marg[f];
    if (!w) return;
    crossDist(m, f).forEach((q, g) => { if (q) { const k = `${g},${m}`; out[k] = (out[k] || 0) + w * q; } });
  }));
  return Object.entries(out).map(([k, p]) => { const [g, m] = k.split(",").map(Number); return { g, m, p }; });
}
const MODES = {
  mendel: { name: "גן גרעיני רגיל", rule: "הפנוטיפ נקבע לפי הגנוטיפ של הפרט עצמו." },
  maternal: { name: "אפקט אימהי", rule: "הפנוטיפ נקבע לפי הגנוטיפ של **האם**, ולכן התוצאה \"מאחרת\" בדור אחד." },
  transient: { name: "אפקט אימהי בן־חלוף", rule: "בצעיר הפנוטיפ לפי הגנוטיפ של **האם**, ובבוגר לפי הגנוטיפ **שלו**." },
  cytoplasmic: { name: "תורשה ציטופלסמטית", rule: "הפנוטיפ נקבע לפי **הציטופלזמה (האברונים) של האם**, בכל הדורות. לאב אין השפעה." }
};

function Generations({ alleles = { D: "D", d: "d" }, sep = "", phen = { D: "ימני", d: "שמאלי" },
  colors = { D: "teal", d: "orange" }, modes = ["maternal"], mother = "dd", father = "DD",
  stages = ["צעיר", "בוגר"], depth = 3, cytoOnly = false }) {
  const idx = (s) => ({ DD: 0, Dd: 1, dd: 2 }[s] ?? 0);
  const [mode, setMode] = useState(modes[0]);
  const [m0, setM0] = useState(idx(mother));
  const [f0, setF0] = useState(idx(father));
  const gName = (g) => [alleles.D + sep + alleles.D, alleles.D + sep + alleles.d, alleles.d + sep + alleles.d][g];
  const pOfG = (g) => (g < 2 ? "D" : "d");
  const cyto = pOfG(m0);

  const gens = useMemo(() => {
    const list = [];
    let pop = crossDist(m0, f0).map((p, g) => ({ g, m: m0, p })).filter(x => x.p);
    for (let i = 1; i <= depth; i++) { list.push(pop); pop = nextGen(pop); }
    return list;
  }, [m0, f0, depth]);

  const phenParts = (pop, which) => {
    const acc = { D: 0, d: 0 };
    pop.forEach(x => {
      let p;
      if (mode === "mendel") p = pOfG(x.g);
      else if (mode === "maternal") p = pOfG(x.m);
      else if (mode === "transient") p = which === "young" ? pOfG(x.m) : pOfG(x.g);
      else p = cyto;
      acc[p] += x.p;
    });
    return ["D", "d"].map(k => ({ key: k, label: phen[k], color: colors[k], p: acc[k] }));
  };
  const genoText = (pop, key = "g") => {
    const marg = [0, 0, 0];
    pop.forEach(x => { marg[x[key]] += x.p; });
    const shown = GENO.filter(g => marg[g] > 1e-9);
    if (shown.length === 1) return gName(shown[0]);
    const ints = ratioInts(shown.map(g => marg[g]));
    return shown.map((g, i) => `${ints[i]} ${gName(g)}`).join(" : ");
  };
  const showGeno = !cytoOnly && mode !== "cytoplasmic";
  const parentLabel = (g) => (cytoOnly ? phen[pOfG(g)] : `${gName(g)} (${phen[pOfG(g)]})`);
  const parentOptions = cytoOnly ? [0, 2] : GENO;

  return (
    <>
      <div className="glab-controls">
        {modes.length > 1 && <Seg label="מנגנון" value={mode} onChange={setMode}
          options={modes.map(m => ({ value: m, label: MODES[m].name }))} />}
        <Seg label="האם ♀" value={m0} onChange={setM0}
          options={parentOptions.map(g => ({ value: g, label: cytoOnly ? phen[pOfG(g)] : gName(g), ltr: !cytoOnly }))} />
        <Seg label="האב ♂" value={f0} onChange={setF0}
          options={parentOptions.map(g => ({ value: g, label: cytoOnly ? phen[pOfG(g)] : gName(g), ltr: !cytoOnly }))} />
      </div>
      <Note><Rich text={MODES[mode].rule} /></Note>
      <div className="glab-gens">
        <div className="glab-gen">
          <span className="glab-gen-name">P</span>
          <div className="glab-gen-body">
            <p className="glab-gen-geno">♀ <Ltr>{parentLabel(m0)}</Ltr> × ♂ <Ltr>{parentLabel(f0)}</Ltr></p>
            <small>הורים מזנים טהורים</small>
          </div>
        </div>
        {gens.map((pop, i) => (
          <div className="glab-gen" key={i}>
            <span className="glab-gen-name">F{i + 1}</span>
            <div className="glab-gen-body">
              {showGeno && <p className="glab-gen-geno">גנוטיפים: <Ltr>{genoText(pop)}</Ltr>{(mode === "maternal" || mode === "transient") && <> · האמהות: <Ltr>{genoText(pop, "m")}</Ltr></>}</p>}
              {mode === "cytoplasmic" && <p className="glab-gen-geno">ציטופלזמה: מהאם של P ({phen[cyto]})</p>}
              {mode === "transient" ? (
                <div className="glab-two">
                  <Bar caption={stages[0]} parts={phenParts(pop, "young")} />
                  <Bar caption={stages[1]} parts={phenParts(pop, "adult")} />
                </div>
              ) : <Bar parts={phenParts(pop)} />}
            </div>
          </div>
        ))}
      </div>
      <div className="glab-actions">
        <button type="button" onClick={() => { setM0(f0); setF0(m0); }}>הכלאה הדדית ⇄</button>
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- cytoplasmic male sterility */

function Cms({ restorer = true }) {
  const [momCyto, setMomCyto] = useState("S");
  const [momG, setMomG] = useState(2);
  const [dadG, setDadG] = useState(restorer ? 0 : 2);
  const [rounds, setRounds] = useState(0);
  const names = ["RR", "Rr", "rr"];
  if (!restorer) {
    const sterileMom = momCyto === "S";
    const share = 1 - 0.5 ** (rounds + 1);
    return (
      <>
        <div className="glab-controls">
          <Seg label="מי האם?" value={momCyto} onChange={(v) => { setMomCyto(v); setRounds(0); }}
            options={[{ value: "S", label: "הצמח העקר (אבקה מהפורה)" }, { value: "N", label: "הצמח הפורה (אבקה נדירה מהעקר)" }]} />
        </div>
        <div className="glab-cms">
          <div className="glab-cms-plant">
            <span>ציטופלזמה של הצאצא</span>
            <b className={sterileMom ? "is-bad" : "is-good"}>{sterileMom ? "S · עקרה" : "N · תקינה"}</b>
            <small>מגיעה רק מהביצית</small>
          </div>
          <div className="glab-cms-plant">
            <span>גרעין: חלק הזן הפורה</span>
            <div className="glab-meter"><i style={{ width: `${(sterileMom ? share : 0.5) * 100}%` }} /></div>
            <small>{sterileMom ? `${(share * 100).toFixed(share > 0.99 ? 1 : 0)}% אחרי ${rounds === 0 ? "ההכלאה הראשונה" : `${rounds + 1} דורות`}` : "50%"}</small>
          </div>
          <div className="glab-cms-plant">
            <span>הצאצאים</span>
            <b className={sterileMom ? "is-bad" : "is-good"}>{sterileMom ? "עקרים" : "פוריים"}</b>
          </div>
        </div>
        <Note tone={sterileMom ? "warn" : "good"}>{sterileMom
          ? "כמעט כל הגרעין כבר מהזן הפורה, והצמח עדיין עקר. העקרות לא בגרעין: היא בציטופלזמה, שעוברת רק מהאם."
          : "כשהעקר משמש כאב, הוא תורם רק גרעין. הציטופלזמה מהאם הפורה, ולכן הצאצאים פוריים."}</Note>
        {sterileMom && (
          <div className="glab-actions">
            <button type="button" disabled={rounds >= 8} onClick={() => setRounds(r => r + 1)}>עוד דור של הכלאה חוזרת לאב פורה ←</button>
            <button type="button" onClick={() => setRounds(0)}>התחלה מחדש</button>
          </div>
        )}
      </>
    );
  }
  const dist = crossDist(momG, dadG);
  const fertileP = momCyto === "N" ? 1 : dist[0] + dist[1];
  const shown = GENO.filter(g => dist[g] > 0);
  const ints = ratioInts(shown.map(g => dist[g]));
  return (
    <>
      <div className="glab-controls">
        <Seg label="ציטופלזמת האם" value={momCyto} onChange={setMomCyto}
          options={[{ value: "S", label: "S · עקרה" }, { value: "N", label: "N · תקינה" }]} />
        <Seg label="גנוטיפ האם" value={momG} onChange={setMomG} options={GENO.map(g => ({ value: g, label: names[g], ltr: true }))} />
        <Seg label="גנוטיפ האב" value={dadG} onChange={setDadG} options={GENO.map(g => ({ value: g, label: names[g], ltr: true }))} />
      </div>
      <p className="glab-cross">צאצאים: ציטופלזמה <strong>{momCyto}</strong> (מהאם) · גרעין <Ltr>{shown.map((g, i) => `${ints[i]} ${names[g]}`).join(" : ")}</Ltr></p>
      <Bar parts={[{ key: "f", label: "פוריים", color: "green", p: fertileP }, { key: "s", label: "עקרים", color: "red", p: 1 - fertileP }]} />
      <Note>{momCyto === "N" ? "בציטופלזמה תקינה (N) כל הצאצאים פוריים, ולא משנה מה הגנוטיפ שלהם." : "בציטופלזמה עקרה (S), רק מי שקיבל לפחות אלל R אחד פורה: R משחזר פוריות. rr נשאר עקר."}</Note>
    </>
  );
}

/* ---------------------------------------------------------------- heteroplasmy */

function binom(n, p) { let k = 0; for (let i = 0; i < n; i++) if (Math.random() < p) k++; return k; }

function Heteroplasmy({ start = 40, threshold = 60 }) {
  const [pct, setPct] = useState(start);
  const [size, setSize] = useState(10);
  const [seed, setSeed] = useState(0);
  const eggs = useMemo(() => Array.from({ length: 8 }, () => binom(size, pct / 100) / size), [pct, size, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const affected = eggs.filter(x => x * 100 >= threshold).length;
  return (
    <>
      <div className="glab-controls">
        <label className="glab-slider">
          <span>mtDNA מוטנטי באם: <b>{pct}%</b></span>
          <input type="range" min="0" max="100" step="10" value={pct} onChange={(e) => setPct(Number(e.target.value))} />
        </label>
        <Seg label="צוואר בקבוק" value={size} onChange={setSize}
          options={[{ value: 10, label: "צר · 10 עותקים לביצית" }, { value: 100, label: "רחב · 100 עותקים" }]} />
      </div>
      <div className="glab-eggs">
        {eggs.map((x, i) => {
          const sick = x * 100 >= threshold;
          return (
            <div key={i} className={`glab-egg${sick ? " is-sick" : ""}`}>
              {size === 10
                ? <div className="glab-egg-dots">{Array.from({ length: 10 }, (_, j) => <i key={j} className={j < Math.round(x * 10) ? "bad" : ""} />)}</div>
                : <div className="glab-meter glab-meter--bad"><i style={{ width: `${x * 100}%` }} /></div>}
              <b>{Math.round(x * 100)}%</b>
              <small>{sick ? "מעל הסף" : "מתחת לסף"}</small>
            </div>
          );
        })}
      </div>
      <Note tone={affected ? "warn" : undefined}>{affected} מתוך 8 ביציות מעל סף הביטוי ({threshold}%). {size === 10
        ? "עם מעט עותקים לביצית, הדגימה האקראית מפזרת את הביציות רחוק מהאחוז של האם. כך אחים יוצאים שונים."
        : "עם הרבה עותקים, כל הביציות קרובות לאחוז של האם. הפיזור קטן."}</Note>
      <div className="glab-actions"><button type="button" onClick={() => setSeed(n => n + 1)}>יצירת ביציות חדשות ↻</button></div>
    </>
  );
}

/* ---------------------------------------------------------------- plastids (four o'clock) */

const BRANCH = { green: "ירוק", white: "לבן", varieg: "מגוון" };
function Plastids() {
  const [mom, setMom] = useState("varieg");
  const [dad, setDad] = useState("green");
  const [seed, setSeed] = useState(0);
  const kids = useMemo(() => Array.from({ length: 12 }, () => {
    if (mom !== "varieg") return mom;
    const r = Math.random();
    return r < 0.4 ? "green" : r < 0.7 ? "varieg" : "white";
  }), [mom, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <div className="glab-controls">
        <Seg label="הביצית מענף" value={mom} onChange={setMom} options={Object.entries(BRANCH).map(([v, l]) => ({ value: v, label: l }))} />
        <Seg label="האבקה מענף" value={dad} onChange={setDad} options={Object.entries(BRANCH).map(([v, l]) => ({ value: v, label: l }))} />
      </div>
      <div className="glab-seedlings">
        {kids.map((k, i) => <span key={i} className={`glab-seedling is-${k}`} title={BRANCH[k]} />)}
      </div>
      <p className="glab-cross">{["green", "varieg", "white"].filter(k => kids.includes(k)).map(k => `${kids.filter(x => x === k).length} ${{ green: "ירוקים", varieg: "מגוונים", white: "לבנים" }[k]}`).join(" · ")}</p>
      <Note>{mom === "green" ? "ביצית מענף ירוק מכילה רק פלסטידות תקינות: כל הנבטים ירוקים."
        : mom === "white" ? "ביצית מענף לבן מכילה רק פלסטידות בלי כלורופיל: כל הנבטים לבנים (ומתים מוקדם)."
          : "ביצית מענף מגוון מקבלת תערובת אקראית של פלסטידות: נבטים ירוקים, לבנים ומגוונים, ביחסים לא קבועים."}
        {" "}הענף של האבקה ({BRANCH[dad]}) <strong>לא משנה כלום</strong>: האבקה כמעט לא תורמת פלסטידות.</Note>
      {mom === "varieg" && <div className="glab-actions"><button type="button" onClick={() => setSeed(n => n + 1)}>זריעה מחדש ↻</button></div>}
    </>
  );
}

/* ---------------------------------------------------------------- nondisjunction */

const KARYO = {
  XX: ["נקבה תקינה", "good"], XY: ["זכר תקין", "good"], XXY: ["קליינפלטר · זכר עקר", "warn"],
  XO: ["טרנר · נקבה עקרה", "warn"], XXX: ["טריפל X · נקבה", "warn"], XYY: ["XYY · זכר", "warn"],
  YO: ["קטלני: אין X", "bad"]
};
const sortK = (s) => {
  const xs = (s.match(/X/g) || []).length, ys = (s.match(/Y/g) || []).length;
  return xs + ys === 0 ? "OO" : (xs ? "X".repeat(xs) : "") + (ys ? "Y".repeat(ys) : "") + (xs + ys === 1 ? "O" : "");
};
function Nondisjunction() {
  const [who, setWho] = useState("mom");
  const [when, setWhen] = useState("I");
  const [cell, setCell] = useState("X");
  const gam = who === "mom"
    ? { none: ["X", "X", "X", "X"], I: ["XX", "XX", "O", "O"], II: ["XX", "O", "X", "X"] }[when]
    : { none: ["X", "X", "Y", "Y"], I: ["XY", "XY", "O", "O"], II: cell === "X" ? ["XX", "O", "Y", "Y"] : ["X", "X", "YY", "O"] }[when];
  const partners = who === "mom" ? ["X", "Y"] : ["X"];
  const uniq = [...new Set(gam)];
  const outcomes = [];
  uniq.forEach(g => partners.forEach(p => {
    const k = sortK((g === "O" ? "" : g) + p);
    outcomes.push({ g, p, k });
  }));
  return (
    <>
      <div className="glab-controls">
        <Seg label="איפה התקלה?" value={who} onChange={setWho} options={[{ value: "mom", label: "באם (XX)" }, { value: "dad", label: "באב (XY)" }]} />
        <Seg label="מתי?" value={when} onChange={setWhen} options={[{ value: "none", label: "מיוזה תקינה" }, { value: "I", label: "מיוזה I" }, { value: "II", label: "מיוזה II" }]} />
        {who === "dad" && when === "II" && <Seg label="באיזה תא?" value={cell} onChange={setCell} options={[{ value: "X", label: "בתא עם X" }, { value: "Y", label: "בתא עם Y" }]} />}
      </div>
      <p className="glab-cross">ארבע הגמטות {who === "mom" ? "של האם" : "של האב"}:</p>
      <div className="glab-gametes">{gam.map((g, i) => <span key={i} className={g.length === 1 && g !== "O" ? "" : "is-odd"}><Ltr>{g}</Ltr></span>)}</div>
      <Note>{when === "none" ? "ההומולוגים נפרדים במיוזה I והכרומטידות במיוזה II: כל גמטה מקבלת כרומוזום מין אחד."
        : when === "I" ? `ההומולוגים (${who === "mom" ? "X ו־X" : "X ו־Y"}) לא נפרדים במיוזה I: חצי מהגמטות מקבלות את שניהם, וחצי בלי כרומוזום מין (O).`
          : "הכרומטידות האחיות לא נפרדות במיוזה II, רק באחד משני התאים: גמטה אחת עם שני עותקים, אחת בלי, ושתיים תקינות."}</Note>
      <p className="glab-cross">הפריה עם גמטה תקינה {who === "mom" ? "מהאב (X או Y)" : "מהאם (X)"}:</p>
      <div className="glab-outcomes">
        {outcomes.map((o, i) => {
          const [name, tone] = KARYO[o.k] || ["קטלני", "bad"];
          return (
            <div key={i} className={`glab-outcome is-${tone}`}>
              <small><Ltr>{o.g} + {o.p}</Ltr></small>
              <b><Ltr>{o.k}</Ltr></b>
              <span>{name}</span>
            </div>
          );
        })}
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- sex determination */

const KARYOTYPES = ["XX", "XY", "XXY", "XO", "XXX", "XYY"];
function SexDetermination() {
  const [k, setK] = useState("XXY");
  const [sets, setSets] = useState(2);
  const xs = (k.match(/X/g) || []).length;
  const hasY = k.includes("Y");
  const ratio = xs / sets;
  const fly = ratio >= 1 ? ["נקבה", "good"] : ratio <= 0.5 ? ["זכר", "good"] : ["אינטרסקס", "warn"];
  const human = hasY ? "זכר" : "נקבה";
  const syndrome = { XXY: "קליינפלטר", XO: "טרנר", XXX: "טריפל X", XYY: "XYY" }[k];
  return (
    <>
      <div className="glab-controls">
        <Seg label="קריוטיפ (כרומוזומי מין)" value={k} onChange={setK} options={KARYOTYPES.map(x => ({ value: x, label: x, ltr: true }))} />
        <Seg label="סטים של אוטוזומים (בזבוב)" value={sets} onChange={setSets} options={[{ value: 2, label: "2 · דיפלואיד" }, { value: 3, label: "3 · טריפלואיד" }]} />
      </div>
      <div className="glab-compare">
        <div className="glab-compare-card">
          <span>אדם</span>
          <b>{human}</b>
          <p>הכלל: <strong>יש Y?</strong> {hasY ? "כן, ולכן זכר." : "לא, ולכן נקבה."}{syndrome && ` (${syndrome})`}</p>
        </div>
        <div className={`glab-compare-card is-${fly[1]}`}>
          <span>דרוזופילה</span>
          <b>{fly[0]}</b>
          <p>הכלל: <strong>יחס X:A</strong> = {xs}:{sets} = {ratio.toFixed(2).replace(/\.00$/, "")}. {ratio >= 1 ? "1 ומעלה: נקבה." : ratio <= 0.5 ? "0.5 ומטה: זכר." : "בין 0.5 ל־1: אינטרסקס."} ה־Y לא קובע מין (רק פוריות זכרית).</p>
        </div>
      </div>
      {human !== fly[0] && <Note tone="warn">אותו קריוטיפ, מין שונה: באדם ה־Y קובע, ובזבוב היחס X:A.</Note>}
    </>
  );
}

/* ---------------------------------------------------------------- X inactivation (calico) */

const W_ = 44, H_ = 28;
function makeCoat() {
  const seeds = Array.from({ length: 24 }, () => ({ x: Math.random() * W_, y: Math.random() * H_, o: Math.random() < 0.5 }));
  const spots = Array.from({ length: 3 }, () => ({ x: Math.random() * W_, y: Math.random() * H_, r: 3.5 + Math.random() * 3.5 }));
  const grid = [];
  for (let y = 0; y < H_; y++) for (let x = 0; x < W_; x++) {
    let best = 0, bd = 1e9;
    seeds.forEach((s, i) => { const d = (s.x - x) ** 2 + (s.y - y) ** 2; if (d < bd) { bd = d; best = i; } });
    const white = spots.some(s => (s.x - x) ** 2 + (s.y - y) ** 2 < s.r ** 2);
    grid.push({ o: seeds[best].o, white });
  }
  return { seeds, grid };
}
function Mosaic() {
  const [stage, setStage] = useState(2);
  const [sex, setSex] = useState("f");
  const [spotting, setSpotting] = useState(true);
  const [coat, setCoat] = useState(makeCoat);
  const male = sex === "m";
  const fill = (o) => (male ? COLORS.orange : o ? COLORS.orange : COLORS.black);
  return (
    <>
      <div className="glab-controls">
        <Seg label="שלב" value={stage} onChange={setStage}
          options={[{ value: 0, label: "זיגוטה" }, { value: 1, label: "~24 תאים: השתקה" }, { value: 2, label: "חתול בוגר" }]} />
        <Seg label="הפרט" value={sex} onChange={setSex} options={[{ value: "f", label: "נקבה XᴼXᵒ" }, { value: "m", label: "זכר XᴼY" }]} />
        <Seg label="גן S (לבן)" value={spotting} onChange={setSpotting} options={[{ value: false, label: "ss · בלי לבן" }, { value: true, label: "S_ · כתמים לבנים" }]} />
      </div>
      <div className="glab-mosaic">
        {stage === 0 && <div className="glab-zygote"><span>{male ? "Xᴼ פעיל · Y" : "Xᴼ פעיל · Xᵒ פעיל"}</span></div>}
        {stage === 1 && (
          <div className="glab-founders">
            {coat.seeds.map((s, i) => <i key={i} style={{ background: fill(s.o) }} title={male ? "X יחיד פעיל" : s.o ? "Xᵒ מושתק → כתום" : "Xᴼ מושתק → שחור"} />)}
          </div>
        )}
        {stage === 2 && (
          <div className="glab-coat" style={{ gridTemplateColumns: `repeat(${W_}, 1fr)` }}>
            {coat.grid.map((c, i) => <i key={i} style={{ background: spotting && c.white ? "#fff" : fill(c.o) }} />)}
          </div>
        )}
      </div>
      <Note>{stage === 0 ? (male ? "לזכר יש X אחד בלבד, ולכן אין מה להשתיק: האלל היחיד שלו (כאן כתום) מתבטא בכל התאים." : "בזיגוטה שני ה־X פעילים. על אחד האלל לכתום (Xᴼ), ועל השני לשחור (Xᵒ).")
        : stage === 1 ? (male ? "בזכר אין השתקה: כל התאים כתומים." : "כל תא בוחר באקראי איזה X להשתיק (גופיף Barr). כתום = ה־X עם האלל לשחור הושתק.")
          : (male ? "זכר רגיל לא יכול להיות calico: יש לו רק אלל אחד לצבע." : "כל תא מוסר את הבחירה לכל צאצאיו, ולכן כל תא מייסד הופך לטלאי. אותו גנוטיפ, דגם שונה בכל פעם.")}</Note>
      <div className="glab-actions"><button type="button" onClick={() => setCoat(makeCoat())}>עובר חדש ↻</button></div>
    </>
  );
}

/* ---------------------------------------------------------------- Bombay */

const ABO = [["IᴬIᴬ", "A"], ["Iᴬi", "A"], ["IᴮIᴮ", "B"], ["Iᴮi", "B"], ["IᴬIᴮ", "AB"], ["ii", "O"]];
function Bombay() {
  const [abo, setAbo] = useState(1);
  const [h, setH] = useState("Hh");
  const hasH = h !== "hh";
  const real = ABO[abo][1];
  const shown = hasH ? real : "O";
  const antigens = hasH ? (real === "O" ? [] : real.split("")) : [];
  return (
    <>
      <div className="glab-controls">
        <Seg label="גן ABO" value={abo} onChange={setAbo} options={ABO.map(([g], i) => ({ value: i, label: g, ltr: true }))} />
        <Seg label="גן H" value={h} onChange={setH} options={["HH", "Hh", "hh"].map(x => ({ value: x, label: x, ltr: true }))} />
      </div>
      <div className="glab-path">
        <span className="is-on">חומר מקדים</span>
        <em>{hasH ? "H ✓" : "hh ✕"}</em>
        <span className={hasH ? "is-on" : "is-off"}>חומר H</span>
        <em>{real === "O" ? "ii" : `I${real === "AB" ? "ᴬ, Iᴮ" : real === "A" ? "ᴬ" : "ᴮ"}`}</em>
        <span className={antigens.length ? "is-on" : "is-off"}>{antigens.length ? `אנטיגן ${antigens.join(" + ")}` : "אין אנטיגן A/B"}</span>
      </div>
      <div className="glab-compare">
        <div className="glab-compare-card"><span>הגנוטיפ ב־ABO</span><b>{real}</b><p>זה מה שעובר לילדים.</p></div>
        <div className={`glab-compare-card${shown !== real ? " is-warn" : ""}`}><span>בבדיקת דם</span><b>{shown}</b><p>{hasH ? "יש חומר H, ולכן אנזימי ABO יכולים לעבוד." : "אין חומר H, ולכן אין על מה לבנות אנטיגן A או B."}</p></div>
      </div>
      {!hasH && real !== "O" && <Note tone="warn"><strong>פנוטיפ בומביי:</strong> נראה O, אבל נושא <Ltr>{ABO[abo][0]}</Ltr> ויכול להעביר אותו. כך שני הורים "O" יכולים ללדת ילד A או B.</Note>}
    </>
  );
}

/* ---------------------------------------------------------------- chi-square 2x2 */

function ChiSquare({ rows = ["שורה 1", "שורה 2"], cols = ["עמודה 1", "עמודה 2"], observed = [[10, 10], [10, 10]] }) {
  const [o, setO] = useState(observed);
  const rs = o.map(r => r[0] + r[1]);
  const cs = [o[0][0] + o[1][0], o[0][1] + o[1][1]];
  const N = rs[0] + rs[1];
  const E = o.map((r, i) => r.map((_, j) => (N ? (rs[i] * cs[j]) / N : 0)));
  const chi = o.reduce((s, r, i) => s + r.reduce((t, v, j) => t + (E[i][j] ? (v - E[i][j]) ** 2 / E[i][j] : 0), 0), 0);
  const reject = chi > 3.841;
  const set = (i, j, v) => setO(o.map((r, a) => r.map((x, b) => (a === i && b === j ? Math.max(0, Number(v) || 0) : x))));
  return (
    <>
      <p className="glab-cross">שני את המספרים הנצפים וראי איך משתנים הצפוי ו־χ².</p>
      <div className="glab-fit">
        <table>
          <thead><tr><th />{cols.map(c => <th key={c}>{c}</th>)}<th>סה״כ</th></tr></thead>
          <tbody>
            {o.map((r, i) => (
              <tr key={i}>
                <th>{rows[i]}</th>
                {r.map((v, j) => (
                  <td key={j}>
                    <input type="number" min="0" value={v} onChange={(e) => set(i, j, e.target.value)} aria-label={`${rows[i]}, ${cols[j]}`} />
                    <small>E = {E[i][j].toFixed(2)}</small>
                  </td>
                ))}
                <td>{rs[i]}</td>
              </tr>
            ))}
            <tr><th>סה״כ</th><td>{cs[0]}</td><td>{cs[1]}</td><td>{N}</td></tr>
          </tbody>
        </table>
      </div>
      <Note>E = (סך השורה × סך העמודה) / {N}. דרגות חופש: (2−1)(2−1) = 1, ערך קריטי 3.841.</Note>
      <Note tone={reject ? "good" : undefined}>χ² = <strong>{chi.toFixed(2)}</strong> {reject ? "> 3.841: דוחים את H₀. יש קשר בין המשתנים." : "≤ 3.841: לא דוחים את H₀. אין עדות לקשר."}</Note>
      <div className="glab-actions"><button type="button" onClick={() => setO(observed)}>חזרה לנתוני השאלה</button></div>
    </>
  );
}

/* ---------------------------------------------------------------- entry */

const WIDGETS = {
  dihybrid: Dihybrid, punnett: Punnett, sexcross: SexCross, generations: Generations, cms: Cms,
  heteroplasmy: Heteroplasmy, plastids: Plastids, nondisjunction: Nondisjunction,
  sexdetermination: SexDetermination, mosaic: Mosaic, bombay: Bombay, chisquare: ChiSquare,
  testcross: Link.Testcross, rf: Link.Rf, chiasma: Link.Chiasma,
  ...MAP_WIDGETS, ...ABERRATION_WIDGETS, ...GENOMICS_WIDGETS
};

export default function GeneticsLab({ block }) {
  const Widget = WIDGETS[block?.widget];
  if (!Widget) return null;
  const { type, widget, title, lead, ...props } = block;
  return (
    <section className="glab" dir="rtl" aria-label={title || "מודל אינטראקטיבי"}>
      <header className="glab-head">
        <span className="glab-kicker">נסי בעצמך</span>
        {title && <h4>{title}</h4>}
        {lead && <p><Rich text={lead} /></p>}
      </header>
      <Widget {...props} />
    </section>
  );
}
