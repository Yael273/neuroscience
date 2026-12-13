import React, { useMemo, useState } from "react";
import { Seg } from "./labKit";
import QuestionRunner from "./QuestionRunner";
import { isolateLtr } from "../utils/bidi";

function shuffle(items) {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// "LD" and "Linkage disequilibrium (LD)" are the same concept: never offer one against the other.
const names = (term) => term.toLowerCase().split(/[()/,]|\s[-–—]\s/).map(s => s.trim()).filter(s => s.length > 1);
const overlap = (a, b) => names(a).some(x => names(b).some(y => x.includes(y) || y.includes(x)));

// A definition that contains the term itself would give the answer away.
function hideTerm(definition, term) {
  const formulas = [];
  let text = definition.replace(/\$[^$]+\$/g, m => `\u0001${formulas.push(m) - 1}\u0001`);
  const parts = [term, ...term.split(/[()]/)].map(s => s.trim()).filter(s => s.length > 1).sort((a, b) => b.length - a.length);
  for (const part of parts) {
    const safe = part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    text = text.replace(new RegExp(`(^|[^A-Za-zא-ת])${safe}(?![A-Za-zא-ת])`, "gi"), "$1____");
  }
  return text.replace(/\u0001(\d+)\u0001/g, (_, i) => formulas[i]);
}

function buildRound(concepts, topicId, size) {
  const pool = topicId ? concepts.filter(c => c.topic?.id === topicId) : concepts;
  return shuffle(pool).slice(0, size || pool.length).map((c, i) => {
    const others = shuffle(concepts.filter(x => x !== c && !overlap(x.term, c.term)));
    // Two options from the same topic keep the question from being too easy.
    const near = others.filter(x => c.topic && x.topic?.id === c.topic.id).slice(0, 2);
    const options = shuffle([c, ...near, ...others.filter(x => !near.includes(x)).slice(0, 3 - near.length)]);
    return {
      id: `c${i}`, prompt: hideTerm(c.definition, c.term), options: options.map(x => x.term), correct: [options.indexOf(c)],
      explanation: `**${c.term}**: ${c.definition}`, topic: c.topic
    };
  });
}

export default function ConceptQuiz({ concepts: all = [], topics = [], onTopic }) {
  // A few entries are phrased as questions; they read well in the list but not as an answer.
  const concepts = useMemo(() => all.filter(c => !c.term.includes("?")), [all]);
  const [topicId, setTopicId] = useState("");
  const [size, setSize] = useState(10);
  const [round, setRound] = useState(0);
  const questions = useMemo(() => buildRound(concepts, topicId, size), [concepts, topicId, size, round]);
  const withTerms = topics.map(t => [t, concepts.filter(c => c.topic?.id === t.id).length]).filter(x => x[1]);

  return (
    <section className="pr-wrap" aria-label="תרגול מושגים">
      <div className="pr-setup">
        <p>קראי את ההגדרה ובחרי את המושג שמתאים לה.</p>
        <label className="pr-select">
          <span>נושא</span>
          <select value={topicId} onChange={e => setTopicId(e.target.value)}>
            <option value="">{`כל הנושאים (${concepts.length})`}</option>
            {withTerms.map(([t, n]) => <option key={t.id} value={t.id}>{isolateLtr(`${t.label} (${n})`)}</option>)}
          </select>
        </label>
        <Seg label="כמה שאלות?" value={size} onChange={setSize} options={[{ value: 10, label: "עד 10" }, { value: 20, label: "עד 20" }, { value: 0, label: "הכול" }]} />
      </div>
      <QuestionRunner key={`${topicId}-${size}-${round}`} questions={questions} onTopic={onTopic} onAgain={() => setRound(round + 1)} againLabel="סבב חדש" />
    </section>
  );
}
