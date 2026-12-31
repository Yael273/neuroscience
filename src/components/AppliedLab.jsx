import React from "react";
import { GENE6_WIDGETS } from "./AppliedGeneLab";
import { Rich } from "./labKit";
import * as Markers from "./AppliedMarkersLab";
import * as Pop from "./AppliedPopulationLab";
import * as Map5 from "./AppliedMappingLab";
import { TUTORIAL_WIDGETS } from "./AppliedTutorialLab";
import "../styles/genetics-lab.css";
import "../styles/imaging-lab.css";
import "../styles/applied-lab.css";

/*
 * Interactive models for the applied-genetics lessons.
 * A section opts in with  visual: { type: "lab", widget: "<name>", title, lead, ...props }.
 */
export const APPLIED_WIDGETS = {
  rflp: Markers.Rflp, rapd: Markers.Rapd, ssr: Markers.Ssr, ssrfind: Markers.SsrFind, unequal: Markers.Unequal,
  parentage: Markers.Parentage, bands: Markers.Bands, aflp: Markers.Aflp, sbs: Markers.Sbs,
  genediv: Pop.GeneDiv, forces: Pop.Forces, heritability: Pop.Heritability, ld: Pop.Ld, infofamily: Pop.InfoFamily,
  matchprob: Pop.MatchProb, gwas: Pop.Gwas, mappop: Pop.MapPop, ilbins: Pop.IlBins,
  lod: Map5.Lod, lodgroups: Map5.Groups, backcross: Map5.Backcross,
  ...TUTORIAL_WIDGETS, ...GENE6_WIDGETS
};

export default function AppliedLab({ block }) {
  const Widget = APPLIED_WIDGETS[block?.widget];
  if (!Widget) return null;
  const { type, widget, title, lead, ...props } = block;
  return (
    <section className="glab ilab alab" dir="rtl" aria-label={title || "מודל אינטראקטיבי"}>
      <header className="glab-head">
        <span className="glab-kicker">נסי בעצמך</span>
        {title && <h4>{title}</h4>}
        {lead && <p><Rich text={lead} /></p>}
      </header>
      <Widget {...props} />
    </section>
  );
}
