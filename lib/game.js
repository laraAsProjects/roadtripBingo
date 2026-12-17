// Game rules without any server or browser code, so they can be tested on their own:
// the item list (parse + check), making a balanced 4x4 card, and finding bingo lines.

const SIZE = 4;
const CELLS = SIZE * SIZE;
const LEVELS = ["easy", "medium", "hard"];
const LEVEL_NAMES = { easy: "leicht", medium: "mittel", hard: "schwer" };
const LEVEL_ADJ = { easy: "leichte", medium: "mittlere", hard: "schwere" };
const MARKERS = {
  leicht: "easy", easy: "easy", l: "easy", e: "easy",
  mittel: "medium", medium: "medium", m: "medium",
  schwer: "hard", hard: "hard", s: "hard", h: "hard",
};
const MAX_TEXT = 40;
const WORDS_HINT = 4;

// Rows, columns and the two diagonals, as cell indexes 0..15.
const LINES = [];
for (let r = 0; r < SIZE; r++) LINES.push([0, 1, 2, 3].map((c) => r * SIZE + c));
for (let c = 0; c < SIZE; c++) LINES.push([0, 1, 2, 3].map((r) => r * SIZE + c));
LINES.push([0, 5, 10, 15], [3, 6, 9, 12]);
const ROWS_AND_COLUMNS = LINES.slice(0, 8);

const DEFAULT_MIX = { easy: 7, medium: 6, hard: 3, easyLine: 4 };

// ---------- mix (how many items of each level on one card) ----------

// Returns [mix, error]. easyLine = how many easy items in the "easy line" (the rest of it is medium).
function checkMix(m = {}) {
  const mix = { ...DEFAULT_MIX, ...m };
  for (const k of ["easy", "medium", "hard", "easyLine"]) {
    if (!Number.isInteger(mix[k]) || mix[k] < 0) return [null, `card.${k} must be a whole number >= 0`];
  }
  if (mix.easy + mix.medium + mix.hard !== CELLS) return [null, `card: easy + medium + hard must be ${CELLS}`];
  if (mix.easyLine > SIZE || mix.easyLine < 2) return [null, `card.easyLine must be 2..${SIZE}`];
  if (mix.easy < mix.easyLine) return [null, "card.easy must be at least card.easyLine"];
  if (mix.medium < SIZE - mix.easyLine) return [null, "card.medium is too small to fill the easy line"];
  if (mix.hard > SIZE - 1) return [null, `card.hard can be at most ${SIZE - 1} (one per row/column outside the easy line)`];
  return [mix, null];
}

// ---------- item list ----------

const cleanItemText = (t) => String(t ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim();

// The admin pastes text. Accepted lines:
//   leicht: Schafe auf der Strasse      (also mittel: / schwer:, or easy/medium/hard)
//   Schafe auf der Strasse | leicht
//   # leicht      (a heading: the following lines without a marker get this level)
// Empty lines are skipped. Returns { items, errors, warnings } (errors block saving).
function parseItemText(text) {
  const items = [];
  const errors = [];
  const warnings = [];
  let current = null;
  const seen = new Map();
  String(text ?? "").split(/\r?\n/).forEach((raw, idx) => {
    const n = idx + 1;
    const line = raw.trim();
    if (!line) return;
    let m = line.match(/^#+\s*([A-Za-zäöü]+)\s*:?\s*$/) || line.match(/^([A-Za-zäöü]+)\s*:\s*$/);
    if (m) {
      const lvl = MARKERS[m[1].toLowerCase()];
      if (!lvl) errors.push(`Zeile ${n}: «${line}» ist keine Stufe (leicht, mittel oder schwer).`);
      else current = lvl;
      return;
    }
    let level = null;
    let itemText = line;
    m = line.match(/^([A-Za-zäöü]+)\s*:\s*(.+)$/);
    if (m && MARKERS[m[1].toLowerCase()]) { level = MARKERS[m[1].toLowerCase()]; itemText = m[2]; }
    else {
      m = line.match(/^(.+?)\s*[|;\t]\s*([A-Za-zäöü]+)$/);
      if (m && MARKERS[m[2].toLowerCase()]) { level = MARKERS[m[2].toLowerCase()]; itemText = m[1]; }
      else if (m) { errors.push(`Zeile ${n}: «${m[2]}» ist keine Stufe (leicht, mittel oder schwer).`); return; }
    }
    if (!level) level = current;
    itemText = cleanItemText(itemText);
    if (!level) { errors.push(`Zeile ${n}: Stufe fehlt bei «${itemText}» (z.B. «leicht: ${itemText}»).`); return; }
    if (!itemText) { errors.push(`Zeile ${n}: Text fehlt.`); return; }
    if (itemText.length > MAX_TEXT) { errors.push(`Zeile ${n}: «${itemText}» ist zu lang (höchstens ${MAX_TEXT} Zeichen).`); return; }
    const key = itemText.toLowerCase();
    if (seen.has(key)) { warnings.push(`Zeile ${n}: «${itemText}» kommt doppelt vor (Zeile ${seen.get(key)}), nur einmal übernommen.`); return; }
    seen.set(key, n);
    const longWord = itemText.split(/[\s-]+/).find((w) => w.length > 14);
    if (longWord) warnings.push(`Zeile ${n}: «${longWord}» ist ein langes Wort und wird im Feld sehr klein. Evtl. kürzer oder mit Bindestrich.`);
    if (itemText.split(" ").length > WORDS_HINT) warnings.push(`Zeile ${n}: «${itemText}» hat mehr als ${WORDS_HINT} Wörter, passt evtl. schlecht ins Feld.`);
    items.push({ text: itemText, level });
  });
  return { items, errors, warnings };
}

function itemsToText(items) {
  const out = [];
  for (const lvl of LEVELS) {
    const list = items.filter((i) => i.level === lvl);
    if (!list.length) continue;
    if (out.length) out.push("");
    out.push(`# ${LEVEL_NAMES[lvl]}`, ...list.map((i) => i.text));
  }
  return out.join("\n");
}

function countByLevel(items) {
  const c = { easy: 0, medium: 0, hard: 0 };
  for (const i of items) if (c[i.level] !== undefined) c[i.level]++;
  return c;
}

// Enough items for one card? And enough for different cards? Returns { errors, warnings, counts }.
function checkItemCounts(items, mix = DEFAULT_MIX) {
  const counts = countByLevel(items);
  const errors = [];
  const warnings = [];
  for (const lvl of LEVELS) {
    const need = mix[lvl];
    if (counts[lvl] < need) errors.push(`Zu wenige ${LEVEL_ADJ[lvl]} Dinge: ${counts[lvl]}, jede Karte braucht ${need}.`);
    else if (counts[lvl] < 2 * need) warnings.push(`Nur ${counts[lvl]} ${LEVEL_ADJ[lvl]} Dinge: die Karten werden sich ähnlich (gut wären ${2 * need} oder mehr).`);
  }
  return { errors, warnings, counts };
}

// ---------- card ----------

function shuffle(a, rnd = Math.random) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Picks n items of a level, preferring items that are used least on the other cards of the group.
function pick(items, n, usage, rnd) {
  const list = shuffle([...items], rnd);
  list.sort((a, b) => (usage.get(a.text) || 0) - (usage.get(b.text) || 0));
  return list.slice(0, n);
}

// The layout of levels on one card: one row or column is the "easy line" (easy items, the rest of it
// medium); hard items each get their own row and column outside it, so no line needs two hard items.
function layout(mix, rnd) {
  const line = ROWS_AND_COLUMNS[Math.floor(rnd() * ROWS_AND_COLUMNS.length)];
  const levels = new Array(CELLS).fill(null);
  const lineLevels = shuffle([...Array(mix.easyLine).fill("easy"), ...Array(SIZE - mix.easyLine).fill("medium")], rnd);
  line.forEach((c, k) => { levels[c] = lineLevels[k]; });
  const free = () => levels.map((l, i) => (l ? -1 : i)).filter((i) => i >= 0);
  // hard: distinct rows and distinct columns
  for (let tries = 0; tries < 200; tries++) {
    const cells = shuffle(free(), rnd);
    const chosen = [];
    for (const c of cells) {
      if (chosen.length === mix.hard) break;
      if (chosen.every((o) => Math.floor(o / SIZE) !== Math.floor(c / SIZE) && o % SIZE !== c % SIZE)) chosen.push(c);
    }
    if (chosen.length === mix.hard) { chosen.forEach((c) => { levels[c] = "hard"; }); break; }
  }
  if (levels.filter((l) => l === "hard").length !== mix.hard) throw new Error("could not place hard items");
  const rest = shuffle([
    ...Array(mix.easy - mix.easyLine).fill("easy"),
    ...Array(mix.medium - (SIZE - mix.easyLine)).fill("medium"),
  ], rnd);
  free().forEach((c, k) => { levels[c] = rest[k]; });
  return levels;
}

// How many cells differ between two cards (same item at the same place = not different).
function difference(a, b) {
  let d = 0;
  for (let i = 0; i < CELLS; i++) if (a[i].text !== b[i].text) d++;
  return d;
}
const sameItems = (a, b) => a.map((x) => x.text).sort().join("\n") === b.map((x) => x.text).sort().join("\n");

// Makes a card: 16 cells [{text, level}]. otherCards = cards already in the group (they should differ).
function makeCard(items, mix = DEFAULT_MIX, otherCards = [], rnd = Math.random) {
  const [m, err] = checkMix(mix);
  if (err) throw new Error(err);
  const check = checkItemCounts(items, m);
  if (check.errors.length) {
    const e = new Error("not enough items");
    e.code = "too_few_items";
    e.details = check.errors;
    throw e;
  }
  const usage = new Map();
  for (const card of otherCards) for (const c of card) usage.set(c.text, (usage.get(c.text) || 0) + 1);
  let best = null;
  let bestScore = -1;
  for (let attempt = 0; attempt < 24; attempt++) {
    const levels = layout(m, rnd);
    const pools = {};
    for (const lvl of LEVELS) pools[lvl] = pick(items.filter((i) => i.level === lvl), m[lvl], usage, rnd);
    const card = levels.map((lvl) => {
      const it = pools[lvl].pop();
      return { text: it.text, level: lvl };
    });
    // score: the smallest difference to any other card; a card with exactly the same items counts as worse
    let score = CELLS * 2;
    for (const o of otherCards) score = Math.min(score, difference(card, o) + (sameItems(card, o) ? 0 : CELLS));
    if (score > bestScore) { best = card; bestScore = score; }
    if (score >= CELLS * 2 - 2) break;
  }
  return best;
}

// Is one row or column made of easy items only (or easy + medium, as configured)?
function hasEasyLine(card, mix = DEFAULT_MIX) {
  return ROWS_AND_COLUMNS.some((line) => {
    const lv = line.map((i) => card[i].level);
    return !lv.includes("hard") && lv.filter((l) => l === "easy").length >= mix.easyLine;
  });
}

// ---------- bingo ----------

// ticked: array of cell indexes (or booleans). Returns the indexes into LINES that are complete.
function completeLines(ticked) {
  const on = new Set(Array.isArray(ticked) && typeof ticked[0] === "boolean"
    ? ticked.map((t, i) => (t ? i : -1)).filter((i) => i >= 0)
    : ticked);
  return LINES.map((l, k) => (l.every((i) => on.has(i)) ? k : -1)).filter((k) => k >= 0);
}
const isFull = (ticked) => new Set(ticked).size >= CELLS;

module.exports = {
  SIZE, CELLS, LEVELS, LEVEL_NAMES, LINES, DEFAULT_MIX, MAX_TEXT,
  checkMix, parseItemText, itemsToText, countByLevel, checkItemCounts,
  makeCard, hasEasyLine, completeLines, isFull, difference, shuffle,
};
