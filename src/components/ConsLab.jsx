import React from "react";
import { Rich } from "./labKit";
import { CONS_INTRO_WIDGETS } from "./ConsIntroLab";
import { CONS_UNITY_WIDGETS } from "./ConsUnityLab";
import { CONS_DISS_WIDGETS } from "./ConsDissLab";
import { CONS_ETIO_WIDGETS } from "./ConsEtioLab";
import { CONS_SELF_WIDGETS } from "./ConsSelfLab";
import { CONS_ART_WIDGETS } from "./ConsArtLab";
import { CONS_DREAM_WIDGETS } from "./ConsDreamLab";
import { CONS_EXAM_WIDGETS } from "./ConsExamLab";
import "../styles/genetics-lab.css";
import "../styles/imaging-lab.css";
import "../styles/cons-lab.css";

/*
 * Interactive models for the consciousness-and-psychopathology lessons.
 * A section opts in with  visual: { type: "lab", widget: "<name>", title, lead, ...props }.
 * The decks for this subject are text and portraits, so every figure here is drawn
 * natively rather than cropped from a slide.
 */
export const CONS_WIDGETS = {
  ...CONS_INTRO_WIDGETS, ...CONS_UNITY_WIDGETS, ...CONS_DISS_WIDGETS,
  ...CONS_ETIO_WIDGETS, ...CONS_SELF_WIDGETS, ...CONS_ART_WIDGETS, ...CONS_DREAM_WIDGETS, ...CONS_EXAM_WIDGETS
};

export default function ConsLab({ block }) {
  const Widget = CONS_WIDGETS[block?.widget];
  if (!Widget) return null;
  const { type, widget, title, lead, ...props } = block;
  return (
    <section className="glab ilab cons" dir="rtl" aria-label={title || "מודל אינטראקטיבי"}>
      {title && <h4 className="glab-title">{title}</h4>}
      {lead && <p className="glab-lead"><Rich text={lead} /></p>}
      <Widget {...props} />
    </section>
  );
}
