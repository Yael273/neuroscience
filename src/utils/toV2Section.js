// Adapts a lesson section written in an older JSON format to the v2 topic layout.
// Sections already written for v2 (with bottomLine or body) pass through untouched.
//
// Older formats:
//   A. summary + details + visualBlocks (+ image, formulas/examples for math lessons)
//   B. learningFlow: an ordered list of paragraphs, explanations, visuals and notes
//
// The result keeps the original content and order, and adds:
//   flow:   ordered main-column items, rendered by LessonSummaryV2
//   terms:  short term lists for the side rail
//   slides: lecture-slide images, shown as thumbnails in the side rail

const imageKey = (src) => String(src || "").trim().replace(/^\/?public\//, "").replace(/^\/+/, "");
const isSlide = (src) => /(^|\/)slide[-_]?\d+\.(png|jpe?g|webp)$/i.test(imageKey(src));
const slideNumber = (src, given) => {
  if (Number.isFinite(Number(given)) && given !== null && given !== "") return Number(given);
  const match = imageKey(src).match(/slide[-_]?0*(\d+)\./i);
  return match ? Number(match[1]) : null;
};

// Short term lists go to the side rail; long ones stay in the main column.
const RAIL_MAX_TERMS = 4;
const RAIL_MAX_CHARS = 420;
const fitsRail = (terms) =>
  terms.length <= RAIL_MAX_TERMS &&
  terms.reduce((n, t) => n + t.term.length + t.definition.length, 0) <= RAIL_MAX_CHARS;

export function toV2Section(section) {
  if (!section || section.bottomLine !== undefined || Array.isArray(section.body)) return section;

  const flow = [];
  const slides = [];
  const seen = new Set();

  function addSlide(src, slide, alt) {
    const key = imageKey(src);
    if (!key || seen.has(key)) return;
    seen.add(key);
    const n = slideNumber(src, slide);
    slides.push({ src, slide: n, alt: alt || (n ? `שקופית ${n} מתוך המצגת` : "שקופית מהמצגת") });
  }

  function addImage(image, title) {
    const src = image?.src;
    if (!src) return;
    const key = imageKey(src);
    if (image.hotspots?.length) {
      if (seen.has(key)) return;
      seen.add(key);
      flow.push({ kind: "interactiveImage", image, title });
      return;
    }
    if (isSlide(src)) {
      addSlide(src, image.slide, image.caption || image.alt);
      return;
    }
    if (seen.has(key)) return;
    seen.add(key);
    flow.push({ kind: "figure", image: { ...image, caption: image.caption || image.credit } });
  }

  function addBlock(block) {
    if (!block) return;
    switch (block.type) {
      case "comparison":
        flow.push({ kind: "table", table: { title: block.title, columns: block.columns || [], rows: block.rows || [] } });
        break;
      case "table":
        flow.push({ kind: "table", table: { title: block.title, columns: block.headers || block.columns || [], rows: block.rows || [] } });
        break;
      case "takeaway":
        flow.push({ kind: "note", title: block.title, text: block.text });
        break;
      case "image":
      case "diagram": {
        const src = block.src || block.asset;
        if (isSlide(src)) addSlide(src, block.slide, block.caption || block.title || block.alt);
        else if (src && !seen.has(imageKey(src))) {
          seen.add(imageKey(src));
          flow.push({ kind: "visual", block });
        }
        break;
      }
      case "process":
      case "lab":
      case "chart":
      case "calculator":
      case "frameSequence":
        flow.push({ kind: "visual", block });
        break;
      default:
        break;
    }
  }

  const detailObjects = (section.details || []).filter(d => d && typeof d === "object")
    .map(d => ({ term: String(d.term ?? ""), definition: String(d.explanation ?? d.definition ?? "") }));
  const detailStrings = (section.details || []).filter(d => typeof d === "string");
  let terms = [];

  if (section.learningFlow?.length) {
    // Format B: follow the authored order. Summary and details were never shown here;
    // only short term lists are added, in the side rail.
    const blocks = section.visualBlocks || [];
    if (section.image?.hotspots?.length) seen.add(imageKey(section.image.src));
    for (const part of section.learningFlow) {
      if (part.type === "intro" || part.type === "paragraph") flow.push({ kind: "para", text: part.text });
      else if (part.type === "explanation") flow.push({ kind: "subhead", title: part.title, text: part.text });
      else if (part.type === "takeaway") flow.push({ kind: "note", title: part.title, text: part.text });
      else if (part.type === "visual") addBlock(blocks[part.index]);
      else if (part.type === "image") {
        const image = part.src ? part : section.image;
        if (image?.hotspots?.length) {
          flow.push({ kind: "interactiveImage", image, title: section.title });
        } else addImage(image, section.title);
      } else if (part.type === "repetitiveDNAHierarchy") flow.push({ kind: "component", name: part.type });
    }
    if (detailObjects.length && fitsRail(detailObjects)) terms = detailObjects;
  } else {
    // Format A: summary, then details (or math content), then visuals, then the section image.
    if (section.summary) flow.push({ kind: "para", text: section.summary });
    const isMath = section.formulas?.length > 0 || section.examples?.length > 0;
    if (section.image?.hotspots?.length) seen.add(imageKey(section.image.src));
    if (isMath) {
      flow.push({ kind: "math", section });
    } else {
      detailStrings.forEach(text => flow.push({ kind: "para", text }));
      if (detailObjects.length) {
        if (fitsRail(detailObjects)) terms = detailObjects;
        else flow.push({ kind: "glossary", terms: detailObjects });
      }
    }
    (section.visualBlocks || []).forEach(addBlock);
    if (section.image?.src) {
      if (section.image.hotspots?.length) flow.push({ kind: "interactiveImage", image: section.image, title: section.title });
      else addImage(section.image, section.title);
    }
  }

  return {
    id: section.id,
    title: section.title,
    shortTitle: section.shortTitle,
    lead: section.learningQuestion && section.learningQuestion !== section.title ? section.learningQuestion : undefined,
    slidePages: section.slidePages,
    flow,
    terms,
    slides,
    check: section.check,
  };
}
