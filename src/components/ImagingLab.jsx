import React from "react";
import { Rich } from "./labKit";
import * as Physics from "./ImagingPhysicsLab";
import * as Fmri from "./ImagingFmriLab";
import * as Paper from "./ImagingPaperLab";
import * as Clin from "./ImagingClinicalLab";
import { MVPA_WIDGETS } from "./ImagingMvpaLab";
import "../styles/genetics-lab.css";
import "../styles/imaging-lab.css";

/*
 * Interactive models for the brain-imaging lessons.
 * A section opts in with  visual: { type: "lab", widget: "<name>", title, lead, ...props }.
 */
export const IMAGING_WIDGETS = {
  larmor: Physics.Larmor, flip: Physics.Flip, relax: Physics.Relax, contrast: Physics.Contrast, slice: Physics.Slice,
  freqphase: Physics.FreqPhase, fourier: Physics.Fourier, kspace: Physics.KSpace, spinecho: Physics.SpinEcho,
  methodsmap: Fmri.MethodsMap, signalsum: Fmri.SignalSum, bold: Fmri.Bold, hrfphases: Fmri.HrfPhases, hrfsum: Fmri.HrfSum,
  voxel: Fmri.Voxel, design: Fmri.Design, motion: Fmri.Motion, slicetiming: Fmri.SliceTiming, filter: Fmri.Filter,
  smooth: Fmri.Smooth, glm: Fmri.Glm, ttest: Fmri.TTest, multcomp: Fmri.MultComp,
  // Schwarzlose, Baker & Kanwisher (2005), the paper the practice lesson is built on
  fpCourses: Paper.Courses, fpPartial: Paper.Partial, fpStar: Paper.Star,
  fpIndep: Paper.Independent, fpPlanned: Paper.Planned, fpRuns: Paper.Runs,
  // Lecture 9: display conventions, clinical sequences and magnet safety
  l9Flip: Clin.Flip, l9Clin: Clin.Clinical, l9Fringe: Clin.Fringe,
  // Lecture 10: adaptation, MVPA, searchlight, RSA and the late clinical sequences
  ...MVPA_WIDGETS
};

export default function ImagingLab({ block }) {
  const Widget = IMAGING_WIDGETS[block?.widget];
  if (!Widget) return null;
  const { type, widget, title, lead, ...props } = block;
  return (
    <section className="glab ilab" dir="rtl" aria-label={title || "מודל אינטראקטיבי"}>
      <header className="glab-head">
        <span className="glab-kicker">נסי בעצמך</span>
        {title && <h4>{title}</h4>}
        {lead && <p><Rich text={lead} /></p>}
      </header>
      <Widget {...props} />
    </section>
  );
}
