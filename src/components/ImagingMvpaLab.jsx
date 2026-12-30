import React, { useMemo, useState } from "react";
import { Rich, Seg, Note, Slider, Check, Stats, C, rng } from "./labKit";

/*
 * Lesson 10 — advanced analysis: adaptation, MVPA, searchlight, RSA,
 * and the clinical sequences at the end of the deck.
 * Every <svg> is forced to LTR: an RTL svg pushes start-anchored text off-canvas.
 */

const LTR = { direction: "ltr" };
const r2 = (x) => Math.round(x * 100) / 100;

/* ----------------------------------------------------------------- 1. crowd */

const COLS = 6, ROWS = 4, NPV = 16;
const ORI = [
  { id: "v", deg: 0, he: "אנכי" },
  { id: "d", deg: 45, he: "אלכסוני" },
  { id: "h", deg: 90, he: "אופקי" },
];

// tuning of one neuron: orientation space has a period of 180 degrees
const tune = (pref, stim) => {
  const d = ((pref - stim) * Math.PI) / 90;
  return Math.pow((Math.cos(d) + 1) / 2, 3);
};

function buildCrowd() {
  const rand = rng(31).u;
  const voxels = [];
  for (let i = 0; i < COLS * ROWS; i++) {
    const bias = rand() * 180;
    const cells = [];
    for (let k = 0; k < NPV; k++) {
      cells.push({
        pref: (bias + (rand() - 0.5) * 150 + 180) % 180,
        jx: rand(),
        jy: rand(),
      });
    }
    voxels.push(cells);
  }
  return voxels;
}

function pearson(a, b) {
  const n = a.length;
  const ma = a.reduce((s, v) => s + v, 0) / n;
  const mb = b.reduce((s, v) => s + v, 0) / n;
  let num = 0, da = 0, db = 0;
  for (let i = 0; i < n; i++) {
    num += (a[i] - ma) * (b[i] - mb);
    da += (a[i] - ma) ** 2;
    db += (b[i] - mb) ** 2;
  }
  return num / Math.sqrt(da * db || 1);
}

export function VoxelCrowd() {
  const [stim, setStim] = useState("v");
  const [view, setView] = useState("cells");
  const voxels = useMemo(buildCrowd, []);
  const deg = ORI.find((o) => o.id === stim).deg;

  const patterns = useMemo(() => {
    const out = {};
    ORI.forEach((o) => {
      out[o.id] = voxels.map(
        (cells) => cells.reduce((s, c) => s + tune(c.pref, o.deg), 0) / NPV
      );
    });
    return out;
  }, [voxels]);

  const patt = patterns[stim];
  const mean = patt.reduce((s, v) => s + v, 0) / patt.length;
  const corr = pearson(patt, patterns.v);
  const lo = Math.min(...patt), hi = Math.max(...patt);

  const heat = (v) => {
    const t = (v - lo) / (hi - lo || 1);
    // one hue, light to dark: weak -> pale yellow, strong -> deep orange
    const r = Math.round(252 - 20 * t), g = Math.round(224 - 120 * t), b = Math.round(130 - 110 * t);
    return `rgb(${r},${g},${b})`;
  };

  const CW = 96, CH = 68;

  return (
    <>
      <div className="glab-controls">
        <Seg label="הגירוי שמוצג כרגע" value={stim} onChange={setStim}
          options={ORI.map((o) => ({ value: o.id, label: o.he }))} />
        <Seg label="מה מציגים" value={view} onChange={setView}
          options={[
            { value: "cells", label: "הנוירונים" },
            { value: "mean", label: "הממוצע" },
            { value: "patt", label: "התבנית" },
          ]} />
      </div>

      <div className="glab-plot">
        <svg style={LTR} viewBox="0 0 600 310" role="img"
          aria-label="רשת ווקסלים ובתוכה נוירונים בעלי העדפות כיוון">
          {voxels.map((cells, i) => {
            const cx = 10 + (i % COLS) * (CW + 2);
            const cy = 10 + Math.floor(i / COLS) * (CH + 2);
            if (view !== "cells") {
              return (
                <g key={i}>
                  <rect x={cx} y={cy} width={CW} height={CH} rx="4"
                    fill={view === "patt" ? heat(patt[i]) : heat(mean)}
                    stroke="#fff" strokeWidth="2" />
                </g>
              );
            }
            return (
              <g key={i}>
                <rect x={cx} y={cy} width={CW} height={CH} rx="4"
                  fill="#f2f0ea" stroke="#fff" strokeWidth="2" />
                {cells.map((c, k) => {
                  const a = tune(c.pref, deg);
                  const x = cx + 10 + (k % 4) * 24 + c.jx * 10;
                  const y = cy + 12 + Math.floor(k / 4) * 14 + c.jy * 6;
                  return (
                    <circle key={k} cx={x} cy={y} r={a > 0.55 ? 5 : 2.4}
                      fill={a > 0.55 ? C.aqua : "#c3c9c5"} opacity={a > 0.55 ? 0.95 : 0.7} />
                  );
                })}
              </g>
            );
          })}
          <text x="10" y="304" fontSize="12" fill={C.gray}>
            {view === "cells" ? "כל נקודה היא נוירון · המודגשים מגיבים לגירוי הנוכחי"
              : view === "mean" ? "כל ריבוע צבוע בממוצע של כל ה־ROI"
              : "כל ריבוע צבוע בתגובה של אותו ווקסל"}
          </text>
        </svg>
      </div>

      <Stats items={[
        ["ממוצע כל ה־ROI", r2(mean)],
        ["קורלציה לתבנית של הגירוי האנכי", r2(corr), corr > 0.6 ? "good" : "warn"],
      ]} />

      <Note tone={view === "patt" ? "good" : undefined}>
        {view === "mean"
          ? "הממוצע כמעט לא זז בין שלושת הגירויים — זה בדיוק מה שניתוח חד־משתני רואה, ולכן הוא לא יכול להבדיל ביניהם."
          : view === "patt"
          ? "התבנית כן משתנה: אותם ווקסלים בדיוק, אבל סדר העוצמות ביניהם שונה. זאת המידע ש־MVPA קורא."
          : "בכל ווקסל יש אוכלוסיות מעורבות. החליפי את הגירוי וראי שהנוירונים המגיבים מתחלפים, גם כשמספרם הכולל נשאר דומה."}
      </Note>
    </>
  );
}

/* ------------------------------------------------------------ 2. adaptation */

const POP = {
  sel: { he: "סלקטיביים לזווית", short: "סלקטיביים" },
  inv: { he: "אינווריאנטיים לזווית", short: "אינווריאנטיים" },
};

export function AdaptGrid() {
  const [pop, setPop] = useState("sel");
  const [epoch, setEpoch] = useState("same");

  const high = pop === "sel" && epoch === "diff";
  const signal = high ? 88 : pop === "inv" ? 30 : epoch === "same" ? 26 : 88;
  const why = high
    ? "כל זווית חדשה מגייסת תת־אוכלוסייה אחרת, שעדיין לא הספיקה להתעייף. האות חוזר לעלות."
    : pop === "inv"
    ? "אותם נוירונים מגיבים לכל הזוויות, ולכן הם ממשיכים להתעייף גם כשהתמונה מתחלפת. האות נשאר נמוך."
    : "אותה תמונה חוזרת ומגיעה לאותה תת־אוכלוסייה שוב ושוב. היא מסתגלת והאות יורד.";

  // four tuning curves for the selective population, one broad curve for the invariant one
  const curves = pop === "sel"
    ? [-60, -20, 20, 60].map((c, i) => ({ c, on: epoch === "diff" || i === 2 }))
    : [{ c: 0, on: true, broad: true }];

  const path = (c, broad) => {
    const pts = [];
    for (let x = -90; x <= 90; x += 4) {
      const w = broad ? 120 : 34;
      const y = Math.exp(-((x - c) ** 2) / (2 * w * w));
      pts.push(`${(x + 90) * 2.4 + 40},${150 - y * (broad ? 60 : 100)}`);
    }
    return "M" + pts.join(" L");
  };

  return (
    <>
      <div className="glab-controls">
        <Seg label="מה קורה לנוירונים באזור" value={pop} onChange={setPop}
          options={[{ value: "sel", label: POP.sel.he }, { value: "inv", label: POP.inv.he }]} />
        <Seg label="מה מוצג ברצף" value={epoch} onChange={setEpoch}
          options={[
            { value: "same", label: "אותה תמונה שוב ושוב" },
            { value: "diff", label: "זוויות מתחלפות" },
          ]} />
      </div>

      <div className="glab-plot">
        <svg style={LTR} viewBox="0 0 620 200" role="img"
          aria-label="עקומות כוונון של האוכלוסייה והאות הנמדד">
          <line x1="40" y1="155" x2="472" y2="155" stroke={C.ink} strokeWidth="1.6" />
          <line x1="40" y1="40" x2="40" y2="155" stroke={C.ink} strokeWidth="1.6" />
          {curves.map((cv, i) => (
            <path key={i} d={path(cv.c, cv.broad)} fill="none" strokeWidth={cv.on ? 3 : 2}
              stroke={cv.on ? [C.blue, C.orange, C.aqua, C.red][i % 4] : "#cfd6d2"}
              strokeDasharray={cv.on ? "none" : "5 4"} />
          ))}
          <text x="40" y="176" fontSize="12" fill={C.gray}>-90</text>
          <text x="440" y="176" fontSize="12" fill={C.gray}>90</text>
          <text x="214" y="176" fontSize="12.5" fill={C.ink} fontWeight="600">viewing angle</text>
          <text x="34" y="34" fontSize="12.5" fill={C.ink} fontWeight="600">Firing rate</text>

          <rect x="520" y={150 - signal} width="58" height={signal} rx="5"
            fill={high ? C.aqua : C.orange} />
          <line x1="512" y1="150" x2="594" y2="150" stroke={C.ink} strokeWidth="1.6" />
          <text x="549" y="172" fontSize="12" textAnchor="middle" fill={C.gray}>
            {high ? "אות גבוה" : "אות נמוך"}
          </text>
          <text x="549" y="32" fontSize="12.5" textAnchor="middle" fill={C.ink} fontWeight="600">BOLD</text>
        </svg>
      </div>

      <Note tone={high ? "good" : "warn"}>{why}</Note>
      <Note>
        <Rich text={"ההיסק עובד הפוך: אם האות **התאושש** כשהחלפנו משהו בגירוי — סימן שהאזור מבחין בין הדברים האלה. אם הוא נשאר נמוך — האזור מתייחס אליהם כאל אותו דבר."} />
      </Note>
    </>
  );
}

/* --------------------------------------------------------- 3. voxel space */

const CLOUDS = [
  { id: "left", he: "שמאלה", col: C.red, mx: 0.72, my: 0.74 },
  { id: "up", he: "למעלה", col: C.blue, mx: 0.52, my: 0.32 },
  { id: "right", he: "ימינה", col: C.aqua, mx: 0.28, my: 0.62 },
];

export function VoxelSpace() {
  const [dims, setDims] = useState("2");
  const [rings, setRings] = useState(true);
  const [test, setTest] = useState(false);

  const pts = useMemo(() => {
    const rand = rng(7).u;
    const out = [];
    CLOUDS.forEach((cl) => {
      for (let i = 0; i < 26; i++) {
        const g = () => (rand() + rand() + rand() - 1.5) * 0.105;
        out.push({ cl: cl.id, col: cl.col, x: cl.mx + g(), y: cl.my + g(), j: rand() });
      }
    });
    return out;
  }, []);

  const X = (v) => 70 + v * 430;
  const Y = (v) => 250 - v * 200;
  const one = dims === "1";

  // the test point sits inside the "left" cloud
  const tp = { x: 0.68, y: 0.70 };

  return (
    <>
      <div className="glab-controls">
        <Seg label="כמה ווקסלים לוקחים בחשבון" value={dims} onChange={setDims}
          options={[{ value: "1", label: "ווקסל אחד" }, { value: "2", label: "שני ווקסלים" }]} />
      </div>
      <div className="glab-actions">
        <Check label="סמני את שלוש הקבוצות" checked={rings} onChange={setRings} />
        <Check label="הוסיפי מדידה חדשה לסיווג" checked={test} onChange={setTest} />
      </div>

      <div className="glab-plot">
        <svg style={LTR} viewBox="0 0 560 300" role="img"
          aria-label="מרחב התגובות של ווקסל אחד מול שני ווקסלים">
          <rect x="60" y="30" width="450" height="230" fill="#11161a" rx="6" />
          <line x1="70" y1="252" x2="505" y2="252" stroke="#9fb0c0" strokeWidth="1.4" />
          {!one && <line x1="70" y1="40" x2="70" y2="252" stroke="#9fb0c0" strokeWidth="1.4" />}

          {rings && !one && CLOUDS.map((cl) => (
            <circle key={cl.id} cx={X(cl.mx)} cy={Y(cl.my)} r="52"
              fill="none" stroke={cl.col} strokeWidth="2" opacity="0.9" />
          ))}

          {pts.map((p, i) => (
            <circle key={i} cx={X(p.x)} cy={one ? 150 + p.j * 90 : Y(p.y)} r="3.4" fill={p.col} />
          ))}

          {/* names, so identity never rests on colour alone */}
          {!one && CLOUDS.map((cl) => (
            <text key={cl.id}
              x={X(cl.mx) + (cl.id === "right" ? -66 : cl.id === "left" ? 62 : -76)}
              y={cl.id === "up" ? Y(cl.my) + 10 : Y(cl.my) - 58}
              fontSize="14" fill={cl.col} textAnchor="middle">{cl.id}</text>
          ))}

          {test && (
            <g>
              <circle cx={X(tp.x)} cy={one ? 206 : Y(tp.y)} r="6" fill="#fff" stroke="#11161a" strokeWidth="2" />
              <line x1={X(tp.x) + 8} y1={one ? 200 : Y(tp.y) - 6} x2={X(tp.x) + 58} y2={one ? 170 : Y(tp.y) - 44}
                stroke="#fff" strokeWidth="1.6" />
              <text x={X(tp.x) + 62} y={one ? 166 : Y(tp.y) - 46} fontSize="13" fill="#fff">
                {one ? "?" : "left"}
              </text>
            </g>
          )}

          <text x="287" y="282" fontSize="12.5" textAnchor="middle" fill={C.gray}>
            Response Amplitude (voxel 2)
          </text>
          {!one && (
            <text x="46" y="146" fontSize="12.5" textAnchor="middle" fill={C.gray}
              transform="rotate(-90 46 146)">Response Amplitude (voxel 1)</text>
          )}
        </svg>
      </div>

      <Note tone={one ? "warn" : "good"}>
        {one
          ? "ווקסל אחד נותן ציר אחד. שלוש הקבוצות נשפכות זו לתוך זו, ומדידה חדשה יכולה להיות כמעט כל דבר."
          : "אותם נתונים בדיוק, עכשיו בשני צירים. הקבוצות נפרדות, ומדידה חדשה נופלת בבירור בתוך אחת מהן. זה כל הרעיון של MVPA: לא חוזק האות, אלא השילוב."}
      </Note>
    </>
  );
}

/* --------------------------------------------------------- 4. searchlight */

const GW = 16, GH = 9;

export function Searchlight() {
  const [rad, setRad] = useState(2);
  const [show, setShow] = useState("both");

  const truth = useMemo(() => {
    const blobs = [[4, 3, 1.6], [11, 5, 2.2], [13, 2, 1.1]];
    const m = [];
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      let v = 0;
      blobs.forEach(([bx, by, br]) => {
        const d = Math.hypot(x - bx, y - by);
        if (d < br) v = Math.max(v, 1 - d / (br * 1.3));
      });
      m.push(v);
    }
    return m;
  }, []);

  const acc = useMemo(() => {
    const m = [];
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
      let s = 0, n = 0;
      for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
        if (Math.hypot(dx, dy) > rad) continue;
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue;
        s += truth[ny * GW + nx]; n++;
      }
      m.push(n ? s / n : 0);
    }
    return m;
  }, [truth, rad]);

  const hit = acc.filter((v) => v > 0.12).length;
  const real = truth.filter((v) => v > 0.12).length;

  const Grid = ({ data, label, hue }) => (
    <div className="gmap-col">
      <svg style={LTR} viewBox={`0 0 ${GW * 20 + 4} ${GH * 20 + 22}`} role="img" aria-label={label}>
        {data.map((v, i) => {
          const t = Math.min(1, v * 1.5);
          const col = hue === "warm"
            ? `rgb(${Math.round(250 - 10 * t)},${Math.round(246 - 150 * t)},${Math.round(236 - 210 * t)})`
            : `rgb(${Math.round(244 - 200 * t)},${Math.round(248 - 90 * t)},${Math.round(244 - 170 * t)})`;
          return <rect key={i} x={(i % GW) * 20 + 2} y={Math.floor(i / GW) * 20 + 2}
            width="18" height="18" rx="2" fill={col} stroke="#fff" strokeWidth="1" />;
        })}
        <text x="2" y={GH * 20 + 18} fontSize="12" fill={C.gray}>{label}</text>
      </svg>
    </div>
  );

  return (
    <>
      <div className="glab-controls">
        <Slider label="רדיוס הכדור שמחליק על פני הקורטקס" value={rad} min={1} max={4} step={1}
          onChange={setRad} show={`${rad}`} />
        <Seg label="מה להציג" value={show} onChange={setShow}
          options={[
            { value: "both", label: "השוואה" },
            { value: "truth", label: "המידע האמיתי" },
            { value: "acc", label: "מפת הדיוק" },
          ]} />
      </div>

      <div className="gmap-two">
        {show !== "acc" && <Grid data={truth} label="היכן המידע באמת נמצא" hue="cool" />}
        {show !== "truth" && <Grid data={acc} label="מה ה־searchlight מוצא" hue="warm" />}
      </div>

      <Stats items={[
        ["משבצות שבאמת נושאות מידע", real],
        ["משבצות שנצבעות במפה", hit, hit > real * 2.2 ? "warn" : "good"],
      ]} />

      <Note tone={rad >= 3 ? "warn" : "good"}>
        {rad >= 3
          ? "כדור גדול מגדיל רגישות אבל מורח: המפה נצבעת הרבה מעבר לאזור שבאמת נושא את המידע, ושני מוקדים קרובים מתאחדים לאחד."
          : "כדור קטן נותן מפה חדה יותר, אבל בכל עמדה יש בו פחות ווקסלים — ולכן פחות כוח לזהות מידע חלש."}
      </Note>
      <Note>
        <Rich text={"Searchlight מריץ את אותו ניתוח רב־משתני סביב **כל** ווקסל במוח, במקום רק ב־ROI שהוגדר מראש. הערך שנצבע שייך למרכז הכדור, לא לווקסל שתרם אותו."} />
      </Note>
    </>
  );
}

/* ---------------------------------------------------------------- 5. RDM */

const STIM = [
  { he: "פנים א", cat: "face", size: "big" },
  { he: "פנים ב", cat: "face", size: "small" },
  { he: "בית א", cat: "house", size: "big" },
  { he: "בית ב", cat: "house", size: "small" },
  { he: "כלי א", cat: "tool", size: "big" },
  { he: "כלי ב", cat: "tool", size: "small" },
];

export function RdmLab() {
  const [code, setCode] = useState("cat");

  const rand = useMemo(() => rng(19).u, []);
  const noise = useMemo(() => STIM.map(() => STIM.map(() => rand() * 0.25)), [rand]);

  const dis = (i, j) => {
    if (i === j) return 0;
    const a = STIM[i], b = STIM[j];
    const base = code === "cat" ? (a.cat === b.cat ? 0.2 : 0.9)
      : code === "size" ? (a.size === b.size ? 0.2 : 0.9)
      : 0.55;
    return Math.min(1, Math.max(0, base + noise[Math.min(i, j)][Math.max(i, j)] - 0.12));
  };

  // dissimilarity is a magnitude, so one hue, light to dark
  const col = (v) => {
    const t = Math.min(1, Math.max(0, v));
    return `rgb(${Math.round(253 - 18 * t)},${Math.round(243 - 139 * t)},${Math.round(230 - 180 * t)})`;
  };

  const S = 46, PAD = 86, TOP = 56;

  return (
    <>
      <div className="glab-controls">
        <Seg label="לפי מה האזור הזה מארגן את העולם" value={code} onChange={setCode}
          options={[
            { value: "cat", label: "לפי קטגוריה" },
            { value: "size", label: "לפי גודל" },
            { value: "none", label: "לא מארגן כלום" },
          ]} />
      </div>

      <div className="glab-plot">
        <svg style={LTR} viewBox={`0 ${TOP} ${PAD + S * 6 + 12} ${PAD + S * 6 + 12 - TOP}`} role="img"
          aria-label="מטריצת חוסר דמיון בין הגירויים">
          {STIM.map((s, i) => (
            <g key={`h${i}`}>
              <text x={PAD + i * S + S / 2} y={PAD - 12} fontSize="12" textAnchor="middle" fill={C.ink}>{s.he}</text>
              <text x={PAD - 10} y={PAD + i * S + S / 2 + 4} fontSize="12" textAnchor="end" fill={C.ink}>{s.he}</text>
            </g>
          ))}
          {STIM.map((_, i) => STIM.map((__, j) => (
            <rect key={`${i}-${j}`} x={PAD + j * S} y={PAD + i * S} width={S - 2} height={S - 2} rx="3"
              fill={col(dis(i, j))} stroke="#fff" strokeWidth="2" />
          )))}
        </svg>
      </div>

      <Note tone={code === "none" ? "warn" : "good"}>
        <Rich text={code === "cat"
          ? "ריבועים בהירים בתוך כל קטגוריה, כהים בין קטגוריות: הגיאומטריה אומרת שהאזור הזה מקודד **מה** זה, ולא כמה גדול הוא."
          : code === "size"
          ? "עכשיו הבהירות נופלת לפי גודל ולא לפי קטגוריה. אותם ווקסלים, ארגון אחר לגמרי של המרחב."
          : "בלי מבנה הכול נראה אותו דבר. סיווג היה אומר כאן רק שאי אפשר להפריד, ו־RSA מראה למה: אין גיאומטריה."} />
      </Note>
      <Note>
        <Rich text={"ההבדל בין סיווג ל־RSA: סיווג שואל **האם** אפשר להפריד בין שני תנאים. RSA שואל **איך כל התנאים מסודרים זה ביחס לזה**, ומאפשר להשוות את המבנה הזה בין אזורים, בין נבדקים, ואפילו למודל חישובי."} />
      </Note>
    </>
  );
}

/* --------------------------------------------- 6. clinical sequences, late */

const TIMES = [
  { id: "t3", he: "שלוש שעות" },
  { id: "t11", he: "אחת־עשרה שעות" },
  { id: "t72", he: "שבעים ושתיים שעות" },
];

const SEQ = {
  dwi: {
    en: "DWI", he: "דיפוזיה",
    job: "מראה היכן תנועת המים נחסמה. זה הרצף הראשון שנדלק בשבץ איסכמי.",
    look: { t3: ["בהיר מאוד", 0.92], t11: ["בהיר מאוד", 0.95], t72: ["עדיין בהיר", 0.75] },
  },
  adc: {
    en: "ADC", he: "מפת מקדם הדיפוזיה",
    job: "מודדת את עוצמת הדיפוזיה עצמה. דיפוזיה מוגבלת אמיתית נראית כהה.",
    look: { t3: ["כהה", 0.08], t11: ["כהה", 0.1], t72: ["מתחיל להתבהר", 0.4] },
  },
  flair: {
    en: "FLAIR", he: "דיכוי נוזל",
    job: "רגיש למים ברקמה אבל מחשיך את ה־CSF. מתעורר רק כעבור כמה שעות.",
    look: { t3: ["עדיין תקין", 0.22], t11: ["בהיר", 0.78], t72: ["בהיר מאוד", 0.9] },
  },
  swi: {
    en: "SWI", he: "רגישות מגנטית",
    job: "מגלה חומרים בעלי רגישות מגנטית שונה: תוצרי דם, ברזל וסידן.",
    look: { t3: ["ורידים ודימום", 0.3], t11: ["ורידים ודימום", 0.3], t72: ["ורידים ודימום", 0.3] },
  },
  mra: {
    en: "MRA", he: "אנגיוגרפיה",
    job: "מצלם את חלל כלי הדם עצמו, ומראה היכן העורק חסום.",
    look: { t3: ["העורק חסום", 0.5], t11: ["חסימה חלקית", 0.6], t72: ["הזרימה חזרה", 0.85] },
  },
};

export function SeqLab() {
  const [t, setT] = useState("t3");
  const [s, setS] = useState("dwi");
  const seq = SEQ[s];
  const [look, bright] = seq.look[t];
  const window = t === "t3";

  const shade = Math.round(255 * bright);

  return (
    <>
      <div className="glab-controls">
        <Seg label="כמה זמן עבר מתחילת השבץ" value={t} onChange={setT}
          options={TIMES.map((x) => ({ value: x.id, label: x.he }))} />
        <Seg label="באיזה רצף מסתכלים" value={s} onChange={setS}
          options={Object.entries(SEQ).map(([k, v]) => ({ value: k, label: v.en }))} />
      </div>

      <div className="glab-plot">
        <svg style={LTR} viewBox="0 0 420 220" role="img" aria-label="איך נראית הפגיעה ברצף שנבחר">
          <rect x="0" y="0" width="420" height="220" fill="#0d0f10" rx="6" />
          <ellipse cx="210" cy="110" rx="118" ry="88" fill="#6e7478" />
          <ellipse cx="210" cy="110" rx="112" ry="82" fill="#8d9499" />
          <path d="M210 40 L210 180" stroke="#5f666a" strokeWidth="3" />
          <ellipse cx="197" cy="100" rx="9" ry="28" fill="#e8eced" />
          <ellipse cx="223" cy="100" rx="9" ry="28" fill="#e8eced" />
          <ellipse cx="276" cy="122" rx="32" ry="25" fill={`rgb(${shade},${shade},${shade})`} />
          <text x="16" y="206" fontSize="12.5" fill="#cfd6d8">{seq.en}</text>
        </svg>
      </div>

      <Stats items={[
        ["הרצף", seq.en],
        ["מה רואים", look],
      ]} />

      <Note>{seq.job}</Note>
      {(s === "dwi" || s === "flair") && (
        <Note tone={window ? "good" : "warn"}>
          {window
            ? "בשלוש שעות ה־DWI כבר בהיר אבל ה־FLAIR עדיין תקין. הפער הזה אומר שהשבץ צעיר, ולכן עדיין בחלון שבו טיפול להחזרת הזרימה יכול להציל רקמה."
            : "ברגע שה־FLAIR נדלק, האירוע כבר אינו צעיר. הפער בין DWI ל־FLAIR נסגר, וחלון הטיפול לרוב נסגר איתו."}
        </Note>
      )}
    </>
  );
}

export const MVPA_WIDGETS = {
  voxelcrowd: VoxelCrowd,
  adaptgrid: AdaptGrid,
  voxelspace: VoxelSpace,
  searchlight: Searchlight,
  rdmlab: RdmLab,
  seqlab: SeqLab,
};

export default MVPA_WIDGETS;
