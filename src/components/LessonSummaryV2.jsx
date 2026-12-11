import React, { useEffect, useRef, useState } from "react";
import {
  Bookmark, BookmarkCheck, RotateCcw, Target, TriangleAlert, X
} from "lucide-react";
import ProcessFlow from "./ProcessFlow";
import LessonVisual from "./LessonVisual";
import { assetUrl } from "../utils/assetUrl";
import "../styles/lesson-v2.css";

// Topic layout for lessons with "layout": "v2":
// question title → bottom line → short body → one visual → pitfall / exam tip → check.
// Terms and source slides sit in a side rail.

// Crosses such as "♀dd × ♂DD" are left-to-right islands inside Hebrew text;
// isolate them so the bidi algorithm keeps each sex sign on its own parent.
const CROSS = /[♀♂][^\s×]+ × [♀♂][^\s,.;:)]+/g;
const isolate = (text) => String(text).replace(CROSS, (m) => "\u2066" + m + "\u2069");

// Renders **bold** spans inside plain text.
function Rich({ text }) {
  if (!text) return null;
  return isolate(text).split(/\*\*(.+?)\*\*/g).map((part, i) =>
    i % 2 ? <strong key={i}>{part}</strong> : <React.Fragment key={i}>{part}</React.Fragment>
  );
}

function Cell({ value, as: Tag = "td", ...rest }) {
  const text = typeof value === "object" && value ? value.text : value;
  const tone = typeof value === "object" && value?.tone ? ` v2-cell--${value.tone}` : "";
  return <Tag dir="auto" className={tone.trim() || undefined} {...rest}><Rich text={text} /></Tag>;
}

function TopicTable({ table }) {
  return (
    <figure className="v2-table">
      {table.title && <figcaption className="v2-table-title"><Rich text={table.title} /></figcaption>}
      <div className="v2-table-scroll" role="region" tabIndex={0} aria-label={table.title || "טבלה"}>
        <table>
          <thead>
            <tr>{table.columns.map((col, i) => <th scope="col" key={i}>{col}</th>)}</tr>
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
          <strong>{correct ? "נכון." : "לא בדיוק."}</strong> {check.explanation}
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
    <div className="v2-viewer" role="dialog" aria-modal="true" aria-label={`שקופית ${slide.slide}`} onClick={onClose}>
      <figure className="v2-viewer-frame" onClick={(event) => event.stopPropagation()}>
        <button ref={closeRef} type="button" className="v2-viewer-close" onClick={onClose} aria-label="סגירה">
          <X size={20} />
        </button>
        <img src={assetUrl(slide.src)} alt={slide.alt} />
        <figcaption>שקופית {slide.slide} · {slide.alt}</figcaption>
      </figure>
    </div>
  );
}

function scrollToTopic(id) {
  document.getElementById(`topic-${id}`)?.scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    block: "start"
  });
}

export default function LessonSummaryV2({
  sections = [], lessonId, topicRequest,
  savedTopicIds = [], onTopicBookmark, onActiveTopicChange
}) {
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
        return (
          <article key={section.id} id={`topic-${section.id}`} className={`v2-topic${hasRail ? "" : " v2-topic--no-rail"}`}>
            <div className="v2-topic-main">
              <div className="v2-topic-head">
                <div>
                  <span className="v2-kicker">
                    נושא {index + 1} מתוך {sections.length}
                    {pages.length > 0 && ` · ${pages.length > 1 ? "שקופיות" : "שקופית"} ${pages.join(", ")}`}
                  </span>
                  <h2>{section.title}</h2>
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

              {(section.body || []).map((paragraph, i) => (
                <p className="v2-para" key={i}><Rich text={paragraph} /></p>
              ))}

              {section.table && <TopicTable table={section.table} />}

              {section.visual && (
                <div className="v2-visual">
                  {section.visual.type === "process"
                    ? <ProcessFlow block={section.visual} />
                    : <LessonVisual block={section.visual} />}
                </div>
              )}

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
                        <div key={t.term}><dt dir="auto">{t.term}</dt><dd>{t.definition}</dd></div>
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
                          onClick={() => setOpenSlide(slide)} aria-label={`הגדלת שקופית ${slide.slide}: ${slide.alt}`}>
                          <img src={assetUrl(slide.src)} alt="" loading="lazy" />
                          <span>שקופית {slide.slide}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </aside>
            )}
          </article>
        );
      })}
      {openSlide && <SlideViewer slide={openSlide} onClose={closeSlide} />}
    </div>
  );
}
