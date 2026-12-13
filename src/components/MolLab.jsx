import React from "react";
import { Rich } from "./labKit";
import * as Release from "./MolReleaseLab";
import * as Organ from "./MolOrganLab";
import * as Cell from "./MolCellLab";
import "../styles/genetics-lab.css";
import "../styles/imaging-lab.css";
import "../styles/comp-lab.css";
import "../styles/mol-lab.css";

/*
 * Interactive models for the molecular neurobiology lessons.
 * A section opts in with  visual: { type: "lab", widget: "<name>", title, lead, ...props }.
 */
export const MOL_WIDGETS = {
  molQuantal: Release.Quantal, molCapower: Release.CaPower, molShortterm: Release.ShortTerm, molRecovery: Release.Recovery,
  molSyphy: Release.SypHy, molSnarecycle: Release.SnareCycle, molCoupling: Release.Coupling, molDomains: Release.Domains,
  molCondensate: Organ.Condensate, molFrap: Organ.Frap, molNanocolumn: Organ.Nanocolumn, molResolution: Organ.Resolution,
  molReagent: Organ.Reagent, molAmparroutes: Organ.AmparRoutes, molMotion: Organ.Motion,
  molMidline: Cell.Midline, molTransporttime: Cell.TransportTime, molKymograph: Cell.Kymograph, molRings: Cell.Rings,
  molHafnercontrols: Cell.Controls, molPlasticitymap: Cell.PlasticityMap
};

export default function MolLab({ block }) {
  const Widget = MOL_WIDGETS[block?.widget];
  if (!Widget) return null;
  const { type, widget, title, lead, ...props } = block;
  return (
    <section className="glab ilab clab mlab" dir="rtl" aria-label={title || "מודל אינטראקטיבי"}>
      <header className="glab-head">
        <span className="glab-kicker">נסי בעצמך</span>
        {title && <h4><Rich text={title} /></h4>}
        {lead && <p><Rich text={lead} /></p>}
      </header>
      <Widget {...props} />
    </section>
  );
}
