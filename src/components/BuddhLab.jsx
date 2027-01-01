import React from "react";
import { Rich } from "./labKit";
import { BUDDH_EARLY_WIDGETS } from "./BuddhEarlyLab";
import { BUDDH_CORE_WIDGETS } from "./BuddhCoreLab";
import { BUDDH_ABHI_WIDGETS } from "./BuddhAbhiLab";
import { BUDDH_MAHA_WIDGETS } from "./BuddhMahaLab";
import { BUDDH_ASSIGN_WIDGETS } from "./BuddhAssignLab";
import "../styles/genetics-lab.css";
import "../styles/imaging-lab.css";
import "../styles/buddh-lab.css";

/*
 * Interactive models for the Buddhism-as-philosophy lessons.
 * A section opts in with  visual: { type: "lab", widget: "<name>", title, lead, ...props }.
 * The decks for this subject are photographs, paintings and book scans, so every figure
 * here is drawn natively rather than cropped from a slide.
 */
export const BUDDH_WIDGETS = {
  ...BUDDH_EARLY_WIDGETS, ...BUDDH_CORE_WIDGETS, ...BUDDH_ABHI_WIDGETS,
  ...BUDDH_MAHA_WIDGETS, ...BUDDH_ASSIGN_WIDGETS
};

export default function BuddhLab({ block }) {
  const Widget = BUDDH_WIDGETS[block?.widget];
  if (!Widget) return null;
  const { type, widget, title, lead, ...props } = block;
  return (
    <section className="glab ilab buddh" dir="rtl" aria-label={title || "מודל אינטראקטיבי"}>
      {title && <h4 className="glab-title">{title}</h4>}
      {lead && <p className="glab-lead"><Rich text={lead} /></p>}
      <Widget {...props} />
    </section>
  );
}
