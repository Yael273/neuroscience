import React, { useMemo, useState } from "react";
import { BookOpen, Eye, EyeOff, Search } from "lucide-react";
import { Rich } from "./labKit";
import { assetUrl } from "../utils/assetUrl";
import { isolateLtr } from "../utils/bidi";

// All the concepts of a lesson, grouped by the topic they belong to, next to a picture of that topic.
export default function ConceptList({ concepts, topics, onTopic }) {
  const [query, setQuery] = useState("");
  const [hidden, setHidden] = useState(false);
  const [shown, setShown] = useState([]);
  const needle = query.trim().toLowerCase();
  const found = useMemo(() => needle ? concepts.filter(c => `${c.term} ${c.definition}`.toLowerCase().includes(needle)) : concepts, [concepts, needle]);
  const groups = [...topics.map(t => ({ topic: t, items: found.filter(c => c.topic?.id === t.id) })), { topic: null, items: found.filter(c => !c.topic) }].filter(g => g.items.length);

  return (
    <section className="cl" aria-label="מושגים">
      <div className="cl-tools">
        <label className="cl-search">
          <Search size={18} aria-hidden="true" />
          <input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder="חיפוש מושג" aria-label="חיפוש מושג" />
        </label>
        <button type="button" className="pr-secondary" onClick={() => { setHidden(!hidden); setShown([]); }}>
          {hidden ? <><Eye size={16} aria-hidden="true" /> הציגי את ההגדרות</> : <><EyeOff size={16} aria-hidden="true" /> הסתירי הגדרות ובחני את עצמך</>}
        </button>
        <span className="cl-count" role="status">{needle ? `נמצאו ${found.length} מתוך ${concepts.length}` : `${concepts.length} מושגים`}</span>
      </div>

      {!groups.length && <p className="v2-para">לא נמצא מושג שמתאים לחיפוש.</p>}
      {groups.map(({ topic, items }) => {
        const picture = topic?.figures[0];
        return (
          <article className="cl-group" key={topic?.id || "other"}>
            <header>
              {topic && <span className="v2-kicker">נושא {topic.number}</span>}
              <h2>{topic ? <Rich text={topic.label} /> : "עוד מושגים"}</h2>
            </header>
            <dl>
              {items.map(c => (
                <div key={c.term}>
                  <dt>{isolateLtr(c.term)}</dt>
                  <dd>
                    {hidden && !shown.includes(c.term)
                      ? <button type="button" className="cl-reveal" onClick={() => setShown(s => [...s, c.term])} aria-label={`הצגת ההגדרה של ${c.term}`}>לחצי כדי לראות</button>
                      : <Rich text={c.definition} />}
                  </dd>
                </div>
              ))}
            </dl>
            {topic && (
              <aside>
                {picture && <img src={assetUrl(picture.src)} alt={picture.alt || ""} loading="lazy" onError={e => { e.currentTarget.style.display = "none"; }} />}
                <button type="button" className="pr-secondary" onClick={() => onTopic(topic.id)}><BookOpen size={15} aria-hidden="true" /> לנושא בסיכום</button>
              </aside>
            )}
          </article>
        );
      })}
    </section>
  );
}
