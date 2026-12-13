import React from "react";
import katex from "katex";
import "katex/dist/katex.min.css";

const cache = new Map();

function toHtml(tex, block) {
  const key = (block ? "B" : "I") + tex;
  if (!cache.has(key)) cache.set(key, katex.renderToString(tex, { displayMode: block, throwOnError: false, strict: "ignore" }));
  return cache.get(key);
}

// Roughly how many characters the reader sees. A short formula stays on one line.
const seen = (tex) => tex.replace(/\\(?:vec|hat|bar|text|mathbf|mathrm|left|right|frac|tfrac|dfrac|sqrt|,|;|!|quad)/g, "").replace(/\\(?:sin|cos|tanh|log|ln|max|min|text)/g, "xxx").replace(/\\[a-zA-Z]+/g, "x").replace(/[{}^_\s]/g, "").length;

// A formula written in TeX. It is always left to right, also inside Hebrew text.
export default function Tex({ tex, block = false }) {
  const Tag = block ? "div" : "span";
  return <Tag className={block ? "tex-block" : seen(tex) <= 22 ? "tex-inline tex-inline--short" : "tex-inline"} dir="ltr" dangerouslySetInnerHTML={{ __html: toHtml(tex, block) }} />;
}
