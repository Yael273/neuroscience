
import React, { useState } from "react";
import Sidebar from "./components/layout/Sidebar";
import SyllabusPage from "./pages/SyllabusPage";
import LessonPage from "./pages/LessonPage";
import useStudyProgress from "./hooks/useStudyProgress";
import { subjects } from "./data/syllabus";
import useTopicBookmarks from "./hooks/useTopicBookmarks";
import neuroLesson from "./data/lessons/lesson1.json";
import neuroLesson2 from "./data/lessons/neuro-lesson02.json";
import compLecture from "./data/lessons/compcog-lecture01.json";
import compTutorial from "./data/lessons/compcog-tutorial01.json";
import geneticsLecture from './data/lessons/genetics-lecture01.json';
import ScrollToTop from "./components/ScrollToTop";
import geneticsTutorial from "./data/lessons/genetics-tutorial01.json";
import molecularLecture from "./data/lessons/molecular-neurobiology-lecture01.json";
import molecularLecture2 from "./data/lessons/molecular-neurobiology-lecture02.json";
import brainImagingLesson from "./data/lessons/brain-imaging-lesson01.json";
import brainImagingLesson2 from "./data/lessons/brain-imaging-lesson02.json"
import consciousnessLesson from "./data/lessons/consciousness-lesson01.json";
import appliedGenetics from "./data/lessons/applied-genetics-lecture01.json";
import molecularLecture03 from "./data/lessons/molecular-neurobiology-lecture03.json";
import buddhismLecture01 from "./data/lessons/buddhism-philosophy-lecture01.json";
import buddhismLecture02 from "./data/lessons/buddhism-philosophy-lecture02.json";
import buddhismLecture03 from "./data/lessons/buddhism-philosophy-lecture03.json";
import appliedGeneticsLecture02 from "./data/lessons/applied-genetics-lecture02.json";
import neuroLesson22 from "./data/lessons/lesson2-generalorg.json";
import brainImagingLesson03 from "./data/lessons/brain-imaging-lesson03.json";
import compLecture02 from "./data/lessons/compcog-lecture02.json";
import compMathReview from "./data/lessons/compcog-math-review.json";
import compLecture03 from "./data/lessons/compcog-lecture03.json";
import compTutorial02 from "./data/lessons/compcog-tutorial02.json";
import compTutorial03 from "./data/lessons/compcog-tutorial03.json";
import geneticsTutorial02 from "./data/lessons/genetics-tutorial02.json";
import compLecture04 from "./data/lessons/compcog-lecture04.json";
import compTutorial04 from "./data/lessons/compcog-tutorial04.json";
import compLecture05 from "./data/lessons/compcog-lecture05.json";
import compPerceptron from "./data/lessons/compcog-perceptron.json";
import compTutorial05 from "./data/lessons/compcog-tutorial05.json";
import compLecture06 from "./data/lessons/compcog-lecture06.json";
import compTutorial06 from "./data/lessons/compcog-tutorial06.json";
import compLecture07 from "./data/lessons/compcog-lecture07.json";
import compBrain from "./data/lessons/compcog-brain.json";
import compTutorial07 from "./data/lessons/compcog-tutorial07.json";
import compLecture08 from "./data/lessons/compcog-lecture08.json";
import compTutorial08 from "./data/lessons/compcog-tutorial08.json";
import compLecture09 from "./data/lessons/compcog-lecture09.json";
import compTutorial09 from "./data/lessons/compcog-tutorial09.json";
import compLecture10 from "./data/lessons/compcog-lecture10.json";
import compTutorial10 from "./data/lessons/compcog-tutorial10.json";
import compLecture11 from "./data/lessons/compcog-lecture11.json";
import compTutorial11 from "./data/lessons/compcog-tutorial11.json";
import compExamPrep from "./data/lessons/compcog-exam-prep.json";
import consciousnessLesson03 from "./data/lessons/consciousness-lesson03.json";
import consciousnessLesson01b from "./data/lessons/consciousness-lesson01b.json";
import consciousnessLesson02a from "./data/lessons/consciousness-lesson02a.json";
import consciousnessLesson02b from "./data/lessons/consciousness-lesson02b.json";
import consciousnessLesson02c from "./data/lessons/consciousness-lesson02c.json";
import consciousnessArtHypnosis from "./data/lessons/consciousness-art-hypnosis.json";
import consciousnessArtOcd from "./data/lessons/consciousness-art-ocd.json";
import consciousnessArtSeeing from "./data/lessons/consciousness-art-seeing.json";
import consciousnessArtDid from "./data/lessons/consciousness-art-did.json";
import consciousnessBlagrove from "./data/lessons/consciousness-blagrove.json";
import consciousnessExamPrep from "./data/lessons/consciousness-exam-prep.json";
import brainImagingLesson04 from "./data/lessons/brain-imaging-lesson04.json";
import molecularLecture04 from "./data/lessons/molecular-neurobiology-lecture04.json";
import molecularLecture05 from "./data/lessons/molecular-neurobiology-lecture05.json";
import appliedGeneticsTutorial01 from "./data/lessons/applied-genetics-tutorial01.json";
import geneticsTutorial03 from "./data/lessons/genetics-tutorial03.json";
import appliedGeneticsLecture03 from "./data/lessons/applied-genetics-lecture03.json";
import geneticsLecture03 from "./data/lessons/genetics-lecture03.json";
import geneticsLecture04 from "./data/lessons/genetics-lecture04.json";
import neuroLesson4 from "./data/lessons/neuro-lesson04.json";
import neuroLesson05 from "./data/lessons/neuro-lesson05.json";
import neuroLesson06 from "./data/lessons/neuro-lesson06.json";
import neuroLesson07 from "./data/lessons/neuro-lesson07.json";
import neuroAmputationExam from "./data/lessons/neuro-amputation-exam.json";
import neuroCompletion from "./data/lessons/neuro-completion.json";
import neuroPractice4 from "./data/lessons/neuro4-interactive-practice.json";
import brainImaging5 from "./data/lessons/brain-imaging-lecture05.json";
import brainImaging6 from "./data/lessons/brain-imaging-lecture06.json";
import brainImaging7 from "./data/lessons/brain-imaging-lecture07.json";
import brainImaging8 from "./data/lessons/brain-imaging-lecture08.json";
import brainImaging9 from "./data/lessons/brain-imaging-lecture09.json";
import brainImaging10 from "./data/lessons/brain-imaging-lecture10.json";
import brainImagingExam from "./data/lessons/brain-imaging-exam-practice.json";
import geneticsTutorial4 from "./data/lessons/genetics-tutorial04.json";
import geneticsStudyGuide from "./data/lessons/genetics-study-guide-site-ready.json";
import geneticsLecture05 from "./data/lessons/genetics-lecture05.json";
import geneticsLecture06 from "./data/lessons/genetics-lecture06.json";
import geneticsTutorial05 from "./data/lessons/genetics-tutorial05.json";
import geneticsTutorial06 from "./data/lessons/genetics-tutorial06.json";
import geneticsLecture07 from "./data/lessons/genetics-lecture07.json";
import geneticsTutorial07 from "./data/lessons/genetics-tutorial07.json";
import geneticsLecture08 from "./data/lessons/genetics-lecture08.json";
import geneticsLecture10 from "./data/lessons/genetics-lecture10.json";
import geneticsTutorial08 from "./data/lessons/genetics-tutorial08.json";
import geneticsTutorial09 from "./data/lessons/genetics-tutorial09.json";
import appliedGeneticsLecture04 from "./data/lessons/applied-genetics-lecture04.json";
import appliedGeneticsLecture05 from "./data/lessons/applied-genetics-lecture05.json";
import appliedGeneticsLecture06 from "./data/lessons/applied-genetics-lecture06.json";
import appliedGeneticsTutorial02 from "./data/lessons/applied-genetics-tutorial02.json";
import appliedGeneticsTutorial03 from "./data/lessons/applied-genetics-tutorial03.json";
import appliedGeneticsTutorial04 from "./data/lessons/applied-genetics-tutorial04.json";
import appliedGeneticsTutorial05 from "./data/lessons/applied-genetics-tutorial05.json";

const lessonsById = Object.fromEntries(
  [neuroLesson, neuroLesson2, compLecture, compTutorial, geneticsLecture, geneticsTutorial, molecularLecture, molecularLecture2, brainImagingLesson, brainImagingLesson2, consciousnessLesson, appliedGenetics, molecularLecture03, buddhismLecture01, buddhismLecture02, buddhismLecture03, appliedGeneticsLecture02, neuroLesson22, brainImagingLesson03, compLecture02, compMathReview, compLecture03, compTutorial02, compTutorial03, geneticsTutorial02, compLecture04, compTutorial04, compLecture05, compPerceptron, compTutorial05, compLecture06, compTutorial06, compLecture07, compBrain, compTutorial07, compLecture08, compTutorial08, consciousnessLesson03, brainImagingLesson04, molecularLecture04, appliedGeneticsTutorial01, geneticsTutorial03, appliedGeneticsLecture03, geneticsLecture03, geneticsLecture04, neuroLesson4, neuroLesson05, neuroLesson06, neuroAmputationExam, neuroCompletion, neuroPractice4, brainImaging5, brainImaging6, brainImaging7, brainImaging8, brainImaging9, brainImagingExam, geneticsTutorial4, geneticsStudyGuide, geneticsLecture05, geneticsLecture06, geneticsTutorial05, geneticsTutorial06, geneticsLecture07, geneticsTutorial07, geneticsLecture08, geneticsTutorial08, appliedGeneticsLecture04, appliedGeneticsLecture05, appliedGeneticsTutorial02, appliedGeneticsTutorial03, molecularLecture05, geneticsTutorial09, neuroLesson07, brainImaging10, geneticsLecture10, appliedGeneticsTutorial04, appliedGeneticsTutorial05, compLecture09, compTutorial09, compLecture10, compTutorial10, compLecture11, compTutorial11, compExamPrep, appliedGeneticsLecture06, consciousnessLesson01b, consciousnessLesson02a, consciousnessLesson02b, consciousnessLesson02c, consciousnessArtHypnosis, consciousnessArtOcd, consciousnessArtSeeing, consciousnessArtDid, consciousnessBlagrove, consciousnessExamPrep].map(lesson => [lesson.id, lesson])
);

export default function App() {
  const [activeId, setActiveId] = useState(subjects[0]?.id ?? "");
  const [selectedLessonId, setSelectedLessonId] = useState(null);
  const [activeTopicId, setActiveTopicId] = useState(null);

  const studyProgress = useStudyProgress();
  const [topicRequest, setTopicRequest] = useState(null);
  const { savedIds, toggleBookmark } = useTopicBookmarks(selectedLessonId || "__inactive__");
  const activeLesson = selectedLessonId ? lessonsById[selectedLessonId] : null;

  function navigateToTopic(topicId) {
    setTopicRequest({ topicId, requestId: Date.now() });
  }
  const active = subjects.find(s => s.id === activeId);

  const [activeChapterId, setActiveChapterId] = useState(
    subjects[0]?.chapters[0]?.id ?? null
  );

  function changeSubject(id) {
    setActiveId(id);
    setSelectedLessonId(null);
    setTopicRequest(null);

    const selectedSubject = subjects.find(s => s.id === id);
    setActiveChapterId(selectedSubject?.chapters[0]?.id ?? null);

    window.scrollTo(0, 0);
  }

  function openLesson(chapter) {
    setTopicRequest(null);
    setSelectedLessonId(chapter.lessonIds[0]);
    window.scrollTo(0, 0);
  }


  function changeChapter(chapterId) {
    // Find the selected chapter in the active subject.
    const chapter = active?.chapters.find(
      ch => ch.id === chapterId
    );

    if (!chapter) return;

    // Update the highlighted chapter.
    setActiveChapterId(chapterId);

    // Open the lesson belonging to that chapter.
    const lessonId = chapter.lessonIds?.[0];

    if (lessonId) {
      setTopicRequest(null);
      setSelectedLessonId(lessonId);
    }

    // Scroll to the beginning of the new lesson.
    window.scrollTo({ top: 0, behavior: "smooth" });
  }


  return (
    <div className="app-shell" dir="rtl" lang="he">
      <Sidebar
        activeId={activeId}
        onChange={changeSubject}
        studyProgress={studyProgress}
        activeChapterId={activeChapterId}
        onChapterChange={changeChapter}
        activeLesson={activeLesson}
        savedTopicIds={savedIds}
        onTopicNavigate={navigateToTopic}
        onTopicBookmark={toggleBookmark}
        activeTopicId={activeTopicId}
        onExitLesson={() => { setSelectedLessonId(null); setTopicRequest(null); window.scrollTo(0, 0); }}
      />

      {selectedLessonId ? (
        <LessonPage
          key={selectedLessonId}
          lessonId={selectedLessonId}
          subjectName={active?.name}
          studyProgress={studyProgress}
          topicRequest={topicRequest}
          savedTopicIds={savedIds}
          onTopicBookmark={toggleBookmark}
          onBack={() => { setSelectedLessonId(null); setTopicRequest(null); }}
          onActiveTopicChange={setActiveTopicId}
        />
      ) : (
        active && (
          <SyllabusPage
            subject={active}
            studyProgress={studyProgress}
            activeChapterId={activeChapterId}
            onLessonOpen={(chapter) => {
              setActiveChapterId(chapter.id);
              openLesson(chapter);
            }}
          />
        )
      )}
      <ScrollToTop />
    </div>
  );
}
