import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, CheckCircle2, RotateCcw } from 'lucide-react';
import neuroLesson from "../data/lessons/lesson1.json";
import compLecture from "../data/lessons/compcog-lecture01.json";
import compTutorial from "../data/lessons/compcog-tutorial01.json";
import ConceptQuiz from "../components/ConceptQuiz";
import neuroLesson2 from "../data/lessons/neuro-lesson02.json";
import InteractiveSummary from "../components/InteractiveSummary";
import LessonSummaryV2 from "../components/LessonSummaryV2";
import neuropathologyIntro from "../data/lessons/neuropathology-lecture01.json";
import geneticsLecture from '../data/lessons/genetics-lecture01.json';
import geneticsTutorial from "../data/lessons/genetics-tutorial01.json";
import molecularLecture from "../data/lessons/molecular-neurobiology-lecture01.json";
import molecularLecture2 from "../data/lessons/molecular-neurobiology-lecture02.json";
import brainImagingLesson from "../data/lessons/brain-imaging-lesson01.json";
import brainImagingLesson2 from "../data/lessons/brain-imaging-lesson02.json"
import consciousnessLesson from "../data/lessons/consciousness-lesson01.json";
import appliedGenetics from "../data/lessons/applied-genetics-lecture01.json";
import molecularLecture03 from "../data/lessons/molecular-neurobiology-lecture03.json";
import buddhismLecture01 from "../data/lessons/buddhism-philosophy-lecture01.json";
import buddhismLecture02 from "../data/lessons/buddhism-philosophy-lecture02.json";
import buddhismLecture03 from "../data/lessons/buddhism-philosophy-lecture03.json";
import appliedGeneticsLecture02 from "../data/lessons/applied-genetics-lecture02.json";
import neuroLesson22 from "../data/lessons/lesson2-generalorg.json";
import brainImagingLesson03 from "../data/lessons/brain-imaging-lesson03.json";
import compLecture02 from "../data/lessons/compcog-lecture02.json";
import compMathReview from "../data/lessons/compcog-math-review.json";
import compLecture03 from "../data/lessons/compcog-lecture03.json";
import compTutorial02 from "../data/lessons/compcog-tutorial02.json";
import compTutorial03 from "../data/lessons/compcog-tutorial03.json";
import geneticsTutorial02 from "../data/lessons/genetics-tutorial02.json";
import compLecture04 from "../data/lessons/compcog-lecture04.json";
import consciousnessLesson03 from "../data/lessons/consciousness-lesson03.json";
import brainImagingLesson04 from "../data/lessons/brain-imaging-lesson04.json";
import molecularLecture04 from "../data/lessons/molecular-neurobiology-lecture04.json";
import appliedGeneticsTutorial01 from "../data/lessons/applied-genetics-tutorial01.json";
import geneticsTutorial03 from "../data/lessons/genetics-tutorial03.json";
import appliedGeneticsLecture03 from "../data/lessons/applied-genetics-lecture03.json";
import geneticsLecture03 from "../data/lessons/genetics-lecture03.json";
import geneticsLecture04 from "../data/lessons/genetics-lecture04.json";
import neuroLesson04 from "../data/lessons/neuro-lesson04.json";
import neuroLesson05 from "../data/lessons/neuro-lesson05.json";
import neuro4Practice from "../data/lessons/neuro4-interactive-practice.json";
import brainImaging5 from "../data/lessons/brain-imaging-lecture05.json";
import brainImaging6 from "../data/lessons/brain-imaging-lecture06.json";
import brainImaging7 from "../data/lessons/brain-imaging-lecture07.json";
import brainImaging8 from "../data/lessons/brain-imaging-lecture08.json";
import geneticsTutorial4 from "../data/lessons/genetics-tutorial04.json";
import geneticsStudyGuide from "../data/lessons/genetics-study-guide-site-ready.json";
import geneticsLecture05 from "../data/lessons/genetics-lecture05.json";
import geneticsLecture06 from "../data/lessons/genetics-lecture06.json";
import geneticsTutorial05 from "../data/lessons/genetics-tutorial05.json";
import geneticsTutorial06 from "../data/lessons/genetics-tutorial06.json";
import appliedGeneticsLecture04 from "../data/lessons/applied-genetics-lecture04.json";
import appliedGeneticsTutorial02 from "../data/lessons/applied-genetics-tutorial02.json";
import appliedGeneticsTutorial03 from "../data/lessons/applied-genetics-tutorial03.json";


import { Rich } from "../components/labKit";
import { assetUrl } from "../utils/assetUrl";
import "../styles/interactive-summary.css";


const lessonMap = {
  [neuroLesson.id]: neuroLesson,
  [compLecture.id]: compLecture,
  [compTutorial.id]: compTutorial,
  [neuroLesson2.id]: neuroLesson2,
  [neuropathologyIntro.id]: neuropathologyIntro,
  [geneticsLecture.id]: geneticsLecture,
  [geneticsTutorial.id]: geneticsTutorial,
  [molecularLecture.id]: molecularLecture,
  [molecularLecture2.id]: molecularLecture2,
  [brainImagingLesson.id]: brainImagingLesson,
  [brainImagingLesson2.id]: brainImagingLesson2,
  [consciousnessLesson.id]: consciousnessLesson,
  [appliedGenetics.id]: appliedGenetics,
  [molecularLecture03.id]: molecularLecture03,
  [buddhismLecture01.id]: buddhismLecture01,
  [buddhismLecture02.id]: buddhismLecture02,
  [buddhismLecture03.id]: buddhismLecture03,
  [appliedGeneticsLecture02.id]: appliedGeneticsLecture02,
  [neuroLesson22.id]: neuroLesson22,
  [brainImagingLesson03.id]: brainImagingLesson03,
  [compLecture02.id]: compLecture02,
  [compMathReview.id]: compMathReview,
  [compLecture03.id]: compLecture03,
  [compTutorial02.id]: compTutorial02,
  [compTutorial03.id]: compTutorial03,
  [geneticsTutorial02.id]: geneticsTutorial02,
  [compLecture04.id]: compLecture04,
  [consciousnessLesson03.id]: consciousnessLesson03,
  [brainImagingLesson04.id]: brainImagingLesson04,
  [molecularLecture04.id]: molecularLecture04,
  [appliedGeneticsTutorial01.id]: appliedGeneticsTutorial01,
  [geneticsTutorial03.id]: geneticsTutorial03,
  [appliedGeneticsLecture03.id]: appliedGeneticsLecture03,
  [geneticsLecture03.id]: geneticsLecture03,
  [geneticsLecture04.id]: geneticsLecture04,
  [neuroLesson04.id]: neuroLesson04,
  [neuroLesson05.id]: neuroLesson05,
  [neuro4Practice.id]: neuro4Practice,
  [brainImaging5.id]: brainImaging5,
  [brainImaging6.id]: brainImaging6,
  [brainImaging7.id]: brainImaging7,
  [brainImaging8.id]: brainImaging8,
  [geneticsTutorial4.id]: geneticsTutorial4,
  [geneticsStudyGuide.id]: geneticsStudyGuide,
  [geneticsLecture05.id]: geneticsLecture05,
  [geneticsLecture06.id]: geneticsLecture06,
  [geneticsTutorial05.id]: geneticsTutorial05,
  [geneticsTutorial06.id]: geneticsTutorial06,
  [appliedGeneticsLecture04.id]: appliedGeneticsLecture04,
  [appliedGeneticsTutorial02.id]: appliedGeneticsTutorial02,
  [appliedGeneticsTutorial03.id]: appliedGeneticsTutorial03,
};

// A question's source is either plain text or { presentation, pages }.
function sourceText(source) {
  if (typeof source !== "object") return source;
  const pages = source.pages || [];
  return `${pages.length > 1 ? "שקופיות" : "שקופית"} ${pages.join(", ")}`;
}

export default function LessonPage({
  onBack, studyProgress, lessonId, subjectName,
  topicRequest, savedTopicIds, onTopicBookmark, onActiveTopicChange
}) {
  const [tab, setTab] = useState('summary');
  useEffect(() => {
    if (topicRequest?.topicId) setTab('summary');
  }, [topicRequest]);
  const [responses, setResponses] = useState({});
  const [submittedMultiple, setSubmittedMultiple] = useState({});
  const lesson = lessonMap[lessonId] || neuroLesson;

  const score = useMemo(() => {
    return lesson.quiz.reduce((n, q) => {
      if (!q.correctAnswers) return n;

      // Multiple-answer questions count only after submission.
      if (
        q.type === "multiple" &&
        !submittedMultiple[q.id]
      ) {
        return n;
      }

      const selected = responses[q.id] || [];

      // Unanswered questions should not receive points.
      if (selected.length === 0) return n;

      const selectedSorted = [...selected].sort((a, b) => a - b);
      const correctSorted = [...q.correctAnswers].sort((a, b) => a - b);

      const isCorrect =
        JSON.stringify(selectedSorted) ===
        JSON.stringify(correctSorted);

      return n + (isCorrect ? 1 : 0);
    }, 0);
  }, [lesson, responses, submittedMultiple]);


  const graded = lesson.quiz.filter(q => q.correctAnswers).length;



  function choose(q, i) {
    setResponses(prev => ({
      ...prev,
      [q.id]: q.type === "multiple"
        ? (prev[q.id] || []).includes(i)
          ? prev[q.id].filter(x => x !== i)
          : [...(prev[q.id] || []), i]
        : [i]
    }));

    // Require resubmission if a multiple-choice answer changes.
    if (q.type === "multiple") {
      setSubmittedMultiple(prev => ({
        ...prev,
        [q.id]: false
      }));
    }
  }


  // Concepts, concept practice and quiz tabs, shared by both layouts.
  function renderPracticeTabs() {
    return (
      <>
          {tab === 'concepts' && (
            <div className="study-cards">
              {lesson.concepts.map(c => (
                <article key={c.term} className="study-card">
                  <h2 dir="right">{c.term}</h2>
                  <p><Rich text={c.definition} /></p>
                </article>
              ))}
            </div>
          )}
    
          {tab === "conceptPractice" && (
            <ConceptQuiz
              key={lesson.id}
              concepts={lesson.concepts}
            />
          )}
    
          {tab === 'quiz' && (
            <div className="quiz-section">
              {lesson.quizAnswerNote && (
                <p className="quiz-notice">
                  {lesson.quizAnswerNote}
                </p>
              )}
    
              {lesson.quiz.map((q, index) => {
                const chosen = responses[q.id] || [];
                const correct = !!q.correctAnswers &&
                  JSON.stringify([...chosen].sort((a, b) => a - b)) ===
                  JSON.stringify([...q.correctAnswers].sort((a, b) => a - b));
                const showFeedback = q.type === "multiple"
                  ? !!submittedMultiple[q.id]
                  : chosen.length > 0;
    
                return (
                  <article className="study-card quiz-card" key={q.id}>
                    <div className="eyebrow">
                      שאלה {index + 1} מתוך {lesson.quiz.length} · {q.type === 'multiple' ? 'בחירה מרובה' : 'בחירה יחידה'}
                    </div>
                    <h2><Rich text={q.question} /></h2>
                    {q.image && (
                      <img
                        className="quiz-figure"
                        src={assetUrl(q.image)}
                        alt="איור מתוך צילום שאלת הבוחן: MSP ביחס לנפח המוח"
                      />
                    )}
    
                    <div className="options-list">
                      {q.options.map((option, i) => {
                        const isChosen = chosen.includes(i);
                        const hasAnswer = showFeedback;
                        const isCorrectAnswer = q.correctAnswers?.includes(i);
    
                        let optionClass = "quiz-option";
    
                        if (isChosen) {
                          optionClass += " chosen";
                        }
    
                        if (hasAnswer && q.correctAnswers) {
                          if (isCorrectAnswer) {
                            optionClass += " answer-correct";
                          } else if (isChosen) {
                            optionClass += " answer-wrong";
                          }
                        }
    
                        return (
                          <label key={i} className={optionClass}>
                            <input
                              type={q.type === "multiple" ? "checkbox" : "radio"}
                              name={q.id}
                              checked={isChosen}
                              onChange={() => choose(q, i)}
                              disabled={showFeedback}
                            />
    
                            <span>
                              {String.fromCharCode(1488 + i)}. <Rich text={option} />
                            </span>
                          </label>
                        );
                      })}
                    </div>
    
    
                    {q.type === "multiple" && !submittedMultiple[q.id] && (
                      <button
                        type="button"
                        className="start-button"
                        style={{ marginTop: "12px" }}
                        disabled={chosen.length === 0}
                        onClick={() => {
                          setSubmittedMultiple(prev => ({
                            ...prev,
                            [q.id]: true
                          }));
                        }}
                      >
                        <CheckCircle2 size={17} />
                        הגשת תשובה
                      </button>
                    )}
    
    
    
                    {showFeedback && (
                      <div
                        className={
                          "quiz-feedback " +
                          (correct ? "correct" : "")
                        }
                      >
                        {!q.correctAnswers ? (
                          <strong>לא קיים מפתח תשובות מאומת לשאלה זו</strong>
                        ) : correct ? (
                          <strong>✓ תשובה נכונה!</strong>
                        ) : (
                          <>
                            <strong>✗ תשובה לא נכונה</strong>
    
                            <p>
                              התשובה הנכונה:{" "}
                              <Rich text={q.correctAnswers.map(i => q.options[i]).join(" / ")} />
                            </p>
                          </>
                        )}
    
                        <p><Rich text={q.explanation} /></p>
                        {q.source && <small>מקור: {sourceText(q.source)}</small>}
                      </div>
                    )}
    
                  </article>
                );
              })}
    
    
              <div className="quiz-actions">
                <button
                  className="outline-button"
                  onClick={() => {
                    setResponses({});
                    setSubmittedMultiple({});
                  }}
                >
                  <RotateCcw size={16} />
                  להתחיל מחדש
                </button>
    
                <strong>
                  תשובות נכונות: {score} מתוך {graded}
                </strong>
              </div>
    
            </div>
          )}
      </>
    );
  }

  // Every lesson uses the topic layout unless it opts out with "layout": "classic".
  const isV2 = lesson.layout !== "classic";
  const isCompleted = studyProgress.data.completedLessonIds.includes(lesson.id);
  const completeButton = (
    <button
      type="button"
      className={isCompleted ? "start-button completed-button" : "outline-button"}
      onClick={() => studyProgress.setLessonCompleted(lesson.id, !isCompleted)}
    >
      <CheckCircle2 size={17} />
      {isCompleted ? "השיעור הושלם ✓" : "סימון השיעור כהושלם"}
    </button>
  );

  if (isV2) {
    const tabs = [
      ['summary', 'סיכום'],
      ['concepts', `מושגים (${lesson.concepts.length})`],
      ['conceptPractice', 'תרגול מושגים'],
      ['quiz', `שאלון (${lesson.quiz.length})`],
    ];
    return (
      <main className="main-content lesson-page lesson-page--v2">
        <header className="v2-head">
          <div className="eyebrow">
            {subjectName} · {lesson.type === "tutorial" ? "תרגול" : "הרצאה"}{lesson.number ? ` ${lesson.number}` : ""}
          </div>
          <h1>{lesson.shortTitle || lesson.title}</h1>
          {lesson.description && <p>{lesson.description}</p>}
          {lesson.lecturer && <p>{lesson.lecturer}</p>}
        </header>

        <div className="v2-toolbar">
          <div className="v2-tabs" role="tablist" aria-label="תוכן השיעור">
            {tabs.map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
          </div>
          {completeButton}
        </div>

        {tab === "summary" && (
          <LessonSummaryV2
            sections={lesson.sections}
            lessonId={lesson.id}
            topicRequest={topicRequest}
            savedTopicIds={savedTopicIds}
            onTopicBookmark={onTopicBookmark}
            onActiveTopicChange={onActiveTopicChange}
          />
        )}
        {tab !== "summary" && renderPracticeTabs()}
      </main>
    );
  }

  return (
    <main className="main-content lesson-page">
      <button className="outline-button" onClick={onBack}>
        <ArrowRight size={16} /> חזרה לסילבוס
      </button>

      <div className="lesson-heading">
        <div className="eyebrow">
          {subjectName} · {lesson.type === "tutorial" ? "תרגול" : "הרצאה"}
        </div>
        <h1>{lesson.title}</h1>
        <p>{lesson.description}</p>
        {lesson.lecturer && (
          <small>{lesson.lecturer}</small>
        )}

        <section className="lesson-tracking" dir="rtl">
          {completeButton}
        </section>
      </div>



      <div className="lesson-tabs" role="tablist" aria-label="תוכן השיעור">
        {[
          ['summary', 'סיכום השיעור'],
          ['concepts', 'מושגים'],
          ['conceptPractice', 'תרגול מושגים'],
          ['quiz', 'שאלון תרגול'],
        ].map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            className={tab === id ? 'active' : ''}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>


      {tab === "summary" && (
        <InteractiveSummary
          sections={lesson.sections}
          lessonId={lesson.id}
          topicRequest={topicRequest}
          savedTopicIds={savedTopicIds}
          onTopicBookmark={onTopicBookmark}
          onActiveTopicChange={onActiveTopicChange}
        />
      )}


      {renderPracticeTabs()}
    </main>
  );
}
