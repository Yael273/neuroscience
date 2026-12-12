// Hebrew text is full of left-to-right islands: "300 ms", "p < .05", "Mz = M0(1 − e^(−t/T1))".
// Without help the browser flips a leading number to the wrong side ("ms 300") and moves
// brackets. isolateLtr wraps every such island in Unicode isolates (LRI … PDI).

const LRI = "\u2066", PDI = "\u2069";
const RUN = /[^\u0590-\u05FF\uFB1D-\uFB4F\u2066-\u2069]+/g;
const UNIT = /^(?:[fpnµμmcdkMG]?(?:s|m|g|V|T|Hz|M|L|l|A|Da|J|W|mol|bp)|sec|min|ppm|cc|kb|Mb|Gb|nt|TR|TE|SD|S|K|cM|MAC)(?![A-Za-z])/;
const OPEN = "([{", CLOSE = ")]}";

function firstUnbalanced(s) {
  const stack = [];
  for (let i = 0; i < s.length; i++) {
    if (OPEN.includes(s[i])) stack.push(i);
    else if (CLOSE.includes(s[i]) && stack.pop() === undefined) return i;
  }
  return stack.length ? stack[0] : -1;
}

const ABBREVIATION = /\b(?:vs|al|e\.g|i\.e|cf|Dr|St)$/;
const MEASURED = /(?:\)|(?:^|[\s=<>≈~(−-])[\d.]+\s?(?:ms|s|mm|cm|T|Hz|MHz|%|°)?)$/;

// Where does an island end? At "←" (it points along the Hebrew reading direction), at a full
// stop, and at a comma or colon after a measured value: "1 s, CSF", "C_ (12): 9 C_B_".
// (No lookbehind in these patterns: older Safari cannot parse it.)
function findCut(run) {
  for (const m of run.matchAll(/\s*←\s*|[.;!?]\s+|[,:]\s+(?=[^\s\d]|\d+ [A-Z][A-Za-z]*_)/g)) {
    const before = run.slice(0, m.index);
    if (/^[,:]/.test(m[0]) ? MEASURED.test(before) && firstUnbalanced(before) < 0 : !(m[0][0] === "." && ABBREVIATION.test(before))) return m;
  }
  return null;
}

// Punctuation that belongs to the sentence around the island: " =", ".", closing quotes.
function trimEnd(core) {
  for (;;) {
    const next = core
      .replace(/[\s.,:;!?"“”׳״·|–—]+$/, "")
      .replace(/\s[=+×→≈<>−/-]+$/, "")
      .replace(/× [♀♂]$/, "×")
      .replace(/([^\d])'$/, "$1");
    if (next === core) return core;
    core = next;
  }
}

function wrap(run) {
  const cut = findCut(run);
  if (cut) return wrap(run.slice(0, cut.index)) + cut[0] + wrap(run.slice(cut.index + cut[0].length));

  const lead = run.match(/^(?:(?![<>≤≥±~−+-][\d.])[^A-Za-z\dͰ-Ͽ([{♀♂°√Δ∅∂∇‖∫∑∏._])*/)[0];
  const body = run.slice(lead.length);
  const core = trimEnd(body);
  const tail = body.slice(core.length);
  if (!/[A-Za-z\d\u0370-\u03FF¼½¾⅓⅔]/.test(core)) return run;

  const bad = firstUnbalanced(core);
  if (bad >= 0) return lead + wrap(core.slice(0, bad)) + core[bad] + wrap(core.slice(bad + 1)) + tail;

  // A number followed by an ordinary word ("1918 Holmes") belongs to the Hebrew sentence, not to the island.
  const num = core.match(/^([\d.,]+)\s+(?=[A-Za-z(])/);
  const rest = num && core.slice(num[0].length);
  if (num && !UNIT.test(rest) && /^(?:\(.*|\S+|[A-Za-z][A-Za-z .&'’-]*)$/.test(rest)) return lead + num[0] + wrap(rest) + tail;

  // A short formula stays on one line: "P = Nd / (Na + Nb)".
  const line = core.length <= 24 && /[=×<>≤≥]/.test(core) ? core.replace(/ /g, "\u00a0") : core;
  return lead + LRI + line + PDI + tail;
}

export const isolateLtr = (text) => String(text ?? "").replace(/[\u200e\u200f]/g, "").replace(RUN, (run, at, all) =>
  // "ב-2.5 kb": after a Hebrew prefix the dash is a hyphen, not a minus.
  run[0] === "-" && /[א-ת]/.test(all[at - 1] || "") ? "-" + wrap(run.slice(1)) : wrap(run));
