import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import neuroLesson from "../data/lessons/lesson1.json";
import compLecture from "../data/lessons/compcog-lecture01.json";
import compTutorial from "../data/lessons/compcog-tutorial01.json";
import ConceptQuiz from "../components/ConceptQuiz";
import neuroLesson2 from "../data/lessons/neuro-lesson02.json";
import InteractiveSummary from "../components/InteractiveSummary";
import LessonSummaryV2 from "../components/LessonSummaryV2";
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
import buddhismLecture04 from "../data/lessons/buddhism-philosophy-lecture04.json";
import buddhismLecture05 from "../data/lessons/buddhism-philosophy-lecture05.json";
import buddhismLecture06 from "../data/lessons/buddhism-philosophy-lecture06.json";
import buddhismLecture07 from "../data/lessons/buddhism-philosophy-lecture07.json";
import buddhismLecture08 from "../data/lessons/buddhism-philosophy-lecture08.json";
import buddhismLecture09 from "../data/lessons/buddhism-philosophy-lecture09.json";
import buddhismLecture10 from "../data/lessons/buddhism-philosophy-lecture10.json";
import buddhismFinalAssignment from "../data/lessons/buddhism-philosophy-final-assignment.json";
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
import compTutorial04 from "../data/lessons/compcog-tutorial04.json";
import compLecture05 from "../data/lessons/compcog-lecture05.json";
import compPerceptron from "../data/lessons/compcog-perceptron.json";
import compTutorial05 from "../data/lessons/compcog-tutorial05.json";
import compLecture06 from "../data/lessons/compcog-lecture06.json";
import compTutorial06 from "../data/lessons/compcog-tutorial06.json";
import compLecture07 from "../data/lessons/compcog-lecture07.json";
import compBrain from "../data/lessons/compcog-brain.json";
import compTutorial07 from "../data/lessons/compcog-tutorial07.json";
import compLecture08 from "../data/lessons/compcog-lecture08.json";
import compTutorial08 from "../data/lessons/compcog-tutorial08.json";
import compLecture09 from "../data/lessons/compcog-lecture09.json";
import compTutorial09 from "../data/lessons/compcog-tutorial09.json";
import compLecture10 from "../data/lessons/compcog-lecture10.json";
import compTutorial10 from "../data/lessons/compcog-tutorial10.json";
import compLecture11 from "../data/lessons/compcog-lecture11.json";
import compTutorial11 from "../data/lessons/compcog-tutorial11.json";
import compExamPrep from "../data/lessons/compcog-exam-prep.json";
import consciousnessLesson03 from "../data/lessons/consciousness-lesson03.json";
import consciousnessLesson01b from "../data/lessons/consciousness-lesson01b.json";
import consciousnessLesson02a from "../data/lessons/consciousness-lesson02a.json";
import consciousnessLesson02b from "../data/lessons/consciousness-lesson02b.json";
import consciousnessLesson02c from "../data/lessons/consciousness-lesson02c.json";
import consciousnessArtHypnosis from "../data/lessons/consciousness-art-hypnosis.json";
import consciousnessArtOcd from "../data/lessons/consciousness-art-ocd.json";
import consciousnessArtSeeing from "../data/lessons/consciousness-art-seeing.json";
import consciousnessArtDid from "../data/lessons/consciousness-art-did.json";
import consciousnessBlagrove from "../data/lessons/consciousness-blagrove.json";
import consciousnessExamPrep from "../data/lessons/consciousness-exam-prep.json";
import brainImagingLesson04 from "../data/lessons/brain-imaging-lesson04.json";
import molecularLecture04 from "../data/lessons/molecular-neurobiology-lecture04.json";
import molecularLecture05 from "../data/lessons/molecular-neurobiology-lecture05.json";
import appliedGeneticsTutorial01 from "../data/lessons/applied-genetics-tutorial01.json";
import geneticsTutorial03 from "../data/lessons/genetics-tutorial03.json";
import appliedGeneticsLecture03 from "../data/lessons/applied-genetics-lecture03.json";
import geneticsLecture03 from "../data/lessons/genetics-lecture03.json";
import geneticsLecture04 from "../data/lessons/genetics-lecture04.json";
import neuroLesson04 from "../data/lessons/neuro-lesson04.json";
import neuroLesson05 from "../data/lessons/neuro-lesson05.json";
import neuroLesson06 from "../data/lessons/neuro-lesson06.json";
import neuroLesson07 from "../data/lessons/neuro-lesson07.json";
import neuroAmputationExam from "../data/lessons/neuro-amputation-exam.json";
import neuroCompletion from "../data/lessons/neuro-completion.json";
import neuro4Practice from "../data/lessons/neuro4-interactive-practice.json";
import brainImaging5 from "../data/lessons/brain-imaging-lecture05.json";
import brainImaging6 from "../data/lessons/brain-imaging-lecture06.json";
import brainImaging7 from "../data/lessons/brain-imaging-lecture07.json";
import brainImaging8 from "../data/lessons/brain-imaging-lecture08.json";
import brainImaging9 from "../data/lessons/brain-imaging-lecture09.json";
import brainImaging10 from "../data/lessons/brain-imaging-lecture10.json";
import brainImagingExam from "../data/lessons/brain-imaging-exam-practice.json";
import geneticsTutorial4 from "../data/lessons/genetics-tutorial04.json";
import geneticsStudyGuide from "../data/lessons/genetics-study-guide-site-ready.json";
import geneticsLecture05 from "../data/lessons/genetics-lecture05.json";
import geneticsLecture06 from "../data/lessons/genetics-lecture06.json";
import geneticsTutorial05 from "../data/lessons/genetics-tutorial05.json";
import geneticsTutorial06 from "../data/lessons/genetics-tutorial06.json";
import geneticsLecture07 from "../data/lessons/genetics-lecture07.json";
import geneticsTutorial07 from "../data/lessons/genetics-tutorial07.json";
import geneticsLecture08 from "../data/lessons/genetics-lecture08.json";
import geneticsLecture10 from "../data/lessons/genetics-lecture10.json";
import geneticsTutorial08 from "../data/lessons/genetics-tutorial08.json";
import geneticsTutorial09 from "../data/lessons/genetics-tutorial09.json";
import appliedGeneticsLecture04 from "../data/lessons/applied-genetics-lecture04.json";
import appliedGeneticsLecture05 from "../data/lessons/applied-genetics-lecture05.json";
import appliedGeneticsLecture06 from "../data/lessons/applied-genetics-lecture06.json";
import appliedGeneticsTutorial02 from "../data/lessons/applied-genetics-tutorial02.json";
import appliedGeneticsTutorial03 from "../data/lessons/applied-genetics-tutorial03.json";
import appliedGeneticsTutorial04 from "../data/lessons/applied-genetics-tutorial04.json";
import appliedGeneticsTutorial05 from "../data/lessons/applied-genetics-tutorial05.json";


import ConceptList from "../components/ConceptList";
import QuestionRunner from "../components/QuestionRunner";
import { lessonConcepts, lessonQuestions, lessonTopics } from "../utils/topicIndex";
import "../styles/practice.css";
import "../styles/interactive-summary.css";


// The single registry of every lesson on the site, keyed by lesson id.
// App.jsx imports this too, so a lesson only ever has to be added here.
// What the breadcrumb above a lesson calls it, by lesson type.
const LESSON_KIND = {
  "exam-prep": "הכנה למבחן",
  "study-guide": "מדריך למידה",
  assignment: "מטלת סיום"
};

export const lessonMap = {
  [neuroLesson.id]: neuroLesson,
  [compLecture.id]: compLecture,
  [compTutorial.id]: compTutorial,
  [neuroLesson2.id]: neuroLesson2,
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
  [buddhismLecture04.id]: buddhismLecture04,
  [buddhismLecture05.id]: buddhismLecture05,
  [buddhismLecture06.id]: buddhismLecture06,
  [buddhismLecture07.id]: buddhismLecture07,
  [buddhismLecture08.id]: buddhismLecture08,
  [buddhismLecture09.id]: buddhismLecture09,
  [buddhismLecture10.id]: buddhismLecture10,
  [buddhismFinalAssignment.id]: buddhismFinalAssignment,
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
  [compTutorial04.id]: compTutorial04,
  [compLecture05.id]: compLecture05,
  [compPerceptron.id]: compPerceptron,
  [compTutorial05.id]: compTutorial05,
  [compLecture06.id]: compLecture06,
  [compTutorial06.id]: compTutorial06,
  [compLecture07.id]: compLecture07,
  [compBrain.id]: compBrain,
  [compTutorial07.id]: compTutorial07,
  [compLecture08.id]: compLecture08,
  [compTutorial08.id]: compTutorial08,
  [compLecture09.id]: compLecture09,
  [compTutorial09.id]: compTutorial09,
  [compLecture10.id]: compLecture10,
  [compTutorial10.id]: compTutorial10,
  [compLecture11.id]: compLecture11,
  [compTutorial11.id]: compTutorial11,
  [compExamPrep.id]: compExamPrep,
  [consciousnessLesson03.id]: consciousnessLesson03,
  [consciousnessLesson01b.id]: consciousnessLesson01b,
  [consciousnessLesson02a.id]: consciousnessLesson02a,
  [consciousnessLesson02b.id]: consciousnessLesson02b,
  [consciousnessLesson02c.id]: consciousnessLesson02c,
  [consciousnessArtHypnosis.id]: consciousnessArtHypnosis,
  [consciousnessArtOcd.id]: consciousnessArtOcd,
  [consciousnessArtSeeing.id]: consciousnessArtSeeing,
  [consciousnessArtDid.id]: consciousnessArtDid,
  [consciousnessBlagrove.id]: consciousnessBlagrove,
  [consciousnessExamPrep.id]: consciousnessExamPrep,
  [brainImagingLesson04.id]: brainImagingLesson04,
  [molecularLecture04.id]: molecularLecture04,
  [molecularLecture05.id]: molecularLecture05,
  [appliedGeneticsTutorial01.id]: appliedGeneticsTutorial01,
  [geneticsTutorial03.id]: geneticsTutorial03,
  [appliedGeneticsLecture03.id]: appliedGeneticsLecture03,
  [geneticsLecture03.id]: geneticsLecture03,
  [geneticsLecture04.id]: geneticsLecture04,
  [neuroLesson04.id]: neuroLesson04,
  [neuroLesson05.id]: neuroLesson05,
  [neuroLesson06.id]: neuroLesson06,
  [neuroLesson07.id]: neuroLesson07,
  [neuroAmputationExam.id]: neuroAmputationExam,
  [neuroCompletion.id]: neuroCompletion,
  [neuro4Practice.id]: neuro4Practice,
  [brainImaging5.id]: brainImaging5,
  [brainImaging6.id]: brainImaging6,
  [brainImaging7.id]: brainImaging7,
  [brainImaging8.id]: brainImaging8,
  [brainImaging9.id]: brainImaging9,
  [brainImaging10.id]: brainImaging10,
  [brainImagingExam.id]: brainImagingExam,
  [geneticsTutorial4.id]: geneticsTutorial4,
  [geneticsStudyGuide.id]: geneticsStudyGuide,
  [geneticsLecture05.id]: geneticsLecture05,
  [geneticsLecture06.id]: geneticsLecture06,
  [geneticsTutorial05.id]: geneticsTutorial05,
  [geneticsTutorial06.id]: geneticsTutorial06,
  [geneticsLecture07.id]: geneticsLecture07,
  [geneticsTutorial07.id]: geneticsTutorial07,
  [geneticsLecture08.id]: geneticsLecture08,
  [geneticsLecture10.id]: geneticsLecture10,
  [geneticsTutorial08.id]: geneticsTutorial08,
  [geneticsTutorial09.id]: geneticsTutorial09,
  [appliedGeneticsLecture04.id]: appliedGeneticsLecture04,
  [appliedGeneticsLecture05.id]: appliedGeneticsLecture05,
  [appliedGeneticsLecture06.id]: appliedGeneticsLecture06,
  [appliedGeneticsTutorial02.id]: appliedGeneticsTutorial02,
  [appliedGeneticsTutorial03.id]: appliedGeneticsTutorial03,
  [appliedGeneticsTutorial04.id]: appliedGeneticsTutorial04,
  [appliedGeneticsTutorial05.id]: appliedGeneticsTutorial05,
};

export default function LessonPage({
  onBack, studyProgress, lessonId, subjectName,
  topicRequest, savedTopicIds, onTopicBookmark, onActiveTopicChange
}) {
  const [tab, setTab] = useState("summary");
  const [opened, setOpened] = useState([]);
  useEffect(() => { setOpened(o => o.includes(tab) ? o : [...o, tab]); }, [tab]);
  useEffect(() => {
    if (topicRequest?.topicId) setTab("summary");
  }, [topicRequest]);
  const lesson = lessonMap[lessonId] || neuroLesson;

  const topics = useMemo(() => lessonTopics(lesson), [lesson]);
  const concepts = useMemo(() => lessonConcepts(lesson, topics), [lesson, topics]);
  const questions = useMemo(() => lessonQuestions(lesson, topics), [lesson, topics]);

  // "To the topic" links inside these tabs open the summary at that topic.
  const [ownRequest, setOwnRequest] = useState(null);
  const request = [topicRequest, ownRequest].filter(Boolean).sort((x, y) => y.requestId - x.requestId)[0] || null;
  function openTopic(topicId) {
    setOwnRequest({ topicId, requestId: Date.now() });
    setTab("summary");
  }

  const tabs = [
    ["summary", "סיכום"],
    concepts.length > 0 && ["concepts", `מושגים (${concepts.length})`],
    concepts.length > 3 && ["conceptPractice", "תרגול מושגים"],
    questions.length > 0 && ["quiz", `שאלון (${questions.length})`]
  ].filter(Boolean);

  // Once opened, a panel stays mounted, so answers are kept when moving between tabs.
  const panel = (id, content) => opened.includes(id) && <div className="pr-panel" hidden={tab !== id}>{content}</div>;
  const practiceTabs = (
    <>
      {panel("concepts", <ConceptList concepts={concepts} topics={topics} onTopic={openTopic} />)}
      {panel("conceptPractice", <ConceptQuiz concepts={concepts} topics={topics} onTopic={openTopic} />)}
      {panel("quiz", <QuestionRunner questions={questions} onTopic={openTopic} />)}
    </>
  );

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
    return (
      <main className="main-content lesson-page lesson-page--v2">
        <header className="v2-head">
          <div className="eyebrow">
            {subjectName} · {LESSON_KIND[lesson.type] || (lesson.type === "tutorial" ? "תרגול" : "הרצאה")}{lesson.number && !LESSON_KIND[lesson.type] ? ` ${lesson.number}` : ""}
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
            parts={lesson.parts}
            lessonId={lesson.id}
            topicRequest={request}
            savedTopicIds={savedTopicIds}
            onTopicBookmark={onTopicBookmark}
            onActiveTopicChange={onActiveTopicChange}
          />
        )}
        {practiceTabs}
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
        {tabs.map(([id, label]) => (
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
          topicRequest={request}
          savedTopicIds={savedTopicIds}
          onTopicBookmark={onTopicBookmark}
          onActiveTopicChange={onActiveTopicChange}
        />
      )}


      {practiceTabs}
    </main>
  );
}
