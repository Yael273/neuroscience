import { toV2Section } from "./toV2Section";

// Connects the concepts and the quiz of a lesson to the topics of its summary.

function picturesOf(section) {
  const all = [...(section.figures || [])];
  for (const item of section.flow || []) {
    if (item.kind === "figures") all.push(...item.items);
    else if (item.kind === "figure" || item.kind === "interactiveImage") all.push({ src: item.image.src, alt: item.image.alt || item.image.caption || section.title });
  }
  return [...all, ...(section.slides || [])].filter(f => f?.src);
}

export function lessonTopics(lesson) {
  return (lesson.sections || []).map((raw, index) => {
    const section = toV2Section(raw);
    const glossary = (section.flow || []).filter(f => f.kind === "glossary").flatMap(f => f.terms);
    return {
      id: section.id, number: index + 1, title: section.title, label: section.shortTitle || section.title,
      pages: section.slidePages || [], figures: picturesOf(section),
      terms: new Set([...(section.terms || []), ...glossary].map(t => t.term)),
      text: plain(JSON.stringify(raw)), words: new Set(wordsOf(JSON.stringify(raw)))
    };
  });
}

const plain = (text) => String(text).replace(/\$[^$]*\$/g, " ").toLowerCase().replace(/[\u2066-\u2069*]/g, "").replace(/[־–—]/g, "-");
const count = (text, word) => text.split(word).length - 1;
const wordsOf = (text) => plain(text).match(/[a-zא-ת][a-zא-ת0-9׳״'"]{2,}/g) || [];

// Finds the topic whose summary shares the rarest words with a text.
// Returns null when the match is weak, or when two topics match almost equally well.
function closestTopic(parts, topics, { least, margin }) {
  const weight = new Map();
  for (const [text, w] of parts) for (const word of wordsOf(text)) weight.set(word, Math.max(weight.get(word) || 0, w));
  const score = topics.map(() => 0);
  for (const [word, w] of weight) {
    const hits = topics.map(t => t.words.has(word));
    const n = hits.filter(Boolean).length;
    if (n) hits.forEach((hit, i) => { if (hit) score[i] += w * Math.log(1 + topics.length / n); });
  }
  const order = score.map((v, i) => [v, i]).sort((x, y) => y[0] - x[0]);
  if (!order.length || order[0][0] < least || (order[1] && order[0][0] < order[1][0] * margin)) return null;
  return topics[order[0][1]];
}

function topicOfConcept({ term, definition }, topics) {
  const exact = topics.find(t => t.terms.has(term));
  if (exact) return exact;
  // "אלל (Allele)" is also looked up as "אלל" and as "Allele".
  const names = [term, ...term.split(/[()/;]|\s[-–—]\s/)].map(x => plain(x).trim()).filter((x, i, all) => x.length > 2 && all.indexOf(x) === i);
  for (const name of names) {
    const best = topics.map(t => [count(t.text, name), t]).sort((a, b) => b[0] - a[0])[0];
    if (best?.[0]) return best[1];
  }
  return closestTopic([[term, 3], [definition, 1]], topics, { least: 5, margin: 1 });
}

// Every concept once, with the topic it belongs to (or null).
export function lessonConcepts(lesson, topics) {
  const seen = new Set();
  return (lesson.concepts || [])
    .map(c => ({ term: c.term, definition: c.definition || c.explanation || "" }))
    .filter(c => c.term && c.definition && !seen.has(c.term) && seen.add(c.term))
    .map(c => ({ ...c, topic: topicOfConcept(c, topics) }));
}

// The slide numbers a question cites, only when they refer to this lesson's own slides.
function citedPages(source, lesson) {
  if (!source) return [];
  if (typeof source === "object") return source.presentation === "lecture" ? source.pages || [] : [];
  const at = source.search(/שקופי(?:ת|ות)/);
  if (at < 0 || /מודול|חתכים|עמוד|et al/.test(source)) return [];
  const other = source.slice(0, at).match(/(?:הרצאה|שיעור|תרגול)\s+(\d+)/);
  if (other && lesson.number && +other[1] !== +lesson.number) return [];
  const pages = [];
  for (const m of source.slice(at).matchAll(/(\d+)(?:\s*[–-]\s*(\d+))?/g)) {
    const from = +m[1], to = m[2] ? +m[2] : from;
    for (let p = from; p <= Math.min(to, from + 30); p++) pages.push(p);
  }
  return pages;
}

// A question's source is either plain text or { presentation, pages }.
function sourceText(source) {
  if (!source || typeof source !== "object") return source || "";
  const pages = source.pages || [];
  return pages.length ? `${pages.length > 1 ? "שקופיות" : "שקופית"} ${pages.join(", ")}` : "";
}

// The answer key of some lessons is always the first option, so options get a mixed but fixed order:
// the same question always looks the same. Symbols, yes/no and "all of the above" keep their order.
const keepsOrder = options => options.length < 3 || options.every(o => String(o).trim().length < 4)
  || options.some(o => /^(כל ה(תשובות|אפשרויות)|כולם|כולן|הכול|אף (אחד|אחת|תשובה))/.test(String(o).trim()));
// An explanation such as "the answers are א׳ and ד׳" points at the original order.
const namesLetter = /(^|[^א-ת"״])[ובלמהש]?[א-ה][׳'](?![א-ת])/;
function mixedOrder(options, seed) {
  const order = options.map((_, i) => i);
  if (keepsOrder(options)) return order;
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  for (let i = order.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    const j = Math.floor((h / 4294967296) * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function lessonQuestions(lesson, topics) {
  return (lesson.quiz || []).map(q => {
    const pages = citedPages(q.source, lesson);
    const hits = topics.map(t => [t.pages.filter(p => pages.includes(p)).length, t]).filter(x => x[0]).sort((a, b) => b[0] - a[0]);
    const correct = q.correctAnswers || (q.correctAnswer != null ? [].concat(q.correctAnswer) : null);
    const topic = hits[0]?.[1] || closestTopic([[q.question, 2], [(correct || []).map(i => q.options[i]).join(" "), 2], [q.explanation, 1]], topics, { least: 9, margin: 1.2 });
    const order = q.image || namesLetter.test(q.explanation || "") ? q.options.map((_, i) => i) : mixedOrder(q.options, `${lesson.id}/${q.id}/${q.question}`);
    return {
      id: q.id, prompt: q.question, options: order.map(i => q.options[i]), image: q.image, multiple: q.type === "multiple",
      correct: correct && correct.map(i => order.indexOf(i)),
      explanation: q.explanation, source: sourceText(q.source), topic,
      // Shown with the explanation only when it comes from a slide the question cites.
      figure: topic?.figures.find(f => f.slide && pages.includes(f.slide)) || null
    };
  });
}
