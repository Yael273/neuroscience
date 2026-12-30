import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Slider, Check, Stats, Plot, C, range, rng } from "./labKit";
import { num } from "./CompPlane";

/* Reward prediction: the Rescorla-Wagner rule and TD(0).
   Every run here is a simulation of the rule itself, with the numbers from the lecture. */

/* ---------------------------------------------------------------- Rescorla-Wagner, six classic designs */

const SCEN = {
  acq: { label: "רכישה", k: 1, n: 100, stim: () => [1, 0], rew: () => 1, split: null },
  ext: { label: "רכישה והכחדה", k: 1, n: 120, stim: () => [1, 0], rew: t => (t < 60 ? 1 : 0), split: 60 },
  partial: { label: "חיזוק חלקי", k: 1, n: 120, stim: () => [1, 0], rew: (t, r, p) => (r.u() < p ? 1 : 0), split: null },
  block: { label: "חסימה", k: 2, n: 120, stim: t => (t < 60 ? [1, 0] : [1, 1]), rew: () => 1, split: 60 },
  over: { label: "הצללה", k: 2, n: 100, stim: () => [1, 1], rew: () => 1, split: null },
  inhib: { label: "התניה אינהיבטורית", k: 2, n: 140, stim: t => (t < 60 ? [1, 0] : [1, 1]), rew: t => (t < 60 ? 1 : 0), split: 60 }
};
function runRw(key, eta, p) {
  const s = SCEN[key], r = rng(11), w = [0, 0], out = [];
  for (let t = 0; t < s.n; t++) {
    const x = s.stim(t), R = s.rew(t, r, p), V = w[0] * x[0] + w[1] * x[1], d = R - V;
    out.push({ t, x, R, V, d, w: [...w] });
    for (let i = 0; i < 2; i++) w[i] += eta * d * x[i];
  }
  return { out, w };
}
export function Rw({ start = "acq" }) {
  const [key, setKey] = useState(start);
  const [eta, setEta] = useState(.2);
  const [p, setP] = useState(.5);
  const s = SCEN[key];
  const { out, w } = useMemo(() => runRw(key, eta, p), [key, eta, p]);
  const two = s.k === 2;
  const marks = s.split ? [{ x: s.split, label: "שינוי בתנאי הניסוי" }] : [];
  const lo = key === "inhib" ? -.8 : 0, hi = 1.25;
  return (
    <>
      <div className="glab-controls">
        <Seg label="הניסוי" value={key} onChange={setKey} options={Object.entries(SCEN).map(([value, v]) => ({ value, label: v.label }))} />
        <Slider label="קצב הלמידה η" value={eta} min={.05} max={.5} step={.05} onChange={setEta} show={eta.toFixed(2)} />
        {key === "partial" && <Slider label="ההסתברות לגמול" value={p} min={.1} max={.9} step={.1} onChange={setP} show={`${Math.round(p * 100)}%`} />}
      </div>
      <Plot height={190} x={[0, s.n]} y={[-.2, 1.25]} xTicks={range(0, s.n, 4).map(Math.round)} yTicks={[0, .5, 1]}
        xLabel="צעד ניסוי" yLabel="הגמול" desc="הגמול בכל צעד ניסוי" legend={two} marks={marks}
        series={[
          { name: "הגמול R", color: C.gray, thin: true, pts: out.map(o => [o.t, o.R]) },
          ...(two ? [{ name: "גירוי 1", color: C.orange, thin: true, pts: out.map(o => [o.t, o.x[0] * 1.15]) }, { name: "גירוי 2", color: C.blue, thin: true, pts: out.map(o => [o.t, o.x[1] * 1.1]) }] : [])
        ]} />
      <Plot height={220} x={[0, s.n]} y={[lo, hi]} xTicks={range(0, s.n, 4).map(Math.round)} yTicks={lo < 0 ? [-.5, 0, .5, 1] : [0, .5, 1]}
        xLabel="צעד ניסוי" yLabel="משקל" desc="המשקלים לאורך הלמידה" marks={marks}
        series={[
          { name: "משקל של גירוי 1", color: C.orange, pts: out.map(o => [o.t, o.w[0]]) },
          ...(two ? [{ name: "משקל של גירוי 2", color: C.blue, pts: out.map(o => [o.t, o.w[1]]) }] : []),
          { name: "הניבוי V", color: C.aqua, dash: true, pts: out.map(o => [o.t, o.V]) }
        ]} />
      <Plot height={160} x={[0, s.n]} y={[-1.15, 1.15]} xTicks={range(0, s.n, 4).map(Math.round)} yTicks={[-1, 0, 1]}
        xLabel="צעד ניסוי" yLabel="שגיאת הניבוי" desc="שגיאת הניבוי דלתא" legend={false} marks={marks}
        series={[{ name: "δ", color: C.red, pts: out.map(o => [o.t, o.d]) }]} />
      <Stats items={[
        ["משקל סופי של גירוי 1", num(w[0])],
        ...(two ? [["משקל סופי של גירוי 2", num(w[1]), key === "block" && Math.abs(w[1]) < .02 ? "good" : undefined]] : []),
        ["הניבוי בסוף", num(out[out.length - 1].V)],
        ["הגמול הממוצע", num(out.reduce((a, o) => a + o.R, 0) / out.length)]
      ]} />
      <Note><Rich text={{
        acq: "המשקל מטפס אל הגמול ועוצר שם. **הצעד קטן ככל שהניבוי מתקרב לגמול**, כי הצעד פרופורציוני ל־δ. זו העקומה הקמורה שרואים גם בנתוני פבלוב.",
        ext: "כשהגמול נפסק, δ הופכת לשלילית והמשקל יורד באותה צורה בדיוק. אותו כלל מייצר גם רכישה וגם הכחדה.",
        partial: "הגמול ניתן רק בחלק מהפעמים, ולכן המשקל **מתנודד סביב תוחלת הגמול** ולא מתייצב עליה. הוא מתכנס רק בממוצע.",
        block: "בשלב הראשון גירוי 1 לומד את כל הגמול. כשגירוי 2 מצטרף, δ כבר אפס — ולכן **המשקל שלו נשאר אפס**. זו חסימה.",
        over: "שני הגירויים מתחילים יחד ומתעדכנים באותו שיעור, ולכן כל אחד מקבל **חצי** מהגמול. זו הצללה.",
        inhib: "בשלב השני מוצגים שני הגירויים אבל אין גמול. שני המשקלים יורדים באותו שיעור עד שסכומם אפס, ולכן גירוי 2 מקבל **משקל שלילי**."
      }[key]} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- TD(0) on the ten-state chain */

const N = 10, REWARD_AT = 6;      /* the reward is given on the move from state 6 to state 7 */
function runChain(episodes, eta, gamma, reward = true) {
  const V = Array(N).fill(0);
  for (let e = 0; e < episodes; e++) {
    for (let t = 0; t < N - 1; t++) {
      const R = reward && t === REWARD_AT ? 1 : 0;
      const next = t + 1 === N - 1 ? 0 : V[t + 1];      /* the terminal state keeps the value 0 */
      V[t] += eta * (R + gamma * next - V[t]);
    }
  }
  return V;
}
export function TdChain() {
  const [ep, setEp] = useState(0);
  const [eta, setEta] = useState(.5);
  const [gamma, setGamma] = useState(1);
  const V = useMemo(() => runChain(ep, eta, gamma), [ep, eta, gamma]);
  const delta = useMemo(() => range(0, N - 2, N - 2).map(t => {
    const R = t === REWARD_AT ? 1 : 0, next = t + 1 === N - 1 ? 0 : V[t + 1];
    return [t, R + gamma * next - V[t]];
  }), [V, gamma]);
  const far = V[0];
  return (
    <>
      <div className="glab-controls">
        <Slider label="קצב הלמידה η" value={eta} min={.1} max={1} step={.1} onChange={v => { setEta(v); setEp(0); }} show={eta.toFixed(1)} />
        <Slider label="פקטור הדעיכה γ" value={gamma} min={.5} max={1} step={.05} onChange={v => { setGamma(v); setEp(0); }} show={gamma.toFixed(2)} />
      </div>
      <div className="glab-actions">
        <button type="button" onClick={() => setEp(ep + 1)}>אפיזודה אחת</button>
        <button type="button" onClick={() => setEp(ep + 10)}>עשר אפיזודות</button>
        <button type="button" disabled={!ep} onClick={() => setEp(0)}>מהתחלה</button>
      </div>
      <div style={{ overflowX: "auto" }}>
        <table className="alab-table clab-table" aria-label="ערכי המצבים">
          <thead><tr>{range(0, N - 1, N - 1).map(i => <th key={i}>s{i}</th>)}</tr></thead>
          <tbody><tr>{V.map((v, i) => <td key={i} className={i === REWARD_AT ? "is-mark" : undefined}>{v < .0005 ? "0" : num(v)}</td>)}</tr></tbody>
        </table>
      </div>
      <Plot height={210} x={[-.5, N - .5]} y={[-.1, 1.15]} xTicks={range(0, N - 1, N - 1)} yTicks={[0, .5, 1]}
        xLabel="מצב" yLabel="ערך" desc="ערך כל מצב, ושגיאת הניבוי בכל מעבר" legend
        series={[
          { name: "הערך V(s)", color: C.blue, pts: V.map((v, i) => [i, v]) },
          { name: "", color: C.blue, dots: true, r: 5, pts: V.map((v, i) => [i, v]) },
          { name: "שגיאת הניבוי δ", color: C.red, dash: true, pts: delta }
        ]} />
      <Stats items={[
        ["אפיזודות שרצו", String(ep)],
        ["ערך המצב הראשון", num(far), far > .5 ? "good" : undefined],
        ["ערך מצב הגמול", num(V[REWARD_AT])],
        ["ערך המצב הסופי", "0"]
      ]} />
      <Note tone={ep >= 20 ? "good" : undefined}><Rich text={ep === 0
        ? "כל הערכים מאותחלים לאפס. הגמול ניתן רק במעבר ממצב 6 למצב 7. לחצי על אפיזודה אחת."
        : ep === 1
          ? "אחרי אפיזודה אחת רק **מצב אחד** השתנה: זה שממנו התקבל הגמול. ב־TD(0) כל מצב מתעדכן רק לפי המצב שאחריו."
          : ep < 10
            ? "בכל אפיזודה הגמול ״מחלחל״ אחורה בדיוק מצב אחד. אחרי שתי אפיזודות גם מצב 5 קיבל ערך, אחרי שלוש גם מצב 4."
            : gamma > .99
              ? "בלי דעיכה כל המצבים שלפני הגמול מתכנסים ל־1 — סכום הגמולים שעוד צפויים מהם. המצבים שאחרי הגמול נשארים אפס."
              : "עם γ קטן מ־1, מצב רחוק מהגמול שווה פחות: הערך דועך בחזקת מספר הצעדים שנותרו."} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- the dopamine signal in three conditions */

function chainDelta(V, gamma, reward) {
  return range(0, N - 2, N - 2).map(t => {
    const R = reward && t === REWARD_AT ? 1 : 0, next = t + 1 === N - 1 ? 0 : V[t + 1];
    return [t, R + gamma * next - V[t]];
  });
}
export function TdDopa() {
  const [cond, setCond] = useState(0);
  const eta = .5, gamma = .95;
  const trained = useMemo(() => runChain(300, eta, gamma), []);
  const fresh = Array(N).fill(0);
  const sets = [
    { label: "לפני למידה, עם גמול", V: fresh, reward: true, vta: "עלייה בקצב הירי ברגע הגמול", why: "הגמול לא צפוי, ולכן $\\delta$ חיובית בדיוק כשהוא מגיע." },
    { label: "אחרי למידה, עם גמול", V: trained, reward: true, vta: "עלייה בקצב הירי בהופעת הגירוי, ולא בגמול", why: "הגירוי מנבא את הגמול, ולכן ההפתעה עברה אחורה אל רגע הופעתו. ברגע הגמול כבר אין הפתעה." },
    { label: "אחרי למידה, בלי גמול", V: trained, reward: false, vta: "ירידה מתחת לקצב הבסיס ברגע שהגמול היה אמור להגיע", why: "הגמול הצפוי לא הגיע, ולכן $\\delta$ שלילית בדיוק באותו רגע." }
  ];
  const s = sets[cond];
  const d = chainDelta(s.V, gamma, s.reward);
  return (
    <>
      <Seg label="התרחיש" value={cond} onChange={setCond} options={sets.map((x, i) => ({ value: i, label: x.label }))} />
      <Plot height={210} x={[-.5, N - .5]} y={[-1.15, 1.15]} xTicks={range(0, N - 1, N - 1)} yTicks={[-1, -.5, 0, .5, 1]}
        xLabel="צעד זמן בתוך האפיזודה" yLabel="שגיאת הניבוי" desc="שגיאת הניבוי לאורך האפיזודה" legend={false}
        marks={[{ x: 0, label: "הגירוי" }, { x: REWARD_AT + 1, label: "הגמול", row: 1 }]}
        series={[{ name: "δ", color: C.red, pts: d }, { name: "", color: C.red, dots: true, r: 4.5, pts: d }]} />
      <Stats items={[
        ["מה נמדד ב־VTA", s.vta],
        ["δ בהופעת הגירוי", num(d[0][1]), Math.abs(d[0][1]) > .2 ? "good" : undefined],
        ["δ ברגע הגמול", num(d[REWARD_AT][1]), d[REWARD_AT][1] < -.2 ? "warn" : Math.abs(d[REWARD_AT][1]) < .2 ? "good" : undefined]
      ]} />
      <Note><Rich text={s.why} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- TD(0) step by step, on a given path */

const PLANS = {
  maze: { draw: "maze", states: [1, 2, 3, 4], path: [1, 2, 4, 2, 1], rew: [0, 3, 0, 0], eta: .5, gamma: 1,
    intro: "העכבר יוצא מ־s₁, מגיע לצומת s₂, פונה אל הממתק ב־s₄, חוזר ל־s₂ ואז ל־s₁.",
    notes: ["", "המעבר הראשון בלי גמול, וכל הערכים עדיין אפס, ולכן δ אפס ושום דבר לא השתנה.",
      "כאן התקבל הגמול: $\\delta=3+0-0=3$, ולכן $V(s_2)$ קפץ ל־1.5. שימי לב ש**המצב שמתעדכן הוא זה שממנו יצאנו**.",
      "עכשיו $s_4$ מקבל ערך — לא מהגמול עצמו, אלא מכך ש־$V(s_2)$ כבר גדול מאפס. זה הבוטסטרפינג.",
      "המעבר האחרון מוריד את $V(s_2)$, כי ממנו יצאנו אל מצב חסר ערך ובלי גמול. אפיזודות נוספות יאזנו את הערכים."] },
  zipzip: { draw: "chain", states: [0, 1, 2], path: [0, 1, 2], rew: [0, 8], eta: .5, gamma: 1, terminal: 2,
    intro: "החולדה ציפציף עוברת s₀ ← s₁ ← s₂. הממתק ניתן רק במעבר האחרון, ואז האפיזודה נגמרת.",
    notes: ["", "אין גמול, וכל הערכים אפס, ולכן δ אפס.",
      "כאן הגמול: $\\delta=8+0-0=8$, ולכן $V(s_1)$ קופץ ל־4. רק **מצב אחד** השתנה באפיזודה הראשונה.",
      "$s_2$ הוא מצב סופי, ולכן ערכו נשאר אפס לעולם. אחרי אפיזודות רבות יתקבל $V(s_0)=V(s_1)=8$."] },
  four: { draw: "chain", states: [0, 1, 2, 3], path: [0, 1, 2, 3], rew: [0, 0, 2], eta: .5, gamma: 1, terminal: 3,
    intro: "ארבעה מצבים, וגמול של 2 רק במעבר מ־s₂ ל־s₃.",
    notes: ["", "אין גמול ואין ערכים, ולכן אין עדכון.", "גם כאן אין גמול, ו־$V(s_2)$ עדיין אפס.",
      "הגמול מתקבל: $\\delta=2$, ולכן $V(s_2)$ עולה ל־1. באפיזודה הבאה הערך יחלחל גם אל $s_1$.", ""] },
  danny: { draw: "chain", states: [0, 1, 2, 3], path: [0, 1, 1, 2, 1, 1, 1, 3], rew: [-1, -2, 10, -1, -2, -3, 0], eta: .5, gamma: 1, terminal: 3,
    intro: "s₀ הבית, s₁ חנות בגדים, s₂ גלידה, s₃ ללכת הביתה. דני נכנס לשתי חנויות, אוכל גלידה, ואז עוד שלוש חנויות.",
    notes: ["", "חנות בגדים ראשונה: $\\delta=-1$, ולכן $V(s_0)$ יורד ל־0.5−.",
      "חנות שנייה — אותו מצב $s_1$ שוב. כאן $S_{t+1}=S_t$, ולכן $\\delta$ שווה פשוט לגמול.",
      "הגלידה: $\\delta=10+0-(-1)=11$, ו־$V(s_1)$ קופץ ל־4.5. **ציפייה טובה לחנות הבאה**, כי אחריה הגיעה גלידה.",
      "עכשיו $V(s_2)$ עולה, כי מהגלידה עברנו למצב שערכו כבר חיובי.",
      "החנויות הבאות מאכזבות: הציפייה הייתה 4.5 והתקבל 2−, ולכן δ שלילית.",
      "עוד אכזבה, ו־$V(s_1)$ ממשיך לרדת.",
      "המעבר האחרון אל הבית: אין גמול והמצב הסופי שווה אפס, ולכן עוד ירידה."] }
};
export function TdSteps({ plan = "maze" }) {
  const P = PLANS[plan] || PLANS.maze;
  const [n, setN] = useState(0);
  const rows = useMemo(() => {
    const V = Object.fromEntries(P.states.map(k => [k, 0])), out = [];
    for (let t = 0; t < P.rew.length; t++) {
      const s = P.path[t], s2 = P.path[t + 1], R = P.rew[t];
      const term = P.terminal != null && s2 === P.terminal;
      const d = R + (term ? 0 : P.gamma * V[s2]) - V[s];
      V[s] += P.eta * d;
      out.push({ t, s, s2, R, d, dv: P.eta * d, V: { ...V } });
    }
    return out;
  }, [plan]);
  const show = rows.slice(0, n), last = n ? rows[n - 1].V : Object.fromEntries(P.states.map(k => [k, 0]));
  const here = n ? rows[n - 1].s : P.path[0];
  return (
    <>
      <div className="glab-actions">
        <button type="button" disabled={n >= rows.length} onClick={() => setN(n + 1)}>הצעד הבא</button>
        <button type="button" disabled={!n} onClick={() => setN(0)}>מהתחלה</button>
      </div>
      <figure className="clab-wide" dir="ltr">
        {P.draw === "maze" ? (
          <svg viewBox="0 0 320 190" role="img" aria-label="מבוך בצורת Y, עם ערך לכל חלל">
            {[[160, 160, 160, 110], [160, 110, 95, 55], [160, 110, 225, 55]].map(([a, b, c, e], i) =>
              <line key={i} x1={a} y1={b} x2={c} y2={e} stroke="#c8d6cf" strokeWidth="16" strokeLinecap="round" />)}
            {[[160, 160, 1], [160, 110, 2], [95, 55, 3], [225, 55, 4]].map(([x, y, k]) => (
              <g key={k}>
                <circle cx={x} cy={y} r="19" fill={here === k && n ? "#fdeee4" : "#fff"} stroke={here === k && n ? "#d9541a" : "#9fb3aa"} strokeWidth="2" />
                <text x={x} y={y - 2} textAnchor="middle" className="glab-tick">{`s${k}`}</text>
                <text x={x} y={y + 12} textAnchor="middle" className="glab-mark">{num(last[k])}</text>
              </g>
            ))}
            <text x={252} y={32} textAnchor="middle" className="glab-tick">R = 3</text>
            <text x={160} y={186} textAnchor="middle" className="glab-tick">{`eta = ${P.eta}, gamma = ${P.gamma}`}</text>
          </svg>
        ) : (
          <svg viewBox={`0 0 ${70 * P.states.length + 30} 120`} role="img" aria-label="שרשרת מצבים, עם ערך לכל מצב">
            {P.states.map((k, i) => (
              <g key={k}>
                {i < P.states.length - 1 && <>
                  <line x1={55 + i * 70} y1={50} x2={85 + i * 70} y2={50} stroke="#9fb3aa" strokeWidth="2" markerEnd="url(#clab-arrow-ink)" />
                  <text x={70 + i * 70} y={34} textAnchor="middle" className="glab-tick">{`R=${P.rew[P.path.indexOf(k)] ?? 0}`}</text>
                </>}
                <circle cx={35 + i * 70} cy={50} r="22" fill={here === k && n ? "#fdeee4" : "#fff"} stroke={here === k && n ? "#d9541a" : "#9fb3aa"} strokeWidth={P.terminal === k ? 3 : 2} />
                <text x={35 + i * 70} y={46} textAnchor="middle" className="glab-tick">{`s${k}`}</text>
                <text x={35 + i * 70} y={62} textAnchor="middle" className="glab-mark">{num(last[k])}</text>
              </g>
            ))}
            <text x={(70 * P.states.length + 30) / 2} y={104} textAnchor="middle" className="glab-tick">{`eta = ${P.eta}, gamma = ${P.gamma}`}</text>
          </svg>
        )}
      </figure>
      <div style={{ overflowX: "auto" }}>
        <table className="alab-table clab-table" aria-label="טבלת העדכונים">
          <thead><tr><th>t</th><th>Sₜ</th><th>Sₜ₊₁</th><th>Rₜ₊₁</th><th>δₜ</th><th>ΔV(Sₜ)</th>{P.states.map(k => <th key={k}>{`V(s${k})`}</th>)}</tr></thead>
          <tbody>
            {show.map(r => (
              <tr key={r.t}>
                <td>{r.t}</td><td>{`s${r.s}`}</td><td>{`s${r.s2}`}</td><td>{r.R}</td><td>{num(r.d)}</td><td>{num(r.dv)}</td>
                {P.states.map(k => <td key={k}>{num(r.V[k])}</td>)}
              </tr>
            ))}
            {!show.length && <tr><td colSpan={6 + P.states.length}>כל הערכים מאותחלים לאפס.</td></tr>}
          </tbody>
        </table>
      </div>
      <Note tone={n === rows.length ? "good" : undefined}><Rich text={n === 0 ? P.intro : (P.notes[n] || P.notes[P.notes.length - 1])} /></Note>
    </>
  );
}

/* ---------------------------------------------------------------- read the learning curves backwards */

const PHASES = [
  { s: [1, 0], R: 1 }, { s: [0, 1], R: .4 }, { s: [0, 1], R: .8 }, { s: [1, 1], R: 1 }
];
function runPhases(eta = .12, len = 100) {
  const w = [0, 0], out = [];
  PHASES.forEach((ph, k) => {
    for (let i = 0; i < len; i++) {
      const V = w[0] * ph.s[0] + w[1] * ph.s[1], d = ph.R - V;
      out.push([k * len + i, w[0], w[1]]);
      for (let j = 0; j < 2; j++) w[j] += eta * d * ph.s[j];
    }
  });
  return out;
}
const REWARDS = ["0", "0.4", "0.6", "0.8", "1"];
export function RwRead() {
  const [pick, setPick] = useState({});
  const [checked, setChecked] = useState(false);
  const curve = useMemo(() => runPhases(), []);
  const set = (k, v) => { setPick({ ...pick, [k]: v }); setChecked(false); };
  const okStim = (ph, i) => (pick[`s${ph}${i}`] === (PHASES[ph].s[i] ? "yes" : "no"));
  const okRew = ph => pick[`r${ph}`] === String(PHASES[ph].R);
  const right = PHASES.reduce((a, _, ph) => a + (okStim(ph, 0) && okStim(ph, 1) && okRew(ph) ? 1 : 0), 0);
  const full = PHASES.every((_, ph) => pick[`s${ph}0`] && pick[`s${ph}1`] && pick[`r${ph}`]);
  const names = ["שלב א׳", "שלב ב׳", "שלב ג׳", "שלב ד׳"];
  return (
    <>
      <Plot height={230} x={[0, 400]} y={[-.1, 1.15]} xTicks={[0, 100, 200, 300, 400]} yTicks={[0, .5, 1]}
        xLabel="צעד למידה" yLabel="משקל" desc="המשקלים של שני הגירויים בארבעה שלבים"
        marks={[{ x: 100 }, { x: 200 }, { x: 300 }]}
        series={[
          { name: "המשקל של גירוי 1", color: C.orange, pts: curve.map(c => [c[0], c[1]]) },
          { name: "המשקל של גירוי 2", color: C.blue, pts: curve.map(c => [c[0], c[2]]) }
        ]} />
      <div style={{ overflowX: "auto" }}>
        <table className="alab-table clab-table" aria-label="טבלה להשלמה">
          <thead><tr><th></th>{names.map(n => <th key={n}>{n}</th>)}</tr></thead>
          <tbody>
            {[0, 1].map(i => (
              <tr key={i}>
                <td>{`גירוי ${i + 1}`}</td>
                {names.map((_, ph) => (
                  <td key={ph} className={checked ? (okStim(ph, i) ? "is-ok" : "is-no") : undefined}>
                    <select value={pick[`s${ph}${i}`] || ""} onChange={e => set(`s${ph}${i}`, e.target.value)}>
                      <option value="">—</option><option value="yes">הוצג</option><option value="no">לא הוצג</option>
                    </select>
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td>גודל הגמול</td>
              {names.map((_, ph) => (
                <td key={ph} className={checked ? (okRew(ph) ? "is-ok" : "is-no") : undefined}>
                  <select value={pick[`r${ph}`] || ""} onChange={e => set(`r${ph}`, e.target.value)}>
                    <option value="">—</option>{REWARDS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div className="glab-actions">
        <button type="button" disabled={!full} onClick={() => setChecked(true)}>לבדוק</button>
        <button type="button" disabled={!Object.keys(pick).length} onClick={() => { setPick({}); setChecked(false); }}>לנקות</button>
      </div>
      {checked && <Stats items={[["שלבים שפוענחו נכון", `${right} מתוך 4`, right === 4 ? "good" : "warn"]]} />}
      <Note tone={checked && right === 4 ? "good" : undefined}><Rich text={checked
        ? right === 4
          ? "בדיוק. בשלב ד׳ שני המשקלים יורדים **באותו שיעור** עד שסכומם מגיע לגמול, ולכן הגמול שם הוא 1."
          : "שני רמזים: משקל שלא משתנה בשלב מסוים שייך לגירוי ש**לא הוצג** בו, והערך שאליו משקל מתייצב הוא הגמול — כשהוא הגירוי היחיד."
        : "משקל שלא זז בשלב מסוים מעיד שהגירוי שלו לא הוצג. משקל שמתייצב על ערך מסוים, כשהוא לבדו, מגלה את גודל הגמול."} /></Note>
    </>
  );
}

export const RL_WIDGETS = { rw: Rw, tdchain: TdChain, tddopa: TdDopa, tdmaze: TdSteps, tdsteps: TdSteps, rwread: RwRead };
export default RL_WIDGETS;
