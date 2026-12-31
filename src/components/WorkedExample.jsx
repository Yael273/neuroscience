import React, { useState } from "react";
import { ChevronDown, Eye, RotateCcw } from "lucide-react";
import Tex from "./Tex";
import { Rich } from "./labKit";
import { assetUrl } from "../utils/assetUrl";
import "../styles/math-v2.css";

// A formula card. rows: [{ tex, note }]: the formula on the left, what happened in words next to it.
export function Equations({ title, rows, caption, tone }) {
  const noted = rows.some(r => r.note);
  return (
    <figure className={`v2-eq${noted ? " v2-eq--noted" : ""}${tone ? ` v2-eq--${tone}` : ""}`}>
      {title && <figcaption className="v2-eq-title"><Rich text={title} /></figcaption>}
      {rows.map((r, i) => (
        <div className="v2-eq-row" key={i}>
          <div className="v2-eq-tex" tabIndex={-1}><Tex tex={r.tex} block /></div>
          {r.note && <p><Rich text={r.note} /></p>}
        </div>
      ))}
      {caption && <p className="v2-eq-caption"><Rich text={caption} /></p>}
    </figure>
  );
}

/*
 * A solved exercise that opens one step at a time, so that each step can be tried first.
 * steps: [{ title, text, tex: string | [string], table }]; own: the solution was written for this site.
 */
export default function WorkedExample({ title, source, text, tex, figure, steps, answer, own }) {
  const [open, setOpen] = useState(0);
  const all = open >= steps.length;
  const formulas = t => [].concat(t || []).map((x, i) => <div className="v2-eq-tex" key={i}><Tex tex={x} block /></div>);
  return (
    <section className="v2-solve" aria-label={`תרגיל: ${title}`}>
      <header>
        <span className="v2-label">תרגיל פתור{source && <> · <Rich text={source} /></>}</span>
        <h3><Rich text={title} /></h3>
        {[].concat(text || []).map((p, i) => <p key={i}><Rich text={p} /></p>)}
        {formulas(tex)}
        {figure && <img src={assetUrl(figure.src)} alt={figure.alt} loading="lazy" />}
        {own && <p className="v2-solve-own">{typeof own === "string" ? own : "המצגת לא כוללת פתרון לתרגיל הזה. הפתרון כאן נכתב בשביל האתר ונבדק בחישוב, והוא לא פתרון רשמי של צוות הקורס."}</p>}
      </header>
      {open > 0 && (
        <ol>
          {steps.slice(0, open).map((s, i) => (
            <li key={i}>
              <strong><Rich text={s.title} /></strong>
              {s.text && <p><Rich text={s.text} /></p>}
              {formulas(s.tex)}
            </li>
          ))}
        </ol>
      )}
      {all && answer && <p className="v2-solve-answer" role="status"><b>התשובה:</b> <Rich text={answer} /></p>}
      <div className="v2-solve-actions">
        {!all && <button type="button" className="is-main" onClick={() => setOpen(open + 1)}><ChevronDown size={17} aria-hidden="true" /> {open === 0 ? "נסי לבד, ואז פתחי את הצעד הראשון" : `הצעד הבא (${open + 1} מתוך ${steps.length})`}</button>}
        {!all && <button type="button" onClick={() => setOpen(steps.length)}><Eye size={16} aria-hidden="true" /> כל הפתרון</button>}
        {open > 0 && <button type="button" onClick={() => setOpen(0)}><RotateCcw size={15} aria-hidden="true" /> הסתרה</button>}
      </div>
    </section>
  );
}
