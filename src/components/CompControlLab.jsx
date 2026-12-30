import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Slider, Check, Stats, Plot, C, range, rng } from "./labKit";
import { num } from "./CompPlane";

/* Control: the k-armed bandit, policy gradient, and SARSA.
   Every run is a simulation; the reward values are the ones used in the lecture's game. */

const ARMS = ["כחול", "אדום", "ירוק", "צהוב"];
const COLS = [C.blue, C.red, C.aqua, C.yellow];
/* the true action values in the three phases of the game */
const TRUE = [[50, 25, 30, 20], [15, 50, 30, 25], [15, 50, 30, 75]];
const phaseOf = t => (t < 40 ? 0 : t < 70 ? 1 : 2);
const BEST_TOTAL = 40 * 50 + 30 * 50 + 30 * 75;

function runBandit({ eps, mode, eta, q0, seed }) {
  const r = rng(seed), Q = [q0, q0, q0, q0], n = [0, 0, 0, 0], hist = [];
  let total = 0, good = 0;
  for (let t = 0; t < 100; t++) {
    const q = TRUE[phaseOf(t)];
    const best = q.indexOf(Math.max(...q));
    let a;
    if (r.u() < eps) a = Math.floor(r.u() * 4) % 4;
    else { const m = Math.max(...Q); a = Q.indexOf(m); }
    const R = Math.max(0, q[a] + 10 * r.n());
    n[a]++;
    Q[a] += (mode === "mean" ? 1 / n[a] : eta) * (R - Q[a]);
    total += R;
    if (a === best) good++;
    hist.push({ t, a, R, Q: [...Q], q });
  }
  return { hist, total, good };
}
export function Bandit() {
  const [eps, setEps] = useState(.15);
  const [mode, setMode] = useState("mean");
  const [eta, setEta] = useState(.5);
  const [q0, setQ0] = useState(0);
  const [seed, setSeed] = useState(3);
  const run = useMemo(() => runBandit({ eps, mode, eta, q0, seed }), [eps, mode, eta, q0, seed]);
  const share = run.total / BEST_TOTAL;
  return (
    <>
      <div className="glab-controls">
        <Slider label="כמה לחקור (ε)" value={eps} min={0} max={1} step={.05} onChange={setEps} show={eps.toFixed(2)} />
        <Seg label="איך מעריכים את ערך הפעולה" value={mode} onChange={setMode} options={[{ value: "mean", label: "ממוצע כל העבר" }, { value: "const", label: "קצב למידה קבוע" }]} />
        {mode === "const" && <Slider label="קצב הלמידה η" value={eta} min={.1} max={1} step={.1} onChange={setEta} show={eta.toFixed(1)} />}
        <Slider label="אתחול אופטימי Q₀" value={q0} min={0} max={100} step={10} onChange={setQ0} show={String(q0)} />
      </div>
      <div className="glab-actions"><button type="button" onClick={() => setSeed(seed + 1)}>לשחק שוב</button></div>
      <Plot height={220} x={[0, 100]} y={[0, 90]} xTicks={[0, 20, 40, 60, 80, 100]} yTicks={[0, 25, 50, 75]}
        xLabel="סיבוב" yLabel="ערך הפעולה" desc="הערך האמיתי של כל פעולה, והאומדן של הסוכן"
        marks={[{ x: 40 }, { x: 70 }]}
        series={[
          ...ARMS.map((name, i) => ({ name, color: COLS[i], pts: run.hist.map(h => [h.t, h.Q[i]]) })),
          ...ARMS.map((name, i) => ({ name: "", color: COLS[i], dash: true, thin: true, pts: run.hist.map(h => [h.t, h.q[i]]) }))
        ]} />
      <Plot height={150} x={[0, 100]} y={[-.6, 3.6]} xTicks={[0, 20, 40, 60, 80, 100]} yTicks={[0, 1, 2, 3]}
        xLabel="סיבוב" yLabel="הפעולה שנבחרה" desc="איזו פעולה נבחרה בכל סיבוב" legend={false}
        marks={[{ x: 40 }, { x: 70 }]}
        series={ARMS.map((name, i) => ({ name: "", color: COLS[i], dots: true, r: 3.6, pts: run.hist.filter(h => h.a === i).map(h => [h.t, h.a]) }))} />
      <p className="clab-legend">{ARMS.map((a, i) => <span key={a}><i style={{ background: COLS[i], borderRadius: 9, width: 10, height: 10 }} />{a}</span>)}</p>
      <Stats items={[
        ["סך הגמול", String(Math.round(run.total))],
        ["המקסימום האפשרי", String(BEST_TOTAL)],
        ["איזה חלק הושג", `${Math.round(share * 100)}%`, share > .85 ? "good" : share < .6 ? "warn" : undefined],
        ["פעולות אופטימליות", `${run.good}%`]
      ]} />
      <Note tone={share > .85 ? "good" : undefined}><Rich text={eps === 0
        ? "בלי חקירה הסוכן **נעול** על הפעולה שנראתה טובה בהתחלה, ולא מגלה לעולם שהחוקיות השתנתה בסיבוב 40."
        : eps > .7
          ? "חקירה כמעט בכל סיבוב: הסוכן אמנם מגלה את השינויים, אבל רוב הזמן הוא בוחר פעולות גרועות בכוונה."
          : q0 >= 50 && mode === "mean"
            ? "אתחול אופטימי גורם לסוכן לנסות את כל הפעולות בתחילת המשחק — זה עוזר בשלב הראשון, אבל לא פותר את השינויים בהמשך."
            : mode === "const"
              ? "קצב למידה קבוע נותן משקל גדול יותר לגמולים **אחרונים**, ולכן האומדן רודף אחרי השינויים בסביבה."
              : "ממוצע כל העבר הוא האומדן המושלם — אבל רק בסביבה סטציונרית. אחרי השינוי בסיבוב 40 הוא נגרר אחרי מאות גמולים ישנים."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- softmax over preferences */

const softmax = H => { const e = H.map(h => Math.exp(h)); const s = e.reduce((a, b) => a + b, 0); return e.map(v => v / s); };
export function SoftmaxLab() {
  const [H, setH] = useState([1, 4, 2]);
  const [shift, setShift] = useState(0);
  const [scale, setScale] = useState(1);
  const used = H.map(h => h * scale + shift), P = softmax(used);
  const names = ["פעולה 1", "פעולה 2", "פעולה 3"];
  return (
    <>
      <div className="glab-controls">
        {H.map((h, i) => <Slider key={i} label={`ההעדפה של ${names[i]}`} value={h} min={-3} max={6} step={.5} onChange={v => setH(H.map((x, j) => (j === i ? v : x)))} show={num(h)} />)}
      </div>
      <div className="glab-controls">
        <Seg label="להוסיף קבוע לכל ההעדפות" value={shift} onChange={setShift} options={[{ value: 0, label: "בלי" }, { value: 1, label: "‎+1" }, { value: 5, label: "‎+5" }]} />
        <Seg label="להכפיל את כולן בקבוע" value={scale} onChange={setScale} options={[{ value: 1, label: "×1" }, { value: 2, label: "×2" }, { value: .5, label: "×0.5" }]} />
      </div>
      <Plot height={200} x={[.4, 3.6]} y={[0, 1.05]} xTicks={[1, 2, 3]} yTicks={[0, .5, 1]}
        xLabel="פעולה" yLabel="הסתברות בחירה" desc="ההסתברויות שמתקבלות מה־softmax" legend={false}
        series={[{ name: "", color: C.orange, dots: true, r: 8, pts: P.map((p, i) => [i + 1, p]) },
          ...P.map((p, i) => ({ name: "", color: C.orange, pts: [[i + 1, 0], [i + 1, p]] }))]} />
      <Stats items={[
        ...P.map((p, i) => [names[i], p.toFixed(3)]),
        ["הסכום", P.reduce((a, b) => a + b, 0).toFixed(3), "good"]
      ]} />
      <Note tone={shift ? "good" : undefined}><Rich text={shift && scale === 1
        ? "הוספת קבוע לכל ההעדפות **לא שינתה כלום**: הגורם המשותף מצטמצם במונה ובמכנה."
        : scale !== 1
          ? "הכפלה בקבוע **כן** משנה: היא מחדדת את ההבדלים (פי 2) או מרככת אותם (חצי), בלי לשנות את הסדר."
          : "ההסתברויות תמיד חיוביות וסכומן 1, וגם לפעולה עם ההעדפה הנמוכה ביותר נשאר סיכוי להיבחר."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- one step of the policy gradient */

const PG0 = [2, -1, 0, -1];
export function PolicyGrad() {
  const [taken, setTaken] = useState(0);
  const [R, setR] = useState(15);
  const [eta, setEta] = useState(.1);
  const base = 40;
  const P = softmax(PG0);
  const dH = PG0.map((_, i) => eta * (R - base) * ((i === taken ? 1 : 0) - P[i]));
  const H1 = PG0.map((h, i) => h + dH[i]), P1 = softmax(H1);
  return (
    <>
      <div className="glab-controls">
        <Seg label="באיזו פעולה בחרנו" value={taken} onChange={setTaken} options={ARMS.map((a, i) => ({ value: i, label: a }))} />
        <Slider label="הגמול שהתקבל" value={R} min={0} max={80} step={5} onChange={setR} show={String(R)} />
        <Slider label="קצב הלמידה η" value={eta} min={.02} max={.3} step={.02} onChange={setEta} show={eta.toFixed(2)} />
      </div>
      <div style={{ overflowX: "auto" }}>
        <table className="alab-table clab-table" aria-label="עדכון ההעדפות">
          <thead><tr><th></th>{ARMS.map(a => <th key={a}>{a}</th>)}</tr></thead>
          <tbody>
            <tr><td>Hₜ(a)</td>{PG0.map((h, i) => <td key={i}>{num(h)}</td>)}</tr>
            <tr><td>πₜ(a)</td>{P.map((p, i) => <td key={i}>{p.toFixed(2)}</td>)}</tr>
            <tr><td>[Aₜ = a]</td>{ARMS.map((_, i) => <td key={i}>{i === taken ? 1 : 0}</td>)}</tr>
            <tr><td>[Aₜ = a] − πₜ(a)</td>{P.map((p, i) => <td key={i}>{num((i === taken ? 1 : 0) - p)}</td>)}</tr>
            <tr><td>ΔHₜ(a)</td>{dH.map((d, i) => <td key={i} className={Math.abs(d) > 1e-9 ? (d > 0 ? "is-ok" : "is-no") : undefined}>{num(d, 3)}</td>)}</tr>
            <tr><td>Hₜ₊₁(a)</td>{H1.map((h, i) => <td key={i}>{num(h, 3)}</td>)}</tr>
            <tr><td>πₜ₊₁(a)</td>{P1.map((p, i) => <td key={i}>{p.toFixed(2)}</td>)}</tr>
          </tbody>
        </table>
      </div>
      <Stats items={[
        ["הגמול הממוצע עד כה", String(base)],
        ["הגמול שהתקבל", String(R)],
        ["η(R − baseline)", num(eta * (R - base), 2), R > base ? "good" : "warn"],
        ["מה קרה לפעולה שנבחרה", R > base ? "ההעדפה שלה עלתה" : R < base ? "ההעדפה שלה ירדה" : "לא השתנתה"]
      ]} />
      <Note tone={R > base ? "good" : undefined}><Rich text={R > base
        ? "הגמול היה **גבוה** מהממוצע, ולכן ההעדפה לפעולה שנבחרה עלתה, וההעדפות לשאר ירדו."
        : R < base
          ? "הגמול היה **נמוך** מהממוצע, ולכן ההעדפה לפעולה שנבחרה ירדה — והשאר דווקא עלו, אף שלא נוסו."
          : "הגמול שווה בדיוק לממוצע, ולכן אין שום עדכון. ה־baseline הוא מה שהופך את ״טוב״ ל״טוב יותר מהרגיל״."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- SARSA on the mouse graph */

/* state: 0 = s0 (start), 1 = s1; terminal: 2 = s2 (mouse food), 3 = s3 (Kinder bueno) */
const MOVES = {
  0: { a: { to: 1, R: -1 }, b: { to: 2, R: 1 } },
  1: { c: { to: 0, R: -1 }, d: { to: 3, R: 10 } }
};
const KEYS = { 0: ["a", "b"], 1: ["c", "d"] };
const term = s => s === 2 || s === 3;
function greedy(Q, s, r, eps) {
  const ks = KEYS[s];
  if (r.u() < eps) return ks[r.u() < .5 ? 0 : 1];
  return Q[s][ks[0]] >= Q[s][ks[1]] ? ks[0] : ks[1];
}
function episode(Q, r, eps, eta, gamma) {
  const log = [];
  let s = 0, a = greedy(Q, s, r, eps);
  for (let g = 0; g < 40; g++) {
    const { to, R } = MOVES[s][a];
    if (term(to)) {
      const d = R - Q[s][a];
      log.push({ s, a, R, to, a2: "—", q: Q[s][a], q2: 0, d: eta * d });
      Q[s][a] += eta * d;
      break;
    }
    const a2 = greedy(Q, to, r, eps), d = R + gamma * Q[to][a2] - Q[s][a];
    log.push({ s, a, R, to, a2, q: Q[s][a], q2: Q[to][a2], d: eta * d });
    Q[s][a] += eta * d;
    s = to; a = a2;
  }
  return log;
}
const freshQ = () => ({ 0: { a: 0, b: 0 }, 1: { c: 0, d: 0 } });
export function Sarsa() {
  const [eps, setEps] = useState(.2);
  const [runs, setRuns] = useState(0);
  const [seed, setSeed] = useState(5);
  const { Q, log } = useMemo(() => {
    const r = rng(seed), Q = freshQ();
    let log = [];
    for (let i = 0; i < runs; i++) log = episode(Q, r, eps, .5, 1);
    return { Q, log };
  }, [runs, eps, seed]);
  const name = { 0: "s₀", 1: "s₁", 2: "s₂", 3: "s₃" };
  const pick = s => (Q[s][KEYS[s][0]] >= Q[s][KEYS[s][1]] ? KEYS[s][0] : KEYS[s][1]);
  const good = runs > 0 && pick(0) === "a" && pick(1) === "d";
  return (
    <>
      <div className="glab-controls">
        <Slider label="כמה לחקור (ε)" value={eps} min={0} max={.6} step={.05} onChange={v => { setEps(v); setRuns(0); }} show={eps.toFixed(2)} />
      </div>
      <div className="glab-actions">
        <button type="button" onClick={() => setRuns(runs + 1)}>אפיזודה אחת</button>
        <button type="button" onClick={() => setRuns(runs + 50)}>חמישים אפיזודות</button>
        <button type="button" disabled={!runs} onClick={() => { setRuns(0); setSeed(seed + 1); }}>מהתחלה</button>
      </div>
      <figure className="clab-wide" dir="ltr">
        <svg viewBox="0 0 400 210" role="img" aria-label="גרף המעברים של העכבר, עם ערכי הפעולות">
          <path d="M72,120 L150,76" stroke="#9fb3aa" strokeWidth="2" fill="none" />
          <path d="M66,146 L146,172" stroke="#9fb3aa" strokeWidth="2" fill="none" />
          <path d="M194,70 L264,70" stroke="#9fb3aa" strokeWidth="2" fill="none" />
          <path d="M156,92 Q120,128 76,134" stroke="#c8d6cf" strokeWidth="2" fill="none" strokeDasharray="5 4" />
          <circle cx={50} cy={134} r="22" fill="#fff" stroke="#9fb3aa" strokeWidth="2" />
          <circle cx={172} cy={70} r="22" fill="#fff" stroke="#9fb3aa" strokeWidth="2" />
          <rect x={268} y={52} width={44} height={36} rx="5" fill="#fdeee4" stroke="#d9541a" strokeWidth="2" />
          <rect x={150} y={158} width={44} height={36} rx="5" fill="#eef5fd" stroke="#257de0" strokeWidth="2" />
          <text x={50} y={139} textAnchor="middle" className="glab-tick">s0</text>
          <text x={172} y={75} textAnchor="middle" className="glab-tick">s1</text>
          <text x={290} y={70} textAnchor="middle" className="glab-tick">s3</text>
          <text x={172} y={180} textAnchor="middle" className="glab-tick">s2</text>
          <text x={320} y={74} className="glab-tick">Kinder</text>
          <text x={202} y={180} className="glab-tick">food</text>
          <text x={84} y={86} className="glab-mark">{`a: R=-1, Q=${num(Q[0].a)}`}</text>
          <text x={16} y={186} className="glab-mark">{`b: R=1, Q=${num(Q[0].b)}`}</text>
          <text x={198} y={40} className="glab-mark">{`d: R=10, Q=${num(Q[1].d)}`}</text>
          <text x={96} y={116} className="glab-mark">{`c: R=-1, Q=${num(Q[1].c)}`}</text>
        </svg>
      </figure>
      <div style={{ overflowX: "auto" }}>
        <table className="alab-table clab-table" aria-label="האפיזודה האחרונה">
          <thead><tr><th>S</th><th>A</th><th>R</th><th>S′</th><th>A′</th><th>Q(S,A)</th><th>Q(S′,A′)</th><th>ΔQ</th></tr></thead>
          <tbody>
            {log.map((r, i) => (
              <tr key={i}><td>{name[r.s]}</td><td>{r.a}</td><td>{r.R}</td><td>{name[r.to]}</td><td>{r.a2}</td><td>{num(r.q)}</td><td>{r.a2 === "—" ? "—" : num(r.q2)}</td><td>{num(r.d)}</td></tr>
            ))}
            {!log.length && <tr><td colSpan="8">כל ערכי הפעולות מאותחלים לאפס.</td></tr>}
          </tbody>
        </table>
      </div>
      <Stats items={[
        ["אפיזודות שרצו", String(runs)],
        ["הפעולה המועדפת ב־s₀", runs ? pick(0) : "—", good ? "good" : undefined],
        ["הפעולה המועדפת ב־s₁", runs ? pick(1) : "—", good ? "good" : undefined],
        ["הגמול לאורך המסלול המועדף", runs ? (pick(0) === "a" ? "9" : "1") : "—", good ? "good" : "warn"]
      ]} />
      <Note tone={good ? "good" : runs > 20 ? "warn" : undefined}><Rich text={!runs
        ? "כל ערכי הפעולות אפס. לחצי ״אפיזודה אחת״ וראי אילו עדכונים מתרחשים, ומתי."
        : good
          ? "העכבר למד את המסלול הארוך: לוותר על גמול של 1 עכשיו, כדי לקבל 10 אחר כך. **סך הגמול 9 במקום 1**."
          : eps < .05
            ? "בלי חקירה הסוכן נועל את עצמו על הפעולה שנראתה טובה בהתחלה — הגמול המיידי — ולא מגלה את הקינדר בואנו לעולם."
            : "עוד לא התכנס. הערך של הקינדר בואנו צריך קודם לחלחל מ־s₁ אל הפעולה a ב־s₀, וזה דורש שהסוכן יבחר ב־a מדי פעם."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- SARSA on the two-by-two lab grid */

/* s1 start (top left), s2 top right, s3 bottom left, s4 goal (bottom right). Step reward -2, goal +20. */
const GRID = {
  s1: { DOWN: ["s3", -2], RIGHT: ["s2", -2] },
  s2: { DOWN: ["s4", 20], LEFT: ["s1", -2] },
  s3: { UP: ["s1", -2], RIGHT: ["s4", 20] }
};
const Q0 = { s1: { DOWN: 1.6, RIGHT: 0.8 }, s2: { DOWN: 4.3, LEFT: 2.4 }, s3: { UP: 3.2, RIGHT: 2.1 } };
const ORDER = ["UP", "DOWN", "LEFT", "RIGHT"];
const bestIn = (Q, s) => Object.keys(GRID[s]).reduce((a, k) => (Q[s][k] > Q[s][a] ? k : a), Object.keys(GRID[s])[0]);
export function SarsaGrid() {
  const [n, setN] = useState(0);
  const rows = useMemo(() => {
    const Q = JSON.parse(JSON.stringify(Q0)), out = [];
    let s = "s1", a = bestIn(Q, s);
    for (let i = 0; i < 8; i++) {
      const [s2, R] = GRID[s][a];
      if (s2 === "s4") {
        const d = R - Q[s][a];
        out.push({ s, a, R, s2, a2: "—", q: Q[s][a], q2: 0, d, nq: Q[s][a] + d, Q: JSON.parse(JSON.stringify(Q)) });
        Q[s][a] += d;
        out[out.length - 1].Q = JSON.parse(JSON.stringify(Q));
        break;
      }
      const a2 = bestIn(Q, s2), d = R + Q[s2][a2] - Q[s][a];
      const before = Q[s][a];
      Q[s][a] += d;
      out.push({ s, a, R, s2, a2, q: before, q2: Q[s2][a2], d, nq: Q[s][a], Q: JSON.parse(JSON.stringify(Q)) });
      s = s2; a = a2;
    }
    return out;
  }, []);
  const show = rows.slice(0, n), Q = n ? rows[n - 1].Q : Q0, at = n ? rows[n - 1].s2 : "s1";
  const cell = { s1: [8, 8], s2: [110, 8], s3: [8, 86], s4: [110, 86] };
  return (
    <>
      <div className="glab-actions">
        <button type="button" disabled={n >= rows.length} onClick={() => setN(n + 1)}>הצעד הבא</button>
        <button type="button" disabled={!n} onClick={() => setN(0)}>מהתחלה</button>
      </div>
      <figure className="clab-wide" dir="ltr">
        <svg viewBox="0 0 220 180" role="img" aria-label="רשת שני על שני, עם ערכי הפעולות בכל חדר">
          {Object.entries(cell).map(([k, [x, y]]) => (
            <g key={k}>
              <rect x={x} y={y} width="100" height="76" rx="4" fill={k === "s4" ? "#eaf7ef" : at === k ? "#fdeee4" : "#fff"} stroke={at === k ? "#d9541a" : "#9fb3aa"} strokeWidth="2" />
              <text x={x + 50} y={y + 20} textAnchor="middle" className="glab-tick">{k}</text>
              {k !== "s4" && Object.keys(GRID[k]).map((act, i) => (
                <text key={act} x={x + 50} y={y + 38 + i * 16} textAnchor="middle" className="glab-mark">{`${act}: ${num(Q[k][act])}`}</text>
              ))}
              {k === "s4" && <text x={x + 50} y={y + 44} textAnchor="middle" className="glab-mark">Goal +20</text>}
            </g>
          ))}
          <text x={110} y={176} textAnchor="middle" className="glab-tick">step reward = -2, eta = 1, gamma = 1</text>
        </svg>
      </figure>
      <div style={{ overflowX: "auto" }}>
        <table className="alab-table clab-table" aria-label="טבלת העדכונים">
          <thead><tr><th>S</th><th>A</th><th>R</th><th>S′</th><th>A′</th><th>Q(S,A)</th><th>Q(S′,A′)</th><th>ΔQ</th><th>Q חדש</th></tr></thead>
          <tbody>
            {show.map((r, i) => (
              <tr key={i}><td>{r.s}</td><td>{r.a}</td><td>{r.R}</td><td>{r.s2}</td><td>{r.a2}</td><td>{num(r.q)}</td><td>{r.a2 === "—" ? "—" : num(r.q2)}</td><td>{num(r.d)}</td><td>{num(r.nq)}</td></tr>
            ))}
            {!show.length && <tr><td colSpan="9">הרובוט מתחיל ב־s₁, במדיניות חמדנית.</td></tr>}
          </tbody>
        </table>
      </div>
      <Note tone={n === rows.length ? "good" : undefined}><Rich text={n === 0
        ? "המדיניות חמדנית, ולכן בכל מצב הרובוט בוחר בפעולה עם הערך הגבוה ביותר. ב־s₁ זה DOWN, כי $1.6>0.8$."
        : n === 1
          ? "העדכון הראשון מוריד את $Q(s_1,\\text{DOWN})$ מ־1.6 ל־1.2: הצעד עלה 2−, והמצב שאליו הגענו שווה 3.2 בלבד."
          : n === 2
            ? "עכשיו $Q(s_3,\\text{UP})$ צונח ל־0.8−. עם $\\eta=1$ העדכונים ענקיים: הערך החדש **מחליף** לגמרי את הישן."
            : n === 3
              ? "כיוון ש־UP כבר לא משתלם ב־s₃, הרובוט יבחר שם ב־RIGHT — והפעם הוא יגיע ליעד."
              : "הגעה ליעד: הגמול 20 נכנס ישירות ל־$Q(s_3,\\text{RIGHT})$, כי $s_4$ הוא מצב סופי."} /></Note>
    </>
  );
}


export const CONTROL_WIDGETS = { bandit: Bandit, sarsagrid: SarsaGrid, softmaxlab: SoftmaxLab, policygrad: PolicyGrad, sarsa: Sarsa };
export default CONTROL_WIDGETS;
