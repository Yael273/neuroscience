import React from "react";
import { Rich } from "./labKit";

/*
 * A compact "where is it" illustration: a lateral view of the left hemisphere
 * with one named region lit up, next to a line saying where it sits.
 * A section opts in with  locator: "s1"  or  locator: ["s1", "m1"].
 * Rendered by LessonSummaryV2 right after the bottom line.
 */

const INK = "#163c2b";
const GREY = "#aebcb5";
const FILL = "#f3f7f5";
const EDGE = "#c6d5ce";

/* the silhouette and the landmarks, anterior on the left */
const OUTLINE =
  "M42 104 C40 58 76 28 128 24 C184 18 238 38 262 76 C276 100 272 124 252 142 " +
  "C230 160 190 166 152 162 C116 158 84 158 66 142 C48 128 42 118 42 104 Z";
const LATERAL_FISSURE = "M70 122 C104 140 158 140 196 114";
const CENTRAL_SULCUS = "M172 30 C164 56 152 88 142 114";
const M1_BAND = "M160 32 C152 58 140 90 130 116";
const S1_BAND = "M184 32 C176 58 164 90 154 112";
/* light gyral texture, so the shape reads as a brain */
const GYRI = [
  "M60 72 C82 58 104 56 122 64",
  "M52 94 C74 84 96 84 114 90",
  "M58 116 C76 110 94 112 108 120",
  "M198 46 C218 54 234 68 244 86",
  "M206 96 C226 92 244 96 256 106",
  "M212 128 C230 124 246 128 254 136",
  "M92 148 C118 156 148 157 176 150",
  "M100 132 C124 140 150 141 172 134",
];

/* kind: band (a gyrus), spot (a patch on S1), area (a lobe), deep (below the surface) */
const REGIONS = {
  s1: {
    kind: "band", path: S1_BAND, colour: "#e03b3b",
    name: "S1", he: "הקורטקס הסומטוסנסורי הראשוני",
    where: "הגירוס הפוסט-צנטרלי, **מאחורי** הסולקוס המרכזי, באונה הפריאטלית",
    fn: "מפת הגוף המפורטת במוח. ה-ROI המרכזי של המאמר.",
  },
  m1: {
    kind: "band", path: M1_BAND, colour: "#257de0",
    name: "M1", he: "הקורטקס המוטורי הראשוני",
    where: "הגירוס הפרה-צנטרלי, **לפני** הסולקוס המרכזי. אזור ברודמן 4",
    fn: "ביצוע התנועה. כל האנליזות שוחזרו גם בו.",
  },
  ba3b: {
    kind: "sulcus", colour: "#b02a2a",
    name: "BA3b", he: "אזור ברודמן 3b",
    where: "על הדופן **האחורית** של הסולקוס המרכזי — בתוך החריץ, לא על פני השטח",
    fn: "התת-אזור של S1 עם המיפוי המדויק ביותר. חולק ל-49 מקטעים.",
  },
  hand: {
    kind: "spot", at: [171, 71], colour: "#e03b3b",
    name: "Hand area", he: "אזור היד ב-S1",
    where: "החלק האמצעי של הרצועה הסומטוסנסורית, בין הגו לפנים",
    fn: "האזור שאיבד את הקלט ההיקפי בקטיעה.",
  },
  lips: {
    kind: "spot", at: [159, 101], colour: "#2a6fd6",
    name: "Lip area", he: "אזור השפתיים ב-S1",
    where: "לטרלית לאזור היד, נמוך יותר על הרצועה, לכיוון החריץ הלטרלי",
    fn: "השכן של אזור היד — ולכן החשוד שהיה אמור לפלוש אליו.",
  },
  feet: {
    kind: "spot", at: [182, 38], colour: "#0b8a6a",
    name: "Foot area", he: "אזור כף הרגל ב-S1",
    where: "בראש הרצועה, וממשיך אל הפן המדיאלי של ההמיספרה",
    fn: "שימש במאמר כתנאי השוואה לאיבר אחר בגוף.",
  },
  thalamus: {
    kind: "deep", at: [138, 106], colour: "#7c4dbe",
    name: "Thalamus (VPL)", he: "התלמוס, גרעין VPL",
    where: "עמוק במרכז המוח, **מתחת** לקורטקס ולא עליו",
    fn: "תחנת הממסר שמעבירה תחושה מהגוף אל שכבה IV של S1.",
  },
  v1: {
    kind: "spot", at: [254, 110], colour: "#f2a600",
    name: "V1", he: "הקורטקס הראייתי הראשוני",
    where: "באונה האוקסיפיטלית, סביב ה-calcarine sulcus. אזור ברודמן 17",
    fn: "כאן מצאו הובל וויזל את עמודות הדומיננטיות העינית.",
  },
  parietal: {
    kind: "area", d: "M186 30 C226 38 256 58 266 92 C272 114 260 134 232 140 C208 144 192 132 188 110 Z",
    colour: "#00b894",
    name: "Parietal lobe", he: "האונה הפריאטלית",
    where: "מאחורי הסולקוס המרכזי ומעל החריץ הלטרלי",
    fn: "מכילה את S1 ואת הקורטקס האסוציאטיבי הסומטוסנסורי.",
  },
  frontal: {
    kind: "area", d: "M43 102 C41 58 76 28 126 24 C146 23 158 26 164 32 L132 116 C104 130 60 128 43 102 Z",
    colour: "#f47230",
    name: "Frontal lobe", he: "האונה הפרונטלית",
    where: "לפני הסולקוס המרכזי ומעל החריץ הלטרלי",
    fn: "מכילה את M1 ואת הקורטקס הפרה-פרונטלי.",
  },
  temporal: {
    kind: "area", d: "M70 124 C104 142 158 142 196 116 C204 138 188 158 152 162 C116 158 84 158 70 144 Z",
    colour: "#f2a600",
    name: "Temporal lobe", he: "האונה הטמפורלית",
    where: "מתחת לחריץ הלטרלי (Sylvian fissure)",
    fn: "מכילה את A1 ואת אזור ורניקה.",
  },
  hypothalamus: {
    kind: "deep", at: [126, 124], colour: "#f47230",
    name: "Hypothalamus", he: "ההיפותלמוס",
    where: "עמוק במוח, **מתחת** לתלמוס ומעט לפניו, ממש מעל ההיפופיזה",
    fn: "המפקד של ציר ה-HPA: מפריש CRF, ומווסת חום, שינה ותיאבון.",
  },
  pvn: {
    kind: "deep", at: [122, 120], colour: "#ec4647",
    name: "PVN", he: "הגרעין הפארא-ונטריקולרי של ההיפותלמוס",
    where: "גרעין קטן בתוך ההיפותלמוס, צמוד לדופן החדר השלישי",
    fn: "התא שמפריש CRF ו-AVP כשיש סטרס. נקודת ההתחלה של הציר.",
  },
  pituitary: {
    kind: "deep", at: [115, 142], colour: "#257de0",
    name: "Pituitary gland", he: "ההיפופיזה (בלוטת יותרת המוח)",
    where: "תלויה **מתחת** להיפותלמוס, בבסיס הגולגולת",
    fn: "מקבלת CRF ומפרישה ACTH אל הדם. שם יושבים תאי ה-corticotroph.",
  },
  brainstem: {
    kind: "deep", at: [155, 150], colour: "#7c4dbe",
    name: "Brainstem / Locus coeruleus", he: "גזע המוח ולוקוס צרולאוס",
    where: "בבסיס המוח, מתחת להמיספרות ולפני המוחון",
    fn: "המקור הנוראדרנרגי שמפעיל את המערכת הסימפתטית בסטרס.",
  },
  cs: {
    kind: "sulcus", colour: "#163c2b",
    name: "Central sulcus", he: "הסולקוס המרכזי",
    where: "החריץ שמפריד בין האונה הפרונטלית לפריאטלית",
    fn: "קו הייחוס: לפניו M1, מאחוריו S1.",
  },
};

function BrainSvg({ id }) {
  const r = REGIONS[id];
  const liveM1 = id === "m1";
  const liveS1 = id === "s1";
  return (
    <svg viewBox="30 12 252 184" className="v2-loc-svg" role="img"
      aria-label={`מבט לטרלי על ההמיספרה השמאלית, עם ${r.he} מסומן`}>
      <path d={OUTLINE} fill={FILL} stroke="#94a9a0" strokeWidth="2.5" strokeLinejoin="round" />

      {/* surface texture, so it reads as a brain and not as an egg */}
      <g fill="none" stroke="#c6d5ce" strokeWidth="2.5" strokeLinecap="round">
        {GYRI.map((d, i) => <path key={i} d={d} />)}
      </g>

      {/* lobe tint, when a lobe is the subject */}
      {r.kind === "area" && <path d={r.d} fill={r.colour} opacity="0.42" />}

      {/* the two central gyri: always visible, so the landmark reads */}
      <path d={M1_BAND} fill="none" strokeLinecap="round" strokeWidth="16"
        stroke={liveM1 ? r.colour : "#c3d2cb"} opacity={liveM1 ? 0.9 : 0.75} />
      <path d={S1_BAND} fill="none" strokeLinecap="round" strokeWidth="16"
        stroke={liveS1 ? r.colour : "#c3d2cb"} opacity={liveS1 ? 0.9 : 0.75} />

      {/* landmarks */}
      <path d={CENTRAL_SULCUS} fill="none" strokeLinecap="round"
        stroke={id === "cs" || id === "ba3b" ? r.colour : "#5d7169"}
        strokeWidth={id === "cs" || id === "ba3b" ? 5 : 2.5} />
      <path d={LATERAL_FISSURE} fill="none" stroke="#7b8f87" strokeWidth="2.5" strokeLinecap="round" />

      {/* a patch on the strip */}
      {r.kind === "spot" && (
        <>
          <circle cx={r.at[0]} cy={r.at[1]} r="14" fill={r.colour} opacity="0.26" />
          <circle cx={r.at[0]} cy={r.at[1]} r="7.5" fill={r.colour} stroke="#fff" strokeWidth="2.5" />
        </>
      )}

      {/* a deep structure: dashed, to say it is not on the surface */}
      {r.kind === "deep" && (
        <>
          <ellipse cx={r.at[0]} cy={r.at[1]} rx="21" ry="14" fill={r.colour} opacity="0.3" />
          <ellipse cx={r.at[0]} cy={r.at[1]} rx="21" ry="14" fill="none"
            stroke={r.colour} strokeWidth="2.5" strokeDasharray="5 3.5" />
        </>
      )}

      {/* BA3b sits inside the sulcus: mark its posterior wall */}
      {id === "ba3b" && (
        <>
          <circle cx="157" cy="74" r="13" fill={r.colour} opacity="0.26" />
          <circle cx="157" cy="74" r="7" fill={r.colour} stroke="#fff" strokeWidth="2.5" />
        </>
      )}

      <text x="66" y="188" textAnchor="middle" fontSize="11" fill="#7b8f87">קדמי</text>
      <text x="250" y="188" textAnchor="middle" fontSize="11" fill="#7b8f87">אחורי</text>
    </svg>
  );
}

export default function BrainLocator({ regions }) {
  const ids = (Array.isArray(regions) ? regions : [regions]).filter(x => REGIONS[x]);
  if (!ids.length) return null;
  return (
    <div className={`v2-locators${ids.length > 1 ? " v2-locators--many" : ""}`}>
      {ids.map(id => {
        const r = REGIONS[id];
        return (
          <figure className="v2-loc" key={id}>
            <figcaption className="v2-loc-text">
              <span className="v2-loc-kicker">איפה זה במוח</span>
              <strong dir="ltr">{r.name}</strong>
              <span className="v2-loc-he">{r.he}</span>
              <p><Rich text={r.where} /></p>
              <p className="v2-loc-fn"><Rich text={r.fn} /></p>
            </figcaption>
            <BrainSvg id={id} />
          </figure>
        );
      })}
    </div>
  );
}

export { REGIONS };
