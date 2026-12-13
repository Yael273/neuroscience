
import React, { Fragment, useEffect, useState } from "react";
import {
    ArrowRight,
    BookOpen,
    Bookmark,
    BookmarkCheck,
    ChevronDown
} from "lucide-react";

import "../../styles/sidebar-topics.css";
import "../../styles/lesson-v2.css";
import { subjects } from "../../data/syllabus";

export default function Sidebar({
    activeId,
    onChange,
    studyProgress,
    activeChapterId,
    onChapterChange,
    activeLesson,
    savedTopicIds = [],
    onTopicNavigate,
    onTopicBookmark,
    activeTopicId,
    onExitLesson,
}) {
    const current = subjects.find(s => s.id === activeId);

    // Allows manually closing the currently selected lesson.
    const [closedLessonId, setClosedLessonId] = useState(null);

    // Open the topic list automatically when switching lessons.
    useEffect(() => {
        setClosedLessonId(null);
    }, [activeLesson?.id]);

    // Inside a lesson the sidebar lists the lesson's topics instead of the subjects
    // (a lesson that opts out with "layout": "classic" keeps the old sidebar).
    if (activeLesson && activeLesson.layout !== "classic") {
        const topics = activeLesson.sections || [];
        const activeIndex = Math.max(0, topics.findIndex(s => s.id === activeTopicId));
        const percent = topics.length ? Math.round(((activeIndex + 1) / topics.length) * 100) : 0;

        return (
            <aside className="sidebar">
                <div className="sidebar-lesson">
                    <button type="button" className="sidebar-lesson-back" onClick={onExitLesson}>
                        <ArrowRight size={15} aria-hidden="true" />
                        חזרה ל{current?.name || "סילבוס"}
                    </button>
                    <div className="sidebar-lesson-meta">
                        {current?.name} · {activeLesson.type === "tutorial" ? "תרגול" : "הרצאה"}{activeLesson.number ? ` ${activeLesson.number}` : ""}
                    </div>
                    <p className="sidebar-lesson-title">{activeLesson.shortTitle || activeLesson.title}</p>
                    <div className="sidebar-lesson-progress" aria-label={`נושא ${activeIndex + 1} מתוך ${topics.length}`}>
                        <span><span style={{ width: `${percent}%` }} /></span>
                        <span>{activeIndex + 1} מתוך {topics.length}</span>
                    </div>
                    <nav className="sidebar-lesson-topics" aria-label="נושאי השיעור">
                        {topics.map((section, i) => {
                            const isActive = section.id === activeTopicId;
                            const bookmarked = savedTopicIds.includes(section.id);
                            const part = section.part && section.part !== topics[i - 1]?.part
                                ? activeLesson.parts?.find(p => p.id === section.part) : null;
                            return (
                                <Fragment key={section.id}>
                                {part && <p className="sidebar-lesson-part">{part.short || part.title}</p>}
                                <div className={"sidebar-lesson-topic" + (isActive ? " is-active" : "")}>
                                    <button
                                        type="button"
                                        className="sidebar-lesson-link"
                                        aria-current={isActive ? "location" : undefined}
                                        onClick={() => onTopicNavigate(section.id)}
                                        title={section.title}
                                    >
                                        <span>{String(i + 1).padStart(2, "0")}</span>
                                        <span>{section.shortTitle || section.title}</span>
                                    </button>
                                    <button
                                        type="button"
                                        className={"sidebar-topic-bookmark" + (bookmarked ? " saved" : "")}
                                        onClick={() => onTopicBookmark(section.id)}
                                        aria-label={`${bookmarked ? "הסרת סימנייה" : "שמירה לחזרה"}: ${section.title}`}
                                        aria-pressed={bookmarked}
                                        title={bookmarked ? "הסרת סימנייה" : "שמירה לחזרה"}
                                    >
                                        {bookmarked ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                                    </button>
                                </div>
                                </Fragment>
                            );
                        })}
                    </nav>
                </div>
            </aside>
        );
    }

    return (
        <aside className="sidebar">
            <div className="brand">
                <div className="brand-line">
                    <span className="brand-icon">
                        <BookOpen size={20} />
                    </span>

                    <strong>
                        סילבוס<span className="brand-dot">.</span>
                    </strong>
                </div>

                <p>כל החומר שצריך כדי להתכונן למבחן.</p>
            </div>

            <nav aria-label="מקצועות">
                <div className="sidebar-label">
                    כל המקצועות
                </div>

                <div className="subjects-menu">
                    {subjects.map(s => {
                        const lessonIds = s.chapters.flatMap(
                            chapter => chapter.lessonIds || []
                        );

                        const progress = studyProgress.getProgress(lessonIds);

                        return (
                            <button
                                key={s.id}
                                type="button"
                                className={
                                    "subject-nav " +
                                    (s.id === activeId ? "active" : "")
                                }
                                onClick={() => onChange(s.id)}
                                aria-current={
                                    s.id === activeId ? "page" : undefined
                                }
                            >
                                <div className="subject-top">
                                    <span
                                        className="subject-symbol"
                                        style={{
                                            background: s.soft,
                                            color: s.color
                                        }}
                                    >
                                        {s.symbol}
                                    </span>

                                    <strong>{s.name}</strong>

                                    <span className="nav-progress">
                                        {progress.percent}%
                                    </span>
                                </div>

                                <div className="progress-track">
                                    <span
                                        style={{
                                            width: `${progress.percent}%`,
                                            background: s.color
                                        }}
                                    />
                                </div>
                            </button>
                        );
                    })}
                </div>
            </nav>

            {current && (
                <div className="chapter-nav">
                    <div className="sidebar-label">
                        פרקים ב{current.name}
                    </div>

                    {current.chapters.map(ch => {
                        const isSelected = Boolean(
                            activeLesson &&
                            ch.id === activeChapterId &&
                            ch.lessonIds?.includes(activeLesson.id)
                        );

                        const isOpen =
                            isSelected &&
                            closedLessonId !== activeLesson?.id;

                        return (
                            <div
                                className="sidebar-chapter-group"
                                key={ch.id}
                            >
                                <div
                                    className={
                                        "chapter-link " +
                                        (isSelected ? "current" : "")
                                    }
                                >
                                    <button
                                        type="button"
                                        className="sidebar-chapter-name"
                                        onClick={() => onChapterChange(ch.id)}
                                    >
                                        <span className="nav-dot" />
                                        <span>{ch.name}</span>
                                    </button>

                                    {isSelected && (
                                        <button
                                            type="button"
                                            className="lesson-toggle"
                                            aria-expanded={isOpen}
                                            aria-controls={`topics-${ch.id}`}
                                            aria-label={
                                                isOpen
                                                    ? `סגירת נושאי ${ch.name}`
                                                    : `פתיחת נושאי ${ch.name}`
                                            }
                                            onClick={() => {
                                                setClosedLessonId(previous =>
                                                    previous === activeLesson.id
                                                        ? null
                                                        : activeLesson.id
                                                );
                                            }}
                                        >
                                            <ChevronDown
                                                size={16}
                                                className={
                                                    isOpen ? "" : "is-closed"
                                                }
                                            />
                                        </button>
                                    )}
                                </div>

                                {isSelected && (
                                    <div
                                        id={`topics-${ch.id}`}
                                        className={
                                            "sidebar-topics-panel " +
                                            (isOpen ? "open" : "closed")
                                        }
                                        inert={!isOpen ? true : undefined}
                                        aria-hidden={!isOpen}
                                    >
                                        <div
                                            className="sidebar-topics"
                                            aria-label={`נושאי ${activeLesson.title}`}
                                        >
                                            {(activeLesson.sections || []).map(section => {
                                                const bookmarked =
                                                    savedTopicIds.includes(section.id);

                                                return (
                                                    <div
                                                        className="sidebar-topic"
                                                        key={section.id}
                                                    >
                                                        <button
                                                            type="button"
                                                            className={
                                                                "sidebar-topic-link" +
                                                                (activeTopicId === section.id ? " active" : "")
                                                            }
                                                            aria-current={
                                                                activeTopicId === section.id ? "location" : undefined
                                                            }
                                                            onClick={() =>
                                                                onTopicNavigate(section.id)
                                                            }
                                                            title={section.title}
                                                        >
                                                            {section.title}
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className={
                                                                "sidebar-topic-bookmark" +
                                                                (bookmarked ? " saved" : "")
                                                            }
                                                            onClick={() =>
                                                                onTopicBookmark(section.id)
                                                            }
                                                            title={
                                                                bookmarked
                                                                    ? "הסרת סימנייה"
                                                                    : "שמירה לחזרה"
                                                            }
                                                            aria-label={
                                                                `${bookmarked
                                                                    ? "הסרת סימנייה"
                                                                    : "שמירה לחזרה"
                                                                }: ${section.title}`
                                                            }
                                                            aria-pressed={bookmarked}
                                                        >
                                                            {bookmarked ? (
                                                                <BookmarkCheck size={15} />
                                                            ) : (
                                                                <Bookmark size={15} />
                                                            )}
                                                        </button>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </aside>
    );
}
