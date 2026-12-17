const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const path = require("path");
const game = require("../lib/game");

const example = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "items.example.json"), "utf8")).items;
const mix = game.DEFAULT_MIX;

test("example list: enough items of every level, short texts", () => {
  const c = game.checkItemCounts(example, mix);
  assert.deepStrictEqual(c.errors, []);
  assert.ok(example.length >= 30);
  for (const i of example) assert.ok(i.text.split(" ").length <= 4, i.text);
});

test("card: 16 different items with the configured mix, from the list", () => {
  for (let n = 0; n < 300; n++) {
    const card = game.makeCard(example, mix);
    assert.strictEqual(card.length, 16);
    assert.strictEqual(new Set(card.map((c) => c.text)).size, 16);
    const counts = game.countByLevel(card);
    assert.deepStrictEqual(counts, { easy: 7, medium: 6, hard: 3 });
    for (const c of card) assert.ok(example.some((i) => i.text === c.text && i.level === c.level));
  }
});

test("card: always one easy row or column, hard items never share a row or column", () => {
  for (let n = 0; n < 500; n++) {
    const card = game.makeCard(example, mix);
    assert.ok(game.hasEasyLine(card, mix));
    const hard = card.map((c, i) => (c.level === "hard" ? i : -1)).filter((i) => i >= 0);
    assert.strictEqual(new Set(hard.map((i) => Math.floor(i / 4))).size, hard.length);
    assert.strictEqual(new Set(hard.map((i) => i % 4)).size, hard.length);
  }
});

test("card: other mixes work too (easy line with a medium item)", () => {
  const m = { easy: 6, medium: 7, hard: 3, easyLine: 3 };
  for (let n = 0; n < 200; n++) {
    const card = game.makeCard(example, m);
    assert.deepStrictEqual(game.countByLevel(card), { easy: 6, medium: 7, hard: 3 });
    assert.ok(game.hasEasyLine(card, m));
  }
});

test("cards in one group all differ (15 players)", () => {
  for (let round = 0; round < 20; round++) {
    const cards = [];
    for (let n = 0; n < 15; n++) cards.push(game.makeCard(example, mix, cards));
    for (let a = 0; a < cards.length; a++) {
      for (let b = a + 1; b < cards.length; b++) {
        assert.ok(game.difference(cards[a], cards[b]) >= 8, `cards ${a} and ${b} are too similar`);
      }
    }
  }
});

test("cards differ even with the smallest possible list", () => {
  const items = [
    ...Array.from({ length: 7 }, (_, i) => ({ text: "e" + i, level: "easy" })),
    ...Array.from({ length: 6 }, (_, i) => ({ text: "m" + i, level: "medium" })),
    ...Array.from({ length: 3 }, (_, i) => ({ text: "h" + i, level: "hard" })),
  ];
  const cards = [];
  for (let n = 0; n < 6; n++) cards.push(game.makeCard(items, mix, cards));
  for (let a = 0; a < cards.length; a++) for (let b = a + 1; b < cards.length; b++) assert.ok(game.difference(cards[a], cards[b]) > 0);
});

test("too few items: clear error per level", () => {
  const items = example.filter((i) => i.level !== "hard").concat([{ text: "Elch", level: "hard" }]);
  assert.throws(() => game.makeCard(items, mix), (e) => e.code === "too_few_items" && /schwer/.test(e.details.join()));
  const c = game.checkItemCounts(items, mix);
  assert.strictEqual(c.errors.length, 1);
});

test("mix check", () => {
  assert.ok(game.checkMix({ easy: 8, medium: 6, hard: 3 })[1]); // 17
  assert.ok(game.checkMix({ easy: 3, medium: 10, hard: 3 })[1]); // not enough easy for the line
  assert.ok(game.checkMix({ easy: 5, medium: 7, hard: 4 })[1]); // 4 hard can't avoid the easy line's rows/columns
  assert.strictEqual(game.checkMix({})[1], null);
});

test("bingo: rows, columns, diagonals, several at once, full card", () => {
  assert.deepStrictEqual(game.completeLines([]), []);
  assert.deepStrictEqual(game.completeLines([0, 1, 2]), []);
  assert.deepStrictEqual(game.completeLines([0, 1, 2, 3]), [0]);
  assert.deepStrictEqual(game.completeLines([3, 7, 11, 15]), [7]);
  assert.deepStrictEqual(game.completeLines([0, 5, 10, 15]), [8]);
  assert.deepStrictEqual(game.completeLines([3, 6, 9, 12]), [9]);
  assert.deepStrictEqual(game.completeLines([0, 1, 2, 3, 4, 8, 12]), [0, 4]);
  const all = [...Array(16).keys()];
  assert.strictEqual(game.completeLines(all).length, 10);
  assert.ok(game.isFull(all));
  assert.ok(!game.isFull(all.slice(1)));
  assert.deepStrictEqual(game.completeLines([true, true, true, true, ...Array(12).fill(false)]), [0]);
});

test("item text: headings, markers, pipes, errors, duplicates, round trip", () => {
  const r = game.parseItemText("# leicht\nTunnel\nFähre\n\nschwer: Elch\nOrca | schwer\n# mittel\nRentier\nwild: Bär\nTunnel\nBus im Garten vom Nachbarn\n");
  assert.deepStrictEqual(r.items.slice(0, 5), [
    { text: "Tunnel", level: "easy" }, { text: "Fähre", level: "easy" }, { text: "Elch", level: "hard" },
    { text: "Orca", level: "hard" }, { text: "Rentier", level: "medium" },
  ]);
  assert.ok(r.items.some((i) => i.text === "wild: Bär" && i.level === "medium")); // unknown marker = part of the text
  assert.ok(r.warnings.some((w) => /doppelt/.test(w)));
  assert.ok(r.warnings.some((w) => /Wörter/.test(w)));
  assert.strictEqual(r.errors.length, 0);
  const noLevel = game.parseItemText("Tunnel");
  assert.ok(/Stufe fehlt/.test(noLevel.errors[0]));
  const bad = game.parseItemText("Tunnel | blau");
  assert.ok(/keine Stufe/.test(bad.errors[0]));
  const long = game.parseItemText("leicht: " + "x".repeat(41));
  assert.ok(/zu lang/.test(long.errors[0]));
  const back = game.parseItemText(game.itemsToText(example));
  assert.deepStrictEqual(back.items.map((i) => i.text).sort(), example.map((i) => i.text).sort());
  assert.deepStrictEqual(back.errors, []);
});
