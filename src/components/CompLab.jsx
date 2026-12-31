import React from "react";
import { Rich } from "./labKit";
import * as Neuron from "./CompNeuronLab";
import * as Calc from "./CompCalcLab";
import * as Learn from "./CompLearnLab";
import * as Prob from "./CompProbLab";
import * as Class from "./CompClassLab";
import * as Logit from "./CompLogisticLab";
import * as Net from "./CompNetLab";
import * as Pca from "./CompPcaLab";
import { ONLINE_PCA_WIDGETS } from "./CompOnlinePcaLab";
import { PCA_DRILL_WIDGETS } from "./CompPcaDrillLab";
import { RL_WIDGETS } from "./CompRlLab";
import { CONTROL_WIDGETS } from "./CompControlLab";
import { EXAM_WIDGETS } from "./CompExamLab";
import { STACK_WIDGETS } from "./CompStackLab";
import "../styles/genetics-lab.css";
import "../styles/imaging-lab.css";
import "../styles/applied-lab.css";
import "../styles/comp-lab.css";

/*
 * Interactive models for the computation-and-cognition lessons.
 * A section opts in with  visual: { type: "lab", widget: "<name>", title, lead, ...props }.
 */
export const COMP_WIDGETS = {
  elvis: Neuron.Elvis, activation: Neuron.Activation, gate: Neuron.Gate, xornet: Neuron.XorNet,
  between: Neuron.Between, box: Neuron.Box, fitweight: Neuron.FitWeight,
  partial: Calc.Partial, direction: Calc.Direction, critical: Calc.Critical, tangent: Calc.Tangent,
  membrane: Calc.Membrane, path: Calc.Path,
  fitline: Learn.FitLine, descent: Learn.Descent, descent2: Learn.Descent2, guess: Learn.Guess,
  expo: Learn.Expo, schedule: Learn.Schedule, overfit: Learn.Overfit,
  density: Prob.Density, expect: Prob.Expect, generr: Prob.GenErr,
  ridge: Class.RidgeTwo, classify: Class.Classify, perceplearn: Class.PercepLearn,
  logistic: Logit.Logistic, lossshape: Logit.LossShape, entropy: Logit.Entropy, crossentropy: Logit.CrossEntropy,
  loglearn: Logit.LogLearn, softmax: Logit.Softmax, onlinemean: Learn.OnlineMean,
  feature: Net.Feature, backprop: Net.Backprop, deltachain: Net.DeltaChain, trainnet: Net.TrainNet, align: Net.Align,
  covariance: Pca.Covariance, projection: Pca.Projection, cameras: Pca.Cameras, encode: Pca.Encode,
  ...ONLINE_PCA_WIDGETS, ...PCA_DRILL_WIDGETS, ...RL_WIDGETS, ...CONTROL_WIDGETS, ...EXAM_WIDGETS, ...STACK_WIDGETS
};

export default function CompLab({ block }) {
  const Widget = COMP_WIDGETS[block?.widget];
  if (!Widget) return null;
  const { type, widget, title, lead, ...props } = block;
  return (
    <section className="glab ilab clab" dir="rtl" aria-label={title || "מודל אינטראקטיבי"}>
      <header className="glab-head">
        <span className="glab-kicker">נסי בעצמך</span>
        {title && <h4><Rich text={title} /></h4>}
        {lead && <p><Rich text={lead} /></p>}
      </header>
      <Widget {...props} />
    </section>
  );
}
