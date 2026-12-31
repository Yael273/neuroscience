import React, { useMemo, useState } from "react";
import { Rich, Seg, Slider, Note, Stats, C, Plot, range } from "./labKit";
import { num } from "./CompPlane";

/* Interactive models that reproduce the past-exam questions of
 * "introduction to computation and cognition", number for number. */

const fx = (v, d = 2) => num(v, d);
const erf = z => {
  const s = z < 0 ? -1 : 1, a = Math.abs(z), t = 1 / (1 + 0.3275911 * a);
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
  return s * y;
};
const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
const gauss = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
const Tbl = ({ head, rows }) => (
  <div style={{ overflowX: "auto" }}>
    <table className="alab-table clab-table">
      <thead><tr>{head.map((h, i) => <th key={i}><Rich text={h} /></th>)}</tr></thead>
      <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className={j === 0 ? "is-mark" : undefined}><bdi><Rich text={String(c)} /></bdi></td>)}</tr>)}</tbody>
    </table>
  </div>
);

/* ---------- 1. Integrate & Fire — exam 2024 question 1 ---------- */
export function IfNeuron() {
  const [I, setI] = useState(400);     // pA
  const [Cap, setCap] = useState(100); // pF
  const [ref, setRef] = useState(0);   // ms
  const TH = 40, Rm = 200;             // mV, MOhm
  const Vinf = 0.2 * I, tau = 0.2 * Cap;
  const fires = Vinf > TH;
  const tSpike = fires ? -tau * Math.log(1 - TH / Vinf) : Infinity;
  const rate = fires ? 1000 / (ref + tSpike) : 0;
  const T = 120;
  const trace = useMemo(() => {
    const out = []; let t = 0, guard = 0;
    while (t < T && guard++ < 400) {
      if (!fires) { for (const u of range(0, T, 160)) out.push([u, Vinf * (1 - Math.exp(-u / tau))]); break; }
      const n = Math.max(2, Math.round(tSpike * 2));
      for (let i = 0; i <= n; i++) { const u = (tSpike * i) / n; if (t + u > T) break; out.push([t + u, Vinf * (1 - Math.exp(-u / tau))]); }
      if (t + tSpike <= T) out.push([t + tSpike, 0]);
      t += tSpike;
      if (ref > 0) { out.push([Math.min(T, t + ref), 0]); t += ref; }
    }
    return out;
  }, [I, Cap, ref, fires, tSpike, tau, Vinf]);
  return (
    <>
      <div className="glab-controls">
        <Slider label="הזרם I, בפיקו־אמפר" value={I} min={100} max={700} step={10} onChange={setI} show={I} />
        <Slider label="הקיבול C, בפיקו־פאראד" value={Cap} min={20} max={240} step={10} onChange={setCap} show={Cap} />
        <Slider label="תקופה רפרקטורית, במילישניות" value={ref} min={0} max={40} step={1} onChange={setRef} show={ref} />
      </div>
      <div className="glab-actions">
        <button type="button" onClick={() => { setI(400); setCap(100); setRef(0); }}>סעיף א׳</button>
        <button type="button" onClick={() => { setI(200); setCap(100); setRef(0); }}>סעיף ב׳</button>
        <button type="button" onClick={() => { setI(316); setCap(100); setRef(20); }}>סעיף ג׳</button>
      </div>
      <Plot height={240} x={[0, T]} y={[0, 150]} xTicks={[0, 20, 40, 60, 80, 100, 120]} yTicks={[0, 40, 80, 120]} unit=" mV" xUnit="ms"
        xLabel="t (ms)" yLabel="V (mV)" desc="מתח הממברנה לאורך הזמן, עם סף ואיפוס"
        marks={[{ y: TH, label: "threshold 40 mV", color: C.red }, { y: Vinf, label: `IR = ${fx(Vinf, 0)} mV`, color: C.gray }]}
        series={[{ name: "V(t)", color: C.blue, pts: trace }]} />
      <Stats items={[
        ["$IR$", `${fx(Vinf, 1)} mV`],
        ["$\\tau=RC$", `${fx(tau, 1)} ms`],
        ["הזמן לירייה הראשונה", fires ? `${fx(tSpike, 2)} ms` : "לעולם לא", fires ? "good" : "warn"],
        ["קצב הירי", fires ? `${fx(rate, 1)} Hz` : "0 Hz", fires ? "good" : "warn"]
      ]} />
      <Note tone={fires ? undefined : "warn"}>
        <Rich text={fires
          ? `הסף נחצה כי $IR=${fx(Vinf, 0)}$ מילי־וולט **גדול מ־40**. ככל שמעלים את $C$ הזמן־קבוע מתארך, והנוירון מגיע לסף לאט יותר.`
          : `$IR=${fx(Vinf, 0)}$ מילי־וולט, **קטן מהסף**. המתח מתייצב מתחת ל־40 ולא תהיה אף ירייה. זה בדיוק סעיף ב׳: זרם הסף הוא $\\theta/R=200$ פיקו־אמפר.`} />
      </Note>
    </>
  );
}

/* ---------- 2. ROC point — exams 2024 Q2 and 2026 Q4 ---------- */
const ROC_SETS = {
  exam24: {
    label: "ארבע קבוצות הניסוי",
    items: [
      ["A", 1.1, 1.6, "חשיפה 10, קנס גבוה על אזעקת שווא"],
      ["B", 1.1, -0.3, "חשיפה 10, קנס גבוה על פספוס"],
      ["C", 2.0, 1.6, "חשיפה 20, קנס גבוה על אזעקת שווא"],
      ["D", 2.0, -0.3, "חשיפה 20, קנס גבוה על פספוס"]
    ]
  },
  hyrax: {
    label: "ששת השפנים",
    items: [
      ["XNQ", 2.0, 0.6, "שפנדריק: שמיעה חזקה, חששנות גבוהה"],
      ["4GA", 2.0, 1.4, "חומוסון: שמיעה חזקה, חששנות נמוכה"],
      ["M32", 0.8, 0.0, "פצפוץ: שמיעה חלשה, חששנות גבוהה"],
      ["CNX", 0.8, 0.8, "שפנקוב: שמיעה חלשה, חששנות נמוכה"],
      ["G4X", 0.0, -0.4, "במבה: חירשות, חששנות גבוהה"],
      ["Z6Z", 0.0, 0.4, "שפנאואר: חירשות, חששנות נמוכה"]
    ]
  }
};
export function RocPoint() {
  const [set, setSet] = useState("exam24");
  const [d, setD] = useState(1.1);
  const [k, setK] = useState(1.6);
  const HR = Phi(d - k), FA = Phi(-k), c = k - d / 2;
  const curve = useMemo(() => range(-4, 5, 160).map(t => [Phi(-t), Phi(d - t)]), [d]);
  const S = ROC_SETS[set];
  const near = S.items.find(([, dd, kk]) => Math.abs(dd - d) < 0.06 && Math.abs(kk - k) < 0.06);
  return (
    <>
      <Seg label="מאיזו שאלה" value={set} onChange={v => { setSet(v); const [, dd, kk] = ROC_SETS[v].items[0]; setD(dd); setK(kk); }}
        options={Object.entries(ROC_SETS).map(([value, v]) => ({ value, label: v.label }))} />
      <div className="glab-controls">
        <Slider label="הרגישות d′" value={d} min={0} max={3} step={0.1} onChange={setD} show={fx(d, 1)} />
        <Slider label="סף ההחלטה k" value={k} min={-1.5} max={3} step={0.1} onChange={setK} show={fx(k, 1)} />
      </div>
      <div className="glab-actions">
        {S.items.map(([n, dd, kk]) => <button key={n} type="button" onClick={() => { setD(dd); setK(kk); }}>{n}</button>)}
      </div>
      <Plot height={270} x={[0, 1]} y={[0, 1]} xTicks={[0, 0.2, 0.4, 0.6, 0.8, 1]} yTicks={[0, 0.5, 1]}
        xLabel="FA rate" yLabel="HIT rate" desc="עקומת ROC לרגישות הנוכחית, והנקודה שנקבעת על ידי הסף"
        series={[
          { name: "chance", color: C.gray, dash: true, pts: [[0, 0], [1, 1]] },
          { name: "d′ curve", color: C.blue, pts: curve },
          { name: "", color: C.orange, dots: true, r: 7, pts: [[FA, HR]] }
        ]} />
      <Stats items={[
        ["HIT rate", fx(HR, 3)], ["FA rate", fx(FA, 3)],
        ["$d'$", fx(d, 2)], ["הקריטריון $c$", fx(c, 2), c > 0.05 ? "warn" : c < -0.05 ? "good" : undefined]
      ]} />
      <Note>
        <Rich text={near
          ? `**${near[0]}** — ${near[3]}.`
          : (d < 0.05
            ? "רגישות אפס: העקומה היא האלכסון. כל סף נותן HIT rate ששווה בדיוק ל־FA rate — זה שפן חירש."
            : c > 0.05
              ? "הסף **מעל** נקודת שוויון הנראוּת, ולכן $c>0$: שמרנות. פחות אזעקות שווא, אבל גם יותר פספוסים — תזוזה שמאלה־למטה על **אותה** עקומה."
              : c < -0.05
                ? "הסף **מתחת** לנקודת שוויון הנראוּת, ולכן $c<0$: נטייה לומר ׳כן׳. יותר פגיעות, אבל גם יותר אזעקות שווא — תזוזה ימינה־למעלה על **אותה** עקומה."
                : "הסף יושב בדיוק בנקודת שוויון הנראוּת, ולכן $c=0$.")} />
      </Note>
      <Note tone="good"><Rich text={"הכלל שצריך לזכור: **$d'$ בוחר את העקומה, והקריטריון בוחר את הנקודה עליה.** זמן חשיפה ארוך יותר מזיז בין עקומות; שינוי בקנסות מזיז על עקומה אחת."} /></Note>
    </>
  );
}

/* ---------- 3. Mushrooms — exam 2025 question 7 ---------- */
export function Mushroom() {
  const [x, setX] = useState(3);
  const [prior, setPrior] = useState(0.04);
  const [n, setN] = useState(1);
  const Lp = gauss(x, 3, 0.5), Ls = gauss(x, 3, 1);          // פקועה: var 0.25 ; שמפיניון: var 1
  const post = (prior * Lp ** n) / (prior * Lp ** n + (1 - prior) * Ls ** n);
  const mle = Lp > Ls ? "פקועה" : "שמפיניון";
  const map = post > 0.5 ? "פקועה" : "שמפיניון";
  const cDeath = post > 0 ? (1 - post) / post : Infinity;
  const needed = Math.floor(Math.log((1 - prior) / prior) / Math.log(2)) + 1;
  return (
    <>
      <div className="glab-controls">
        <Slider label="קוטר הפטרייה, בסנטימטרים" value={x} min={1} max={5} step={0.1} onChange={setX} show={fx(x, 1)} />
        <Slider label="השכיחות של פקועה מצהיבה" value={prior} min={0.01} max={0.5} step={0.01} onChange={setPrior} show={fx(prior, 2)} />
        <Slider label="כמה פטריות צמודות באותו קוטר" value={n} min={1} max={10} step={1} onChange={setN} show={n} />
      </div>
      <div className="glab-actions">
        <button type="button" onClick={() => { setX(3); setPrior(0.04); setN(1); }}>סעיפים א׳–ג׳</button>
        <button type="button" onClick={() => { setX(2); setPrior(0.04); setN(1); }}>קוטר 2 ס״מ</button>
        <button type="button" onClick={() => { setX(3); setPrior(0.04); setN(5); }}>סעיף ה׳</button>
      </div>
      <Plot height={240} x={[1, 5]} y={[0, 0.9]} xTicks={[1, 2, 3, 4, 5]} yTicks={[0, 0.4, 0.8]}
        xLabel="diameter (cm)" yLabel="p(x | species)" desc="שתי צפיפויות ההסתברות, והקוטר שנמדד"
        marks={[{ x, label: `x = ${fx(x, 1)}` }]}
        series={[
          { name: "פקועה", color: C.red, pts: range(1, 5, 160).map(u => [u, gauss(u, 3, 0.5)]) },
          { name: "שמפיניון", color: C.aqua, pts: range(1, 5, 160).map(u => [u, gauss(u, 3, 1)]) }
        ]} />
      <Stats items={[
        ["נראוּת פקועה", fx(Lp, 3)], ["נראוּת שמפיניון", fx(Ls, 3)],
        ["ההחלטה לפי MLE", mle, mle === "פקועה" ? "warn" : "good"],
        ["פוסטריור של פקועה", fx(post, 3)],
        ["ההחלטה לפי MAP", map, map === "פקועה" ? "warn" : "good"]
      ]} />
      <Note>
        <Rich text={n > 1
          ? `עם ${n} פטריות באותו קוטר, יחס הנראוּת מועלה בחזקת ${n}. כאן דרושות **${needed} פטריות לפחות** כדי שה־MAP יתהפך לפקועה.`
          : (mle !== map
            ? "שימי לב לפער: **MLE אומר פקועה ו־MAP אומר שמפיניון.** הנראוּת של פקועה גבוהה פי 2, אבל הפריור של שמפיניון גבוה פי 24 — והפריור מכריע."
            : "כאן שתי השיטות מסכימות.")} />
      </Note>
      <Note tone="warn">
        <Rich text={`כדי שדני יהיה **אדיש** בין לאכול ללא לאכול בקוטר הזה, עלות המוות צריכה להיות $C_{death}=${Number.isFinite(cDeath) ? fx(cDeath, 2) : "∞"}$ — כלומר יחס הפוסטריורים ההפוך.`} />
      </Note>
    </>
  );
}

/* ---------- 4. MT neuron — exam 2024 question 3 ---------- */
const MT = [["אופקית", 9, 0.4, C.blue], ["אנכית", 15, 0.4, C.aqua], ["אלכסונית", 20, 0.2, C.orange]];
export function MtBayes() {
  const [r, setR] = useState(20);
  const [usePrior, setUsePrior] = useState(1);
  const L = MT.map(([, m]) => gauss(r, m, 8));
  const pri = MT.map(([, , p]) => (usePrior ? p : 1 / 3));
  const joint = L.map((v, i) => v * pri[i]);
  const Z = joint.reduce((a, b) => a + b, 0);
  const post = joint.map(v => v / Z);
  const best = post.indexOf(Math.max(...post)), worst = post.indexOf(Math.min(...post));
  const bestL = L.indexOf(Math.max(...L));
  return (
    <>
      <div className="glab-controls">
        <Slider label="קצב הירי שנמדד, בהרץ" value={r} min={0} max={35} step={1} onChange={setR} show={r} />
        <Seg label="האם להשתמש בפריורים" value={usePrior} onChange={setUsePrior}
          options={[{ value: 1, label: "כן: 0.4 / 0.4 / 0.2" }, { value: 0, label: "לא: שלושתם שווים" }]} />
      </div>
      <Plot height={240} x={[0, 35]} y={[0, 0.055]} xTicks={[0, 5, 10, 15, 20, 25, 30, 35]} yTicks={[0, 0.02, 0.04]}
        xLabel="r (spikes/s)" yLabel="p(r | s)" desc="שלוש עקומות הנראוּת וקצב הירי שנמדד" marks={[{ x: r, label: `r = ${r}` }]}
        series={MT.map(([name, m, , col]) => ({ name, color: col, pts: range(0, 35, 140).map(u => [u, gauss(u, m, 8)]) }))} />
      <Tbl head={["כיוון", "נראוּת $p(r\\mid s)$", "פריור $p(s)$", "משותפת", "פוסטריור"]}
        rows={MT.map(([name], i) => [name, fx(L[i], 3), fx(pri[i], 2), fx(joint[i], 4), fx(post[i], 3)])} />
      <Stats items={[["$p(r)$", fx(Z, 4)], ["הכי סביר", MT[best][0], "good"], ["הכי פחות סביר", MT[worst][0], "warn"]]} />
      <Note tone={bestL !== best ? "warn" : undefined}>
        <Rich text={bestL !== best
          ? `כאן נמצאת המלכודת: הנראוּת הגבוהה ביותר היא של **${MT[bestL][0]}**, אבל הפוסטריור הגבוה ביותר הוא של **${MT[best][0]}**. לאלכסונית יש רק 200 צעדים מתוך 1000, ולכן חצי פריור — וזה מספיק כדי להפוך את הדירוג.`
          : "כאן הנראוּת והפוסטריור מצביעים על אותו כיוון. כבי את הפריורים וראי מה היה קורה בלעדיהם."} />
      </Note>
    </>
  );
}

/* ---------- 5. Generalization error and ridge — exam 2024 question 7 ---------- */
const Egen = w => (8 / 3) * w * w - (20 / 3) * w + 14 / 3;
export function GenRidge() {
  const [lam, setLam] = useState(0);
  const wStar = 10 / (8 + 3 * lam);
  const L = w => Egen(w) + lam * w * w;
  return (
    <>
      <Slider label="עוצמת הרגולריזציה λ" value={lam} min={0} max={10} step={0.25} onChange={setLam} show={fx(lam, 2)} />
      <div className="glab-actions">
        <button type="button" onClick={() => setLam(0)}>בלי רגולריזציה</button>
        <button type="button" onClick={() => setLam(4)}>λ = 4</button>
        <button type="button" onClick={() => setLam(10)}>λ גדול</button>
      </div>
      <Plot height={240} x={[0, 2.2]} y={[0, 8]} xTicks={[0, 0.5, 1, 1.5, 2]} yTicks={[0, 2, 4, 6, 8]}
        xLabel="w" yLabel="cost" desc="שגיאת ההכללה והעלות הכוללת, כפונקציה של המשקל"
        marks={[{ x: 1.25, label: "w* = 1.25", color: C.gray }, { x: wStar, label: `w = ${fx(wStar, 3)}`, color: C.orange, row: 1 }]}
        series={[
          { name: "שגיאת ההכללה $E$", color: C.blue, pts: range(0, 2.2, 120).map(w => [w, Egen(w)]) },
          { name: "העלות $L=E+\\lambda w^2$", color: C.orange, pts: range(0, 2.2, 120).map(w => [w, L(w)]) }
        ]} />
      <Stats items={[
        ["המשקל שממזער את $L$", fx(wStar, 3), "good"],
        ["שגיאת ההכללה שלו", fx(Egen(wStar), 3)],
        ["המינימום האפשרי", "0.5"]
      ]} />
      <Note>
        <Rich text={lam < 0.01
          ? "בלי רגולריזציה המינימום הוא $w^*=1.25$, והשגיאה שם היא $\\tfrac12$. היא **לא אפס**: הנוירון בלי היסט לא יכול לתפוס את ה־$-2$ שבחוק האמיתי."
          : `הפרבולה נעשתה **צרה יותר**, והמינימום זז שמאלה אל $\\frac{10}{8+3\\lambda}=${fx(wStar, 3)}$. שגיאת ההכללה עלתה ל־${fx(Egen(wStar), 3)}$ — זה המחיר של ריסון המשקל.`} />
      </Note>
    </>
  );
}

/* ---------- 6. Learning rate and curvature — exam 2025 question 5 ---------- */
export function GdRate() {
  const [eta, setEta] = useState(0.2);
  const [tripled, setTripled] = useState(0);
  const e = eta * (tripled ? 3 : 1);
  const SETS = [["עקומה 1 — שטוחה", 1, C.blue], ["עקומה 2 — תלולה", 3, C.orange]];
  const run = a => { const o = [[0, 2]]; let w = 2; for (let i = 1; i <= 14; i++) { w = w - e * a * w; if (Math.abs(w) > 4.5) { o.push([i, Math.sign(w) * 4.5]); break; } o.push([i, w]); } return o; };
  return (
    <>
      <div className="glab-controls">
        <Slider label="קצב הלמידה η" value={eta} min={0.05} max={0.6} step={0.05} onChange={setEta} show={fx(eta, 2)} />
        <Seg label="מה נוי עשתה" value={tripled} onChange={setTripled}
          options={[{ value: 0, label: "הקצב המקורי" }, { value: 1, label: "הכפילה פי 3" }]} />
      </div>
      <Plot height={250} x={[0, 14]} y={[-4.6, 4.6]} xTicks={[0, 2, 4, 6, 8, 10, 12, 14]} yTicks={[-4, -2, 0, 2, 4]}
        xLabel="update step" yLabel="w − w*" desc="המרחק מהמינימום לאורך צעדי העדכון, בשתי העקומות"
        series={SETS.map(([name, a, col]) => ({ name, color: col, dash: a > 1, pts: run(a) }))} />
      <Stats items={SETS.map(([name, a]) => [name, `|1 − ηa| = ${fx(Math.abs(1 - e * a), 2)}`, Math.abs(1 - e * a) < 1 ? "good" : "warn"])
        .concat([["η בפועל", fx(e, 2)]])} />
      <Note tone={Math.abs(1 - e * 3) >= 1 && Math.abs(1 - e * 1) < 1 ? "warn" : undefined}>
        <Rich text={Math.abs(1 - e * 3) >= 1 && Math.abs(1 - e * 1) < 1
          ? "**בדיוק מה שקרה לנוי.** עקומה 2 מתבדרת ועקומה 1 ממשיכה להתכנס. העקמומיות הגדולה יותר היא גם מה שהפך אותה למהירה בהתחלה — וגם מה ששבר אותה ראשונה."
          : Math.abs(1 - e * 3) < 1
            ? "בקצב הזה שתיהן מתכנסות, ועקומה 2 מהירה יותר: נגזרת גדולה יותר בכל נקודה פירושה צעד גדול יותר."
            : "בקצב הזה שתיהן מתבדרות. נסי קצב קטן יותר."} />
      </Note>
      <Note tone="good"><Rich text={"התנאי המדויק: בפרבולה $E=\\tfrac12 a(w-w^*)^2$ העדכון מכפיל את המרחק מהמינימום ב־$|1-\\eta a|$. ההתכנסות דורשת $\\eta<2/a$ — **ככל שהעקמומיות גדולה יותר, הקצב הקריטי קטן יותר.**"} /></Note>
    </>
  );
}

/* ---------- 7. Dead ReLU — exam 2025 question 2 ---------- */
export function DeadRelu() {
  const [place, setPlace] = useState("pole");
  const [init, setInit] = useState("pos");
  const [act, setAct] = useState("relu");
  const P = 12, H = 3;
  const R = useMemo(() => {
    let seed = 7; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    // Twelve monthly temperatures, in tens of degrees.
    const x = Array.from({ length: P }, () => (place === "pole" ? -6 + 2 * rnd() : 1.8 + 1 * rnd()));
    const bias = init === "bias" ? 5 : 0;
    const W1 = Array.from({ length: P }, () => Array.from({ length: H }, () => (init === "sym" ? 2 * rnd() - 1 : rnd())));
    const W2 = Array.from({ length: H }, () => (init === "sym" ? 2 * rnd() - 1 : rnd()));
    const g = z => (act === "relu" ? Math.max(0, z) : Math.tanh(z));
    const gp = z => (act === "relu" ? (z > 0 ? 1 : 0) : 1 - Math.tanh(z) ** 2);
    const z = Array.from({ length: H }, (_, j) => x.reduce((a, v, i) => a + v * W1[i][j], 0) / P + bias);
    const h = z.map(g);
    const y = h.reduce((a, v, j) => a + v * W2[j], 0);
    const y0 = x.reduce((a, b) => a + b, 0) / P;
    const d2 = y - y0;
    const d1 = z.map((zz, j) => d2 * W2[j] * gp(zz));
    const g1max = Math.max(...d1.map((d, j) => Math.max(...x.map(v => Math.abs(v * d / P)))));
    const g2max = Math.max(...h.map(hv => Math.abs(hv * d2)));
    return { x, z, h, y, y0, d2, d1, g1max, g2max, alive: h.filter(v => Math.abs(v) > 1e-12).length };
  }, [place, init, act]);
  const stuck = R.g1max < 1e-12 && R.g2max < 1e-12;
  return (
    <>
      <div className="glab-controls">
        <Seg label="מאיפה הנתונים" value={place} onChange={setPlace}
          options={[{ value: "pole", label: "הקוטב הדרומי: טמפרטורות שליליות" }, { value: "eq", label: "קו המשווה: טמפרטורות חיוביות" }]} />
        <Seg label="האתחול" value={init} onChange={setInit}
          options={[{ value: "pos", label: "$U(0,1)$" }, { value: "sym", label: "$U(-1,1)$" }, { value: "bias", label: "$U(0,1)$ ועוד היסט חיובי" }]} />
        <Seg label="האקטיבציה החבויה" value={act} onChange={setAct}
          options={[{ value: "relu", label: "ReLU" }, { value: "tanh", label: "tanh" }]} />
      </div>
      <Plot height={220} x={[0.5, 12.5]} y={[-8, 8]} xTicks={[1, 3, 5, 7, 9, 11]} yTicks={[-6, -3, 0, 3, 6]}
        xLabel="month" yLabel="temperature (tens of °C)" desc="שתים־עשרה הטמפרטורות שהן הקלט לרשת" legend={false}
        series={[{ name: "x", color: C.blue, dots: true, r: 5, pts: R.x.map((v, i) => [i + 1, v]) }]} />
      <Tbl head={["נוירון חבוי", "סכום הקלטים $z$", "אחרי האקטיבציה $h$", "הדלתא $\\delta^{(1)}$"]}
        rows={R.z.map((zz, j) => [`j = ${j + 1}`, fx(zz, 3), fx(R.h[j], 3), fx(R.d1[j], 4)])} />
      <Stats items={[
        ["נוירונים חבויים שפעילים", `${R.alive} מתוך ${H}`, R.alive ? "good" : "warn"],
        ["הפלט y", fx(R.y, 3)],
        ["הגרדיאנט הגדול ביותר ב־$W^{(1)}$", R.g1max < 1e-12 ? "0" : fx(R.g1max, 4), R.g1max < 1e-12 ? "warn" : "good"],
        ["הגרדיאנט הגדול ביותר ב־$W^{(2)}$", R.g2max < 1e-12 ? "0" : fx(R.g2max, 4), R.g2max < 1e-12 ? "warn" : "good"]
      ]} />
      <Note tone={stuck ? "warn" : "good"}>
        <Rich text={stuck
          ? "**הרשת תקועה לגמרי, ולא רק בשכבה אחת.** כל קלט שלילי כפול משקל חיובי נותן $z<0$, ReLU מחזירה אפס, והנגזרת שלה שם היא אפס — ולכן $\\vec\\delta^{(1)}=\\vec 0$ וכל $W^{(1)}$ קפוא. וגם $W^{(2)}$ קפוא, כי הגרדיאנט שלו הוא $h^{(1)}\\delta^{(2)}$ ו־$h^{(1)}=0$."
          : R.alive < H
            ? "חלק מהנוירונים חיים וחלק מתים. מספיק נוירון חי אחד כדי שהלמידה תתחיל — ולכן אתחול סימטרי הוא תיקון תקף."
            : "כל הנוירונים פעילים, הגרדיאנטים שונים מאפס, והרשת לומדת."} />
      </Note>
      <Note><Rich text={"שלושת התיקונים שעובדים: **היסט חיובי**, **אתחול שמאפשר גם משקלים שליליים**, או **אקטיבציה שהנגזרת שלה לא מתאפסת** (למשל tanh או Leaky ReLU). התיקון שלא עובד: להפוך את הרשת ללינארית — אז היא כבר לא רשת רב־שכבתית אמיתית."} /></Note>
    </>
  );
}

/* ---------- 8. Threshold networks — exams 2026 Q1 and 2025 Q3 ---------- */
export function ThreshNet() {
  const [k, setK] = useState("eq42");
  const [x, setX] = useState(42);
  const [age, setAge] = useState(25);
  const [exp, setExp] = useState(6);
  const H = v => (v >= 0 ? 1 : 0);
  if (k === "eq42") {
    const h1 = H(x - 42), h2 = H(-x + 42), out = H(h1 + h2 - 1.5);
    return (
      <>
        <Seg label="איזו רשת" value={k} onChange={setK} options={[{ value: "eq42", label: "״1 אם הקלט שווה בדיוק 42״" }, { value: "hr", label: "המגייס" }]} />
        <Slider label="הקלט x" value={x} min={36} max={48} step={0.5} onChange={setX} show={fx(x, 1)} />
        <Tbl head={["נוירון", "מה הוא בודק", "הסכום המשוקלל", "הפלט"]}
          rows={[
            ["$h_1$", "$x\\ge 42$", fx(x - 42, 1), String(h1)],
            ["$h_2$", "$x\\le 42$", fx(42 - x, 1), String(h2)],
            ["$y$", "שניהם יחד (שער AND)", fx(h1 + h2 - 1.5, 1), String(out)]
          ]} />
        <Stats items={[["הפלט של הרשת", String(out), out ? "good" : undefined]]} />
        <Note tone={out ? "good" : undefined}>
          <Rich text={out
            ? "**הרשת מחזירה 1.** רק $x=42$ מקיים את שני האי־שוויונות בו־זמנית. שימי לב ש־Heaviside מחזירה 1 גם כשהארגומנט שווה בדיוק אפס — וזה בדיוק מה שמאפשר לתפוס נקודה בודדת על ציר רציף."
            : `כאן $x=${fx(x, 1)}$ מקיים רק אי־שוויון אחד, הסכום בשער הוא 1, וזה פחות מהסף 1.5.`} />
        </Note>
        <Note><Rich text={"המתכון: **כל אי־שוויון הוא נוירון אחד**, ואחריו שער לוגי שמחבר אותם. שתי בדיקות ועוד AND — ולכן שכבה חבויה אחת מספיקה, ובלי שכבה חבויה אי אפשר בכלל."} /></Note>
      </>
    );
  }
  const n1 = H(age - 20.5), n2 = H(age - 29.5), n3 = H(exp - 3.5), out = H(n1 - n2 + n3 - 1.5);
  return (
    <>
      <Seg label="איזו רשת" value={k} onChange={setK} options={[{ value: "eq42", label: "״1 אם הקלט שווה בדיוק 42״" }, { value: "hr", label: "המגייס" }]} />
      <div className="glab-controls">
        <Slider label="גיל המועמד" value={age} min={18} max={36} step={1} onChange={setAge} show={age} />
        <Slider label="שנות ניסיון" value={exp} min={0} max={12} step={1} onChange={setExp} show={exp} />
      </div>
      <Tbl head={["נוירון", "מה הוא בודק", "המשקל אל הפלט", "הפלט"]}
        rows={[
          ["$n_1$", "$x_1\\ge 21$", "+1", String(n1)],
          ["$n_2$", "$x_1\\ge 30$", "−1", String(n2)],
          ["$n_3$", "$x_2\\ge 4$", "+1", String(n3)],
          ["$y$", "סף $-1.5$", "—", String(out)]
        ]} />
      <Stats items={[["הסכום בנוירון הפלט", fx(n1 - n2 + n3, 0)], ["האם מזמינים לראיון", out ? "כן" : "לא", out ? "good" : "warn"]]} />
      <Note tone={out ? "good" : undefined}>
        <Rich text={out
          ? "שני התנאים מתקיימים, הסכום הוא 2, והוא עובר את הסף 1.5."
          : n2
            ? "המועמד עבר את גיל 30. הנוירון השלישי נכנס במשקל **שלילי** ומבטל את הראשון — ככה בונים ׳קטן מ־׳ מתוך שני ׳גדול מ־׳."
            : !n1 ? "המועמד צעיר מדי: הנוירון הראשון כבוי, והסכום לא יכול להגיע ל־1.5." : "חסרות שנות ניסיון."} />
      </Note>
    </>
  );
}

/* ---------- 9. Backprop step by step — exams 2024 Q8 and 2025 Q8 ---------- */
const NETS = {
  v4: {
    label: "רשת V4, מועד א׳ תשפ״ד",
    x: [0.8, 0.5, 0.1], y0: [12], eta: 0.1,
    W1: [[1, 0], [-1, -1], [0, 1]], W2: [[20], [4]],
    xn: ["x₁", "x₂", "x₃"], hn: ["z₁", "z₂"], yn: ["y"]
  },
  hands: {
    label: "רשת הידיים, מועד א׳ תשפ״ה",
    x: [2, 1], y0: [2, 0.5], eta: 0.2,
    W1: [[1, -0.5], [-0.5, 1]], W2: [[1, -0.5], [-0.5, 1]],
    xn: ["x שמאל", "x ימין"], hn: ["h₁", "h₂"], yn: ["y שמאל", "y ימין"]
  }
};
const relu = z => Math.max(0, z), drelu = z => (z > 0 ? 1 : 0);
export function BpStep() {
  const [k, setK] = useState("v4");
  const [s, setS] = useState(0);
  const N = NETS[k];
  const R = useMemo(() => {
    const z1 = N.W1[0].map((_, j) => N.x.reduce((a, v, i) => a + v * N.W1[i][j], 0));
    const h1 = z1.map(relu);
    const z2 = N.W2[0].map((_, j) => h1.reduce((a, v, i) => a + v * N.W2[i][j], 0));
    const y = z2.map(relu);
    const E = 0.5 * y.reduce((a, v, i) => a + (v - N.y0[i]) ** 2, 0);
    const d2 = y.map((v, i) => (v - N.y0[i]) * drelu(z2[i]));
    const d1 = z1.map((z, i) => d2.reduce((a, d, j) => a + d * N.W2[i][j], 0) * drelu(z));
    const g2 = h1.map((hv, i) => d2.map(d => hv * d));
    const g1 = N.x.map(xv => d1.map(d => xv * d));
    const n1 = N.W1.map((r, i) => r.map((v, j) => v - N.eta * g1[i][j]));
    const n2 = N.W2.map((r, i) => r.map((v, j) => v - N.eta * g2[i][j]));
    return { z1, h1, z2, y, E, d2, d1, g1, g2, n1, n2 };
  }, [k]);
  const STEPS = [
    "הזנה קדימה בשכבה החבויה",
    "הזנה קדימה בשכבת הפלט והשגיאה",
    "הדלתא של שכבת הפלט",
    "הדלתא של השכבה החבויה",
    "הגרדיאנטים",
    "המשקלים אחרי צעד אחד"
  ];
  const rows = [];
  if (s >= 1) rows.push(...N.hn.map((n, j) => [`${n}: סכום הקלטים`, fx(R.z1[j], 3), `ReLU → ${fx(R.h1[j], 3)}`]));
  if (s >= 2) { rows.push(...N.yn.map((n, j) => [`${n}: סכום הקלטים`, fx(R.z2[j], 3), `ReLU → ${fx(R.y[j], 3)}`])); rows.push(["השגיאה $\\varepsilon$", fx(R.E, 3), "חצי סכום ריבועי הפער"]); }
  if (s >= 3) rows.push(...N.yn.map((n, j) => [`$\\delta$ של ${n}`, fx(R.d2[j], 3), `$(y-y_0)\\cdot g'$`]));
  if (s >= 4) rows.push(...N.hn.map((n, j) => [`$\\delta$ של ${n}`, fx(R.d1[j], 3), R.d1[j] === 0 ? "נחסם: הנגזרת של ReLU שם היא אפס" : "נושא אחורה דרך המשקלים"]));
  if (s >= 5) {
    R.g1.forEach((r, i) => r.forEach((v, j) => rows.push([`גרדיאנט ${N.xn[i]} → ${N.hn[j]}`, fx(v, 3), `$x_i\\cdot\\delta_j$`])));
    R.g2.forEach((r, i) => r.forEach((v, j) => rows.push([`גרדיאנט ${N.hn[i]} → ${N.yn[j]}`, fx(v, 3), `$h_i\\cdot\\delta_j$`])));
  }
  if (s >= 6) { R.n1.forEach((r, i) => r.forEach((v, j) => rows.push([`המשקל החדש ${N.xn[i]} → ${N.hn[j]}`, fx(v, 3), `היה ${fx(N.W1[i][j], 3)}`]))); R.n2.forEach((r, i) => r.forEach((v, j) => rows.push([`המשקל החדש ${N.hn[i]} → ${N.yn[j]}`, fx(v, 3), `היה ${fx(N.W2[i][j], 3)}`]))); }
  return (
    <>
      <Seg label="איזו רשת" value={k} onChange={v => { setK(v); setS(0); }}
        options={Object.entries(NETS).map(([value, v]) => ({ value, label: v.label }))} />
      <div className="glab-actions">
        <button type="button" onClick={() => setS(Math.min(6, s + 1))}>{s === 0 ? "הצעד הראשון" : s < 6 ? `הצעד הבא: ${STEPS[s]}` : "סיימנו"}</button>
        <button type="button" onClick={() => setS(6)}>כל החישוב</button>
        <button type="button" onClick={() => setS(0)}>מחדש</button>
      </div>
      {s > 0 && <Tbl head={["מה מחשבים", "הערך", "איך"]} rows={rows} />}
      <Stats items={[["קצב הלמידה η", String(N.eta)], ["השלב", `${s} מתוך 6`], ["השגיאה", s >= 2 ? fx(R.E, 3) : "—"]]} />
      <Note>
        <Rich text={s === 0
          ? "לחצי צעד־צעד. בכל שלב נסי לחשב בעצמך לפני שאת פותחת."
          : s < 6 ? `עכשיו: **${STEPS[s - 1]}**.`
            : R.d1.some(v => v === 0)
              ? "**השורה החשובה ביותר:** דלתא אחת יצאה אפס, כי סכום הקלטים לנוירון הזה היה שלילי ו־ReLU חסמה אותו. כל המשקלים שנכנסים לנוירון הזה **לא זזו בכלל**."
              : "כל הדלתאות שונות מאפס, ולכן כל המשקלים זזו."} />
      </Note>
    </>
  );
}

/* ---------- 10. Softmax temperature — exam 2026 question 3 ---------- */
export function TempSoft() {
  const [li, setLi] = useState(0);
  const Q = [1, 2, 2.5, 4], names = ["פעולה א", "פעולה ב", "פעולה ג", "פעולה ד"];
  const cols = [C.blue, C.aqua, C.yellow, C.orange];
  const tau = 10 ** (li / 10);
  const e = Q.map(q => Math.exp((q - Math.max(...Q)) / tau));
  const Z = e.reduce((a, b) => a + b, 0), P = e.map(v => v / Z);
  const top = P.indexOf(Math.max(...P)), spread = Math.max(...P) - Math.min(...P);
  return (
    <>
      <Slider label="הטמפרטורה τ" value={li} min={-20} max={20} step={1} onChange={setLi} show={tau < 1 ? tau.toFixed(2) : tau.toFixed(1)} />
      <div className="glab-actions">
        <button type="button" onClick={() => setLi(-20)}>τ קטנה מאוד</button>
        <button type="button" onClick={() => setLi(0)}>τ = 1</button>
        <button type="button" onClick={() => setLi(20)}>τ גדולה מאוד</button>
      </div>
      <div className="clab-bars">
        {names.map((n, i) => (
          <div key={n}><span>{n} (Q={Q[i]})</span><i><b style={{ width: `${P[i] * 100}%`, background: cols[i] }} /></i><em><bdi>{(P[i] * 100).toFixed(1)}%</bdi></em></div>
        ))}
      </div>
      <Stats items={[["τ", tau < 1 ? tau.toFixed(3) : tau.toFixed(1)], ["הפעולה הנבחרת לרוב", names[top], "good"], ["הפרש בין הגבוה לנמוך", `${(spread * 100).toFixed(1)} אחוז`]]} />
      <Note>
        <Rich text={tau > 20
          ? "**$\\tau\\to\\infty$:** כל ההפרשים בין ערכי ה־$Q$ מתחלקים במספר ענק ונעלמים. ההתפלגות שואפת לאחידה — חקרנות מקסימלית, והערכים שנלמדו לא משפיעים בכלל."
          : tau < 0.05
            ? "**$\\tau\\to 0$:** ההפרשים מתנפחים, האיבר הגדול ביותר לוקח את הכול, וההסתברות נעשית דטרמיניסטית. זו מדיניות חמדנית לגמרי — בלי שום חקירה."
            : "בטווח הביניים: הפעולות הטובות מקבלות יותר, אבל לכולן נשארת הסתברות חיובית. **זו בדיוק הסיבה שעם $\\tau$ סופית המדיניות לא מתכנסת לאופטימלית** — תמיד נשאר סיכוי לבחור פעולה פחות טובה."} />
      </Note>
      <Note tone="good"><Rich text={"ולכן התשובה לסעיף האחרון: **כן, כדאי לשנות את $\\tau$ לאורך הלמידה** — להתחיל גבוה כדי לחקור, ולהוריד בהדרגה לקראת אפס כדי לנצל."} /></Note>
    </>
  );
}

/* ---------- 11. TD(0) on a chain — exam 2026 question 2 ---------- */
export function TdExam() {
  const [n, setN] = useState(3);
  const [ep, setEp] = useState(0);
  const eta = 0.5, R = 8;
  const V = useMemo(() => {
    const v = Array(n).fill(0);
    for (let e = 0; e < ep; e++) for (let t = 0; t < n - 1; t++) {
      const r = t === n - 2 ? R : 0, next = t + 1 === n - 1 ? 0 : v[t + 1];
      v[t] += eta * (r + next - v[t]);
    }
    return v;
  }, [n, ep]);
  const first = V.findIndex(v => v > 1e-9);
  const reached = V[0] > 1e-9;
  return (
    <>
      <div className="glab-controls">
        <Slider label="אורך המסלול n" value={n} min={3} max={9} step={1} onChange={v => { setN(v); setEp(0); }} show={n} />
      </div>
      <div className="glab-actions">
        <button type="button" onClick={() => setEp(ep + 1)}>אפיזודה אחת</button>
        <button type="button" onClick={() => setEp(ep + 10)}>עשר אפיזודות</button>
        <button type="button" onClick={() => setEp(0)}>מהתחלה</button>
      </div>
      <Plot height={230} x={[1, n]} y={[0, 9]} xTicks={range(1, n, n - 1)} yTicks={[0, 4, 8]}
        xLabel="state index" yLabel="V(s)" desc="ערכי המצבים לאורך המסלול" legend={false}
        marks={[{ y: R, label: "R = 8", color: C.gray }]}
        series={[{ name: "V", color: C.blue, pts: V.map((v, i) => [i + 1, v]) }, { name: "", color: C.orange, dots: true, r: 5, pts: V.map((v, i) => [i + 1, v]) }]} />
      <Tbl head={["מצב", ...V.map((_, i) => `s${i + 1}`)]} rows={[["הערך", ...V.map(v => fx(v, 3))]]} />
      <Stats items={[
        ["אפיזודות שרצו", String(ep)],
        ["המצב הרחוק ביותר שכבר קיבל ערך", first < 0 ? "אף אחד" : `s${first + 1}`],
        [`הערך של s1`, fx(V[0], 3), reached ? "good" : "warn"],
        ["אפיזודות דרושות", String(n - 1)]
      ]} />
      <Note tone={reached ? "good" : "warn"}>
        <Rich text={ep === 0
          ? "כל הערכים מתחילים באפס. לחצי ׳אפיזודה אחת׳ וראי לאן הגמול מגיע."
          : !reached
            ? `אחרי ${ep} אפיזודות הגמול חלחל אחורה רק עד s${first + 1}. **TD(0) מזיז את המידע מצב אחד אחורה בכל אפיזודה** — ולכן דרושות ${n - 1} אפיזודות כדי ש־s1 יקבל ערך חיובי.`
            : `s1 קיבל ערך אחרי ${n - 1} אפיזודות בדיוק. בטווח הארוך כל המצבים מתכנסים ל־8, כי $\\gamma=1$ ולכן כל מצב ״סופג״ את כל הגמול שעוד יבוא אחריו.`} />
      </Note>
      <Note><Rich text={"וזו גם התשובה לרון: $\\sum_t V(s_t)$ אינו סכום הגמולים. כאן הסכום הוא 16 ולא 8, כי **כל מצב סופר את אותו גמול מחדש**."} /></Note>
    </>
  );
}

export const EXAM_WIDGETS = {
  ifneuron: IfNeuron, rocpoint: RocPoint, mushroom: Mushroom, mtbayes: MtBayes,
  genridge: GenRidge, gdrate: GdRate, deadrelu: DeadRelu, threshnet: ThreshNet,
  bpstep: BpStep, tempsoft: TempSoft, tdexam: TdExam
};
