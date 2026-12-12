import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Check, RotateCcw, Target, X } from "lucide-react";
import { Rich } from "./labKit";
import { assetUrl } from "../utils/assetUrl";

const sameSet = (a, b) => a.length === b.length && a.every(x => b.includes(x));

/*
 * One question at a time, with a map of all the questions and a summary at the end.
 * questions: [{ id, prompt, options, correct: [index], multiple, explanation, source, image, figure, topic }]
 */
export default function QuestionRunner({ questions, onTopic, onAgain, againLabel = "מההתחלה" }) {
  const [only, setOnly] = useState(null); // ids of a "mistakes only" round
  const [at, setAt] = useState(0);
  const [answers, setAnswers] = useState({});
  const [done, setDone] = useState(false);
  const top = useRef(null);
  const moved = useRef(false);

  const list = useMemo(() => only ? questions.filter(q => only.includes(q.id)) : questions, [questions, only]);
  const q = list[Math.min(at, list.length - 1)];

  // After moving to another question, show its beginning and let screen readers read it.
  useEffect(() => {
    if (!moved.current || !top.current) return;
    moved.current = false;
    top.current.focus({ preventScroll: true });
    const y = top.current.getBoundingClientRect().top;
    if (y < 0 || y > window.innerHeight * .6) top.current.scrollIntoView({ block: "start" });
  }, [at, done, only]);

  if (!q) return null;

  const stateOf = (x) => {
    const a = answers[x.id];
    if (!a?.sent) return "";
    return !x.correct || sameSet(a.picked, x.correct) ? "right" : "wrong";
  };
  const right = list.filter(x => stateOf(x) === "right").length;
  const wrong = list.filter(x => stateOf(x) === "wrong");
  const answered = right + wrong.length;
  const mine = answers[q.id] || { picked: [], sent: false };
  const ok = stateOf(q) === "right";

  const go = (i) => { moved.current = true; setDone(false); setAt(i); };
  const finish = () => { moved.current = true; setDone(true); };
  const pick = (i) => {
    if (mine.sent) return;
    const picked = !q.multiple ? [i] : mine.picked.includes(i) ? mine.picked.filter(x => x !== i) : [...mine.picked, i];
    setAnswers(s => ({ ...s, [q.id]: { picked, sent: !q.multiple } }));
  };
  const restart = () => { moved.current = true; setOnly(null); setAnswers({}); setAt(0); setDone(false); onAgain?.(); };
  const retryWrong = () => {
    const ids = wrong.map(x => x.id);
    moved.current = true;
    setAnswers(s => Object.fromEntries(Object.entries(s).filter(([id]) => !ids.includes(id))));
    setOnly(ids); setAt(0); setDone(false);
  };

  const weak = [...new Map(wrong.filter(x => x.topic).map(x => [x.topic.id, x.topic])).values()];

  return (
    <div className="pr">
      <div className="pr-main">
        <div className="pr-progress">
          <span>{done ? "סיכום" : <>שאלה <bdi>{at + 1}</bdi> מתוך <bdi>{list.length}</bdi></>}{only && " · רק הטעויות"}</span>
          <i aria-hidden="true"><b style={{ width: `${100 * answered / list.length}%` }} /></i>
        </div>

        {done ? (
          <section className="pr-card pr-done" aria-label="סיכום התרגול">
            <h2 ref={top} tabIndex={-1}>{answered < list.length ? "עוד לא ענית על הכול" : wrong.length === 0 ? "הכול נכון!" : "סיימת את הסבב"}</h2>
            <p className="pr-score"><b>{right}</b> <span>נכונות מתוך <bdi>{list.length}</bdi></span></p>
            {answered < list.length && <p className="v2-para">נשארו {list.length - answered} שאלות בלי תשובה.</p>}
            {weak.length > 0 && (
              <div className="pr-weak">
                <strong><Target size={17} aria-hidden="true" /> כדאי לחזור על</strong>
                <ul>{weak.map(t => <li key={t.id}><button type="button" onClick={() => onTopic?.(t.id)}><b>{t.number}</b><span><Rich text={t.label} /></span></button></li>)}</ul>
              </div>
            )}
            {wrong.length > 0 && (
              <div>
                <strong>השאלות שטעית בהן</strong>
                <ul>{wrong.map(x => <li key={x.id}><button type="button" onClick={() => go(list.indexOf(x))}><span><Rich text={x.prompt} /></span></button></li>)}</ul>
              </div>
            )}
            <div className="pr-nav">
              {answered < list.length && <button type="button" className="pr-primary" onClick={() => go(list.findIndex(x => !stateOf(x)))}>לשאלה שלא נענתה</button>}
              {wrong.length > 0 && <button type="button" className={answered < list.length ? "pr-secondary" : "pr-primary"} onClick={retryWrong}>תרגלי רק את הטעויות</button>}
              <button type="button" className="pr-secondary" onClick={restart}><RotateCcw size={16} aria-hidden="true" /> {againLabel}</button>
            </div>
          </section>
        ) : (
          <article className="pr-card" key={q.id}>
            {q.multiple && <span className="v2-kicker">יש יותר מתשובה אחת נכונה</span>}
            <h2 ref={top} tabIndex={-1}><Rich text={q.prompt} /></h2>
            {q.image && <img className="pr-image" src={assetUrl(q.image)} alt="האיור שמצורף לשאלה" />}
            <div className="v2-check-options" role="group" aria-label="תשובות">
              {q.options.map((option, i) => {
                const chosen = mine.picked.includes(i);
                const isKey = mine.sent && q.correct?.includes(i);
                const isMiss = mine.sent && chosen && q.correct && !isKey;
                return (
                  <button key={i} type="button" disabled={mine.sent} aria-pressed={chosen} onClick={() => pick(i)}
                    className={`v2-check-option${isKey ? " is-correct" : isMiss ? " is-wrong" : chosen ? " is-chosen" : ""}`}>
                    <span className="v2-check-letter">{isKey ? <Check size={16} aria-label="נכון" /> : isMiss ? <X size={16} aria-label="לא נכון" /> : String.fromCharCode(1488 + i)}</span>
                    <span><Rich text={option} /></span>
                  </button>
                );
              })}
            </div>
            {q.multiple && !mine.sent && (
              <div><button type="button" className="pr-primary" disabled={!mine.picked.length} onClick={() => setAnswers(s => ({ ...s, [q.id]: { ...mine, sent: true } }))}>בדיקת התשובה</button></div>
            )}

            {mine.sent && (
              <div className={`v2-check-feedback ${ok ? "is-correct" : "is-wrong"}`} role="status">
                <strong>{!q.correct ? "אין מפתח תשובות לשאלה הזו." : ok ? "נכון." : "לא בדיוק."}</strong>{" "}
                <Rich text={q.explanation} />
                {q.figure && (
                  <figure className="pr-figure">
                    <img src={assetUrl(q.figure.src)} alt={q.figure.alt || ""} onError={e => { e.currentTarget.parentElement.style.display = "none"; }} />
                    {q.figure.caption && <figcaption><Rich text={q.figure.caption} /></figcaption>}
                  </figure>
                )}
                {(q.topic || q.source) && (
                  <div className="pr-after">
                    {q.topic && <button type="button" onClick={() => onTopic?.(q.topic.id)}><BookOpen size={15} aria-hidden="true" /> <span>לנושא: <Rich text={q.topic.label} /></span></button>}
                    {q.source && <small><Rich text={q.source} /></small>}
                  </div>
                )}
              </div>
            )}

            <div className="pr-nav">
              <button type="button" className="pr-secondary" disabled={at === 0} onClick={() => go(at - 1)}><ArrowRight size={16} aria-hidden="true" /> הקודמת</button>
              {at < list.length - 1
                ? <button type="button" className={mine.sent ? "pr-primary" : "pr-secondary"} onClick={() => go(at + 1)}>{mine.sent ? "הבאה" : "דילוג"} <ArrowLeft size={16} aria-hidden="true" /></button>
                : <button type="button" className={mine.sent ? "pr-primary" : "pr-secondary"} onClick={finish}>לסיכום <ArrowLeft size={16} aria-hidden="true" /></button>}
            </div>
          </article>
        )}
      </div>

      <aside className="pr-rail" aria-label="מפת השאלות">
        <dl>
          <div className="is-right"><dt>נכון</dt><dd>{right}</dd></div>
          <div className="is-wrong"><dt>טעות</dt><dd>{wrong.length}</dd></div>
          <div><dt>נשאר</dt><dd>{list.length - answered}</dd></div>
        </dl>
        <div className="pr-map">
          {list.map((x, i) => {
            const s = stateOf(x), now = !done && i === at;
            return (
              <button key={x.id} type="button" className={`${s ? `is-${s}` : ""}${now ? " is-now" : ""}`} aria-current={now ? "step" : undefined}
                aria-label={`שאלה ${i + 1}${s === "right" ? ", נכון" : s === "wrong" ? ", טעות" : ""}`} onClick={() => go(i)}>{i + 1}</button>
            );
          })}
        </div>
        {answered > 0 && !done && <button type="button" className="pr-secondary" onClick={restart}><RotateCcw size={15} aria-hidden="true" /> {againLabel}</button>}
      </aside>
    </div>
  );
}
