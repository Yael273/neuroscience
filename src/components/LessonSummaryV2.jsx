import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Bookmark, BookmarkCheck, Lightbulb, RotateCcw, Target, TriangleAlert, X
} from "lucide-react";
import ProcessFlow from "./ProcessFlow";
import GeneticsLab from "./GeneticsLab";
import NeuroLab, { NEURO_WIDGETS } from "./NeuroLab";
import BrainLocator from "./BrainLocator";
import ImagingLab, { IMAGING_WIDGETS } from "./ImagingLab";
import AppliedLab, { APPLIED_WIDGETS } from "./AppliedLab";
import CompLab, { COMP_WIDGETS } from "./CompLab";
import MolLab, { MOL_WIDGETS } from "./MolLab";
import ConsLab, { CONS_WIDGETS } from "./ConsLab";
import BuddhLab, { BUDDH_WIDGETS } from "./BuddhLab";
import WorkedExample, { Equations } from "./WorkedExample";
import { Rich } from "./labKit";
import LessonVisual from "./LessonVisual";
import InteractiveImage from "./InteractiveImage";
import MathLessonContent from "./MathLessonContent";
import RepetitiveDNAHierarchy from "./RepetitiveDNAHierarchy";
import { assetUrl } from "../utils/assetUrl";
import { isolateLtr } from "../utils/bidi";
import { toV2Section } from "../utils/toV2Section";
import "../styles/lesson-v2.css";

// Topic layout used by every lesson (unless the lesson sets "layout": "classic").
// Sections written for v2: question title → bottom line → short body → table / visual
// → pitfall and exam tip → check. Older sections are adapted by toV2Section into an
// ordered "flow" of the same building blocks. Terms and source slides sit in a side rail.

function Cell({ value, as: Tag = "td", ...rest }) {
  const text = typeof value === "object" && value ? value.text : value;
  const tone = typeof value === "object" && value?.tone ? ` v2-cell--${value.tone}` : "";
  return <Tag dir={/[א-ת]/.test(text) ? "rtl" : "auto"} className={tone.trim() || undefined} {...rest}><Rich text={text} /></Tag>;
}

function TopicTable({ table }) {
  return (
    <figure className="v2-table">
      {table.title && <figcaption className="v2-table-title"><Rich text={table.title} /></figcaption>}
      <div className="v2-table-scroll" role="region" tabIndex={0} aria-label={table.title || "טבלה"}>
        <table>
          <thead>
            <tr>{table.columns.map((col, i) => <th scope="col" key={i}><Rich text={col} /></th>)}</tr>
          </thead>
          <tbody>
            {table.rows.map((row, ri) => (
              <tr key={ri}>
                {row.map((cell, ci) => ci === 0
                  ? <Cell key={ci} as="th" scope="row" value={cell} />
                  : <Cell key={ci} value={cell} />)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.caption && <p className="v2-table-caption"><Rich text={table.caption} /></p>}
    </figure>
  );
}

function CheckQuestion({ check, answer, onAnswer, onReset }) {
  const answered = answer !== undefined;
  const correct = answered && answer === check.correctAnswer;
  return (
    <section className="v2-check" aria-label="בדיקה עצמית">
      <span className="v2-label">בדקי את עצמך</span>
      <p className="v2-check-question"><Rich text={check.question} /></p>
      <div className="v2-check-options">
        {check.options.map((option, i) => {
          const state = !answered ? "" :
            i === check.correctAnswer ? " is-correct" : i === answer ? " is-wrong" : "";
          return (
            <button key={i} type="button" className={`v2-check-option${state}`}
              disabled={answered} aria-pressed={answer === i} onClick={() => onAnswer(i)}>
              <span className="v2-check-letter">{String.fromCharCode(1488 + i)}</span>
              <span><Rich text={option} /></span>
            </button>
          );
        })}
      </div>
      {answered && (
        <div className={`v2-check-feedback ${correct ? "is-correct" : "is-wrong"}`} role="status">
          <strong>{correct ? "נכון." : "לא בדיוק."}</strong> <Rich text={check.explanation} />
          <button type="button" className="v2-check-retry" onClick={onReset}>
            <RotateCcw size={14} aria-hidden="true" /> ניסיון נוסף
          </button>
        </div>
      )}
    </section>
  );
}

function SlideViewer({ slide, onClose }) {
  const closeRef = useRef(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (event) => { if (event.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="v2-viewer" role="dialog" aria-modal="true" aria-label={slide.slide ? `שקופית ${slide.slide}` : "שקופית מהמצגת"} onClick={onClose}>
      <figure className="v2-viewer-frame" onClick={(event) => event.stopPropagation()}>
        <button ref={closeRef} type="button" className="v2-viewer-close" onClick={onClose} aria-label="סגירה">
          <X size={20} />
        </button>
        <img src={assetUrl(slide.src)} alt={slide.alt} />
        <figcaption>{slide.slide ? `שקופית ${slide.slide} · ` : ""}{slide.alt}</figcaption>
      </figure>
    </div>
  );
}

// Illustrations that belong to the explanation itself. They sit in the reading column,
// right after the bottom line; a click opens the large view.
function Figures({ items, onOpen }) {
  return (
    <div className={`v2-figures${items.length > 1 ? " v2-figures--many" : ""}`}>
      {items.map(fig => (
        <figure key={fig.src}>
          <button type="button" onClick={() => onOpen(fig)} aria-label={`הגדלה: ${fig.alt}`}>
            <img src={assetUrl(fig.src)} alt={fig.alt} loading="lazy" />
          </button>
          <figcaption><Rich text={fig.caption} /></figcaption>
        </figure>
      ))}
    </div>
  );
}

function Visual({ block }) {
  return (
    <div className="v2-visual">
      {block.type === "lab" ? (IMAGING_WIDGETS[block.widget] ? <ImagingLab block={block} />
        : APPLIED_WIDGETS[block.widget] ? <AppliedLab block={block} />
        : COMP_WIDGETS[block.widget] ? <CompLab block={block} />
        : MOL_WIDGETS[block.widget] ? <MolLab block={block} />
        : CONS_WIDGETS[block.widget] ? <ConsLab block={block} />
        : BUDDH_WIDGETS[block.widget] ? <BuddhLab block={block} />
        : NEURO_WIDGETS[block.widget] ? <NeuroLab block={block} /> : <GeneticsLab block={block} />)
        : block.type === "process" ? <ProcessFlow block={block} /> : <LessonVisual block={block} />}
    </div>
  );
}

// One main-column item of an adapted (older-format) section.
function FlowItem({ item, onOpen }) {
  switch (item.kind) {
    case "figures":
      return <Figures items={item.items} onOpen={onOpen} />;
    case "para":
      return <p className="v2-para"><Rich text={item.text} /></p>;
    case "subhead":
      return (
        <section className="v2-subsection">
          {item.title && <h3><Rich text={item.title} /></h3>}
          <p className="v2-para"><Rich text={item.text} /></p>
        </section>
      );
    case "table":
      return <TopicTable table={item.table} />;
    case "visual":
      return <Visual block={item.block} />;
    case "note":
      return (
        <aside className="v2-callout v2-callout--note">
          <Lightbulb size={20} aria-hidden="true" />
          <div><strong>{item.title || "חשוב לזכור"}</strong><p><Rich text={item.text} /></p></div>
        </aside>
      );
    case "eq":
      return <Equations {...item} />;
    case "solve":
      return <WorkedExample {...item} />;
    case "glossary":
      return (
        <dl className="v2-glossary" aria-label="מונחים בנושא">
          {item.terms.map((t, i) => (
            <div key={i}><dt dir="auto">{t.term}</dt><dd><Rich text={t.definition} /></dd></div>
          ))}
        </dl>
      );
    case "interactiveImage":
      return <InteractiveImage image={item.image} title={item.title} />;
    case "figure":
      return (
        <figure className="v2-figure">
          <img src={assetUrl(item.image.src)} alt={item.image.alt || ""} loading="lazy" />
          {item.image.caption && <figcaption>{item.image.caption}</figcaption>}
        </figure>
      );
    case "math":
      return <MathLessonContent section={item.section} />;
    case "component":
      return item.name === "repetitiveDNAHierarchy" ? <RepetitiveDNAHierarchy /> : null;
    default:
      return null;
  }
}

function scrollToTopic(id) {
  document.getElementById(`topic-${id}`)?.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    block: "start"
  });
}

export default function LessonSummaryV2({
  sections: rawSections = [], parts, lessonId, topicRequest,
  savedTopicIds = [], onTopicBookmark, onActiveTopicChange
}) {
  const sections = useMemo(() => rawSections.map(toV2Section), [rawSections]);
  const [answers, setAnswers] = useState({});
  const [openSlide, setOpenSlide] = useState(null);
  const closeSlide = React.useCallback(() => setOpenSlide(null), []);

  useEffect(() => {
    setAnswers({});
    onActiveTopicChange?.(sections[0]?.id ?? null);
  }, [lessonId, onActiveTopicChange]);

  // Track the topic nearest the top of the viewport for the sidebar.
  useEffect(() => {
    if (!sections.length) return;
    let frame = null;
    const update = () => {
      frame = null;
      let current = sections[0].id;
      for (const section of sections) {
        const node = document.getElementById(`topic-${section.id}`);
        if (node && node.getBoundingClientRect().top <= 180) current = section.id;
      }
      onActiveTopicChange?.(current);
    };
    const schedule = () => { if (frame === null) frame = requestAnimationFrame(update); };
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame !== null) cancelAnimationFrame(frame);
    };
  }, [sections, onActiveTopicChange]);

  // The sidebar asks to jump to a topic.
  useEffect(() => {
    const id = topicRequest?.topicId;
    if (!id || !sections.some(section => section.id === id)) return;
    const frame = requestAnimationFrame(() => scrollToTopic(id));
    return () => cancelAnimationFrame(frame);
  }, [topicRequest, sections]);

  return (
    <div className="v2-summary" dir="rtl">
      {sections.map((section, index) => {
        const saved = savedTopicIds.includes(section.id);
        const hasRail = section.terms?.length > 0 || section.slides?.length > 0;
        const pages = section.slidePages || [];
        // A lesson may hold several parts (the lecture, then each paper). A part opens with its own heading.
        const part = section.part && section.part !== sections[index - 1]?.part ? parts?.find(p => p.id === section.part) : null;
        return (
          <React.Fragment key={section.id}>
          {part && (
            <header className={`v2-part${index ? "" : " v2-part--first"}`}>
              <span className="v2-label">{part.kicker}</span>
              <h2>{isolateLtr(part.title)}</h2>
              {part.lead && <p><Rich text={part.lead} /></p>}
              {part.cite && <p className="v2-part-cite" dir="ltr">{part.href ? <a href={part.href} target="_blank" rel="noreferrer">{part.cite}</a> : part.cite}</p>}
            </header>
          )}
          <article id={`topic-${section.id}`} className={`v2-topic${hasRail ? "" : " v2-topic--no-rail"}`}>
            <div className="v2-topic-main">
              <div className="v2-topic-head">
                <div>
                  <span className="v2-kicker">
                    נושא {index + 1} מתוך {sections.length}
                    {section.source && ` · ${section.source}`}
                    {pages.length > 0 && ` · ${pages.length > 1 ? "שקופיות" : "שקופית"} ${pages.join(", ")}`}
                  </span>
                  <h2>{isolateLtr(section.title)}</h2>
                  {section.lead && <p className="v2-lead">{section.lead}</p>}
                </div>
                <button type="button" className={`v2-bookmark${saved ? " is-saved" : ""}`}
                  aria-pressed={saved} onClick={() => onTopicBookmark?.(section.id)}
                  aria-label={`${saved ? "הסרה מהנושאים לחזרה" : "שמירה לחזרה"}: ${section.title}`}
                  title={saved ? "הסרה מהנושאים לחזרה" : "שמירה לחזרה"}>
                  {saved ? <BookmarkCheck size={19} /> : <Bookmark size={19} />}
                </button>
              </div>

              {section.bottomLine && (
                <div className="v2-bottomline">
                  <span className="v2-label">השורה התחתונה</span>
                  <p><Rich text={section.bottomLine} /></p>
                </div>
              )}

              {section.locator && <BrainLocator regions={section.locator} />}

              {section.figures?.length > 0 && <Figures items={section.figures} onOpen={setOpenSlide} />}

              {(section.body || []).map((paragraph, i) => (
                <p className="v2-para" key={i}><Rich text={paragraph} /></p>
              ))}

              {section.table && <TopicTable table={section.table} />}

              {section.visual && <Visual block={section.visual} />}

              {(section.flow || []).map((item, i) => <FlowItem key={i} item={item} onOpen={setOpenSlide} />)}

              {(section.pitfall || section.examTip) && (
                <div className="v2-callouts">
                  {section.pitfall && (
                    <aside className="v2-callout v2-callout--pitfall">
                      <TriangleAlert size={20} aria-hidden="true" />
                      <div><strong>מלכודת נפוצה</strong><p><Rich text={section.pitfall} /></p></div>
                    </aside>
                  )}
                  {section.examTip && (
                    <aside className="v2-callout v2-callout--exam">
                      <Target size={20} aria-hidden="true" />
                      <div><strong>איך זה נשאל במבחן</strong><p><Rich text={section.examTip} /></p></div>
                    </aside>
                  )}
                </div>
              )}

              {section.check && (
                <CheckQuestion
                  check={section.check}
                  answer={answers[section.id]}
                  onAnswer={(i) => setAnswers(prev => ({ ...prev, [section.id]: i }))}
                  onReset={() => setAnswers(prev => {
                    const copy = { ...prev };
                    delete copy[section.id];
                    return copy;
                  })}
                />
              )}

            </div>

            {hasRail && (
              <aside className="v2-rail" aria-label={`חומר עזר: ${section.shortTitle || section.title}`}>
                {section.terms?.length > 0 && (
                  <div className="v2-rail-card">
                    <span className="v2-rail-title">מונחים בנושא</span>
                    <dl>
                      {section.terms.map(t => (
                        <div key={t.term}><dt dir="auto">{t.term}</dt><dd><Rich text={t.definition} /></dd></div>
                      ))}
                    </dl>
                  </div>
                )}
                {section.slides?.length > 0 && (
                  <div className="v2-rail-card">
                    <span className="v2-rail-title">שקופיות מהמצגת</span>
                    <div className="v2-thumbs">
                      {section.slides.map(slide => (
                        <button key={slide.src} type="button" className="v2-thumb"
                          onClick={() => setOpenSlide(slide)} aria-label={`הגדלת ${slide.alt}`}>
                          <img src={assetUrl(slide.src)} alt="" loading="lazy" />
                          <span>{slide.slide ? `שקופית ${slide.slide}` : "שקופית"}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </aside>
            )}
          </article>
          </React.Fragment>
        );
      })}
      {openSlide && <SlideViewer slide={openSlide} onClose={closeSlide} />}
    </div>
  );
}
