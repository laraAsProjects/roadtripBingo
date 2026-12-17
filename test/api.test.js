// Starts the real server on a free port with an empty temporary data folder and talks to it over HTTP.
const test = require("node:test");
const assert = require("node:assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { spawn } = require("child_process");
const net = require("net");

const ROOT = path.join(__dirname, "..");
let base, child, dataDir, cookie;

const freePort = () => new Promise((ok) => { const s = net.createServer().listen(0, () => { const p = s.address().port; s.close(() => ok(p)); }); });
async function call(p, { method, body, auth, raw } = {}) {
  const r = await fetch(base + p, {
    method: method || (body ? "POST" : "GET"),
    headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(auth ? { Cookie: cookie } : {}) },
    body: body ? JSON.stringify(body) : undefined,
    redirect: "manual",
  });
  if (raw) return r;
  const text = await r.text();
  let j = null;
  try { j = JSON.parse(text); } catch { /* html */ }
  return { status: r.status, j, text };
}

async function startServer() {
  const port = await freePort();
  base = `http://127.0.0.1:${port}`;
  child = spawn(process.execPath, [path.join(ROOT, "server.js")], {
    env: { ...process.env, DATA_DIR: dataDir, PORT: String(port), PASSWORD: "test-password", SECRET: "x".repeat(32), OWNER_NAME: "Testperson" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  child.stderr.on("data", () => {});
  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(base + "/healthz")).ok) break; } catch { /* not yet */ }
    await new Promise((r) => setTimeout(r, 100));
  }
}
test.before(async () => {
  dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "rb-test-"));
  await startServer();
});
test.after(() => {
  child.kill();
  fs.rmSync(dataDir, { recursive: true, force: true });
});

let code, gid;
const players = {};

test("admin: wrong password refused, right one gives a cookie", async () => {
  assert.strictEqual((await call("/api/admin/overview")).status, 401);
  const bad = await call("/login", { body: { password: "nope" } });
  assert.strictEqual(bad.status, 401);
  assert.match(bad.j.message, /Falsches Passwort/);
  const r = await call("/login", { body: { password: "test-password" }, raw: true });
  assert.strictEqual(r.status, 204);
  cookie = r.headers.get("set-cookie").split(";")[0];
  const o = await call("/api/admin/overview", { auth: true });
  assert.strictEqual(o.status, 200);
  assert.strictEqual(o.j.items.source, "example");
  assert.deepStrictEqual(o.j.items.errors, []);
});

test("admin: create a group, link code and QR code", async () => {
  const r = await call("/api/admin/groups", { body: { name: "Gäste diese Woche" }, auth: true });
  assert.strictEqual(r.status, 200);
  code = r.j.group.code;
  gid = r.j.group.id;
  assert.match(code, /^[a-z]+-[a-z]+-\d{4}$/);
  const qr = await call(`/api/admin/groups/${gid}/qr.svg`, { auth: true, raw: true });
  assert.strictEqual(qr.status, 200);
  assert.match(qr.headers.get("content-type"), /svg/);
  assert.match(await qr.text(), /<svg[^>]*viewBox/);
  assert.strictEqual((await call(`/api/admin/groups/${gid}/qr.svg`, { raw: true })).status, 401);
  assert.strictEqual((await call("/api/admin/groups", { body: { name: "  " }, auth: true })).status, 400);
});

test("join: three players get different balanced cards", async () => {
  for (const name of ["Anna", "Ben", "Chris"]) {
    const r = await call(`/api/g/${code}/join`, { body: { name } });
    assert.strictEqual(r.status, 200, r.text);
    assert.strictEqual(r.j.player.name, name);
    assert.strictEqual(r.j.player.card.length, 16);
    assert.deepStrictEqual(r.j.player.ticked, []);
    players[name] = r.j.player;
  }
  const t = (p) => p.card.map((c) => c.text).join("|");
  assert.notStrictEqual(t(players.Anna), t(players.Ben));
  assert.notStrictEqual(t(players.Ben), t(players.Chris));
  const g = await call(`/api/g/${code}`);
  assert.deepStrictEqual(g.j.group.players.map((p) => p.name), ["Anna", "Ben", "Chris"]);
  assert.strictEqual(g.j.group.players[0].card, undefined, "the group view does not show cards");
});

test("join: same name refused (pick it instead), empty name refused", async () => {
  const r = await call(`/api/g/${code}/join`, { body: { name: " anna " } });
  assert.strictEqual(r.status, 409);
  assert.match(r.j.message, /Anna.*spielt schon mit/);
  assert.strictEqual((await call(`/api/g/${code}/join`, { body: { name: "" } })).status, 400);
});

test("rejoin: the same card again by player id", async () => {
  const r = await call(`/api/g/${code}/p/${players.Ben.id}`);
  assert.strictEqual(r.status, 200);
  assert.deepStrictEqual(r.j.player.card, players.Ben.card);
  assert.strictEqual((await call(`/api/g/${code}/p/nobody`)).status, 404);
});

test("tick: bingo lines, party rotation f1 f2 f3 f1, untick, full card", async () => {
  const id = players.Anna.id;
  const tick = (i, on = true) => call(`/api/g/${code}/p/${id}/tick`, { body: { i, on } });
  let r = await tick(0);
  assert.deepStrictEqual(r.j.player.ticked, [0]);
  assert.strictEqual(r.j.event.celebration, null);
  await tick(1); await tick(2);
  r = await tick(3); // row 1
  assert.strictEqual(r.j.event.celebration, "f1");
  assert.deepStrictEqual(r.j.event.newLines, [0]);
  assert.strictEqual(r.j.player.bingos, 1);
  // untick and tick again: same line, no second party
  r = await tick(3, false);
  assert.strictEqual(r.j.player.bingos, 0);
  r = await tick(3);
  assert.strictEqual(r.j.event.celebration, null);
  assert.strictEqual(r.j.player.bingos, 1);
  await tick(4); await tick(8);
  r = await tick(12); // column 1
  assert.strictEqual(r.j.event.celebration, "f2");
  await tick(5); await tick(10);
  r = await tick(15); // diagonal
  assert.strictEqual(r.j.event.celebration, "f3");
  await tick(6);
  r = await tick(7); // row 2 (4,5,6,7)
  assert.strictEqual(r.j.event.celebration, "f1");
  assert.strictEqual(r.j.player.bingos, 4);
  for (const i of [9, 11, 13]) await tick(i);
  r = await tick(14); // last field
  assert.strictEqual(r.j.event.full, true);
  assert.ok(r.j.event.celebration);
  assert.strictEqual(r.j.player.full, true);
  assert.strictEqual(r.j.player.bingos, 10);
  // ticking the same field twice changes nothing
  r = await tick(14);
  assert.strictEqual(r.j.event.celebration, null);
  // bad input
  assert.strictEqual((await call(`/api/g/${code}/p/${id}/tick`, { body: { i: 16, on: true } })).status, 400);
  assert.strictEqual((await call(`/api/g/${code}/p/${id}/tick`, { body: { i: 1 } })).status, 400);
  // the admin sees the progress
  const o = await call("/api/admin/overview", { auth: true });
  const anna = o.j.groups[0].players.find((p) => p.name === "Anna");
  assert.strictEqual(anna.ticked.length, 16);
  assert.strictEqual(anna.full, true);
});

test("wrong link: friendly message, no technical words", async () => {
  const r = await call("/api/g/no-such-code-1234");
  assert.strictEqual(r.status, 404);
  assert.strictEqual(r.j.error, "unknown_link");
  assert.match(r.j.message, /Link kennen wir nicht/);
  const page = await call("/j/no-such-code-1234");
  assert.strictEqual(page.status, 200); // the page loads and then shows the message
  assert.strictEqual((await call("/does-not-exist")).status, 404);
});

test("closed group: no join, no tick, card still readable; reopen works", async () => {
  let r = await call(`/api/admin/groups/${gid}/close`, { body: { closed: true }, auth: true });
  assert.strictEqual(r.status, 200);
  r = await call(`/api/g/${code}/join`, { body: { name: "Dora" } });
  assert.strictEqual(r.status, 410);
  assert.match(r.j.message, /vorbei/);
  r = await call(`/api/g/${code}/p/${players.Ben.id}/tick`, { body: { i: 0, on: true } });
  assert.strictEqual(r.status, 410);
  r = await call(`/api/g/${code}/p/${players.Ben.id}`);
  assert.strictEqual(r.status, 200);
  assert.strictEqual(r.j.group.closed, true);
  await call(`/api/admin/groups/${gid}/close`, { body: { closed: false }, auth: true });
  r = await call(`/api/g/${code}/p/${players.Ben.id}/tick`, { body: { i: 0, on: true } });
  assert.strictEqual(r.status, 200);
});

test("remove player: kept in the data, can join again", async () => {
  let r = await call(`/api/admin/groups/${gid}/players/${players.Chris.id}/remove`, { body: {}, auth: true });
  assert.strictEqual(r.status, 200);
  assert.strictEqual((await call(`/api/g/${code}/p/${players.Chris.id}`)).status, 404);
  const saved = JSON.parse(fs.readFileSync(path.join(dataDir, "state.json"), "utf8"));
  assert.strictEqual(saved.groups[0].removedPlayers[0].name, "Chris");
  r = await call(`/api/g/${code}/join`, { body: { name: "Chris" } });
  assert.strictEqual(r.status, 200);
});

test("item list: check, refuse too few, save, new cards use it, old cards stay", async () => {
  let r = await call("/api/admin/items", { auth: true });
  assert.match(r.j.text, /# leicht/);
  const few = "# leicht\nA\nB\n# mittel\nC\n# schwer\nD";
  r = await call("/api/admin/items/check", { body: { text: few }, auth: true });
  assert.strictEqual(r.status, 200);
  assert.strictEqual(r.j.errors.length, 3);
  assert.match(r.j.errors.join(" "), /Zu wenige leichte Dinge: 2, jede Karte braucht 7/);
  r = await call("/api/admin/items", { method: "PUT", body: { text: few }, auth: true });
  assert.strictEqual(r.status, 422);
  assert.strictEqual(r.j.saved, false);
  assert.ok(!fs.existsSync(path.join(dataDir, "items.json")));

  const own = ["# leicht", ...Array.from({ length: 14 }, (_, i) => `Leicht ${i}`), "# mittel", ...Array.from({ length: 12 }, (_, i) => `Mittel ${i}`), "# schwer", ...Array.from({ length: 6 }, (_, i) => `Schwer ${i}`)].join("\n");
  r = await call("/api/admin/items", { method: "PUT", body: { text: own }, auth: true });
  assert.strictEqual(r.status, 200);
  assert.strictEqual(r.j.saved, true);
  const file = JSON.parse(fs.readFileSync(path.join(dataDir, "items.json"), "utf8"));
  assert.strictEqual(file.items.length, 32);
  r = await call(`/api/g/${code}/join`, { body: { name: "Eva" } });
  assert.ok(r.j.player.card.every((c) => /^(Leicht|Mittel|Schwer) \d+$/.test(c.text)));
  r = await call(`/api/g/${code}/p/${players.Ben.id}`);
  assert.deepStrictEqual(r.j.player.card, players.Ben.card);
  // saving again keeps a backup of the previous list
  await call("/api/admin/items", { method: "PUT", body: { text: own + "\nNoch eins" }, auth: true });
  assert.ok(fs.readdirSync(path.join(dataDir, "backups")).some((f) => f.startsWith("items-")));
});

test("data survives a restart", async () => {
  child.kill();
  await new Promise((r) => child.once("exit", r));
  await startServer();
  const r = await call(`/api/g/${code}/p/${players.Anna.id}`);
  assert.strictEqual(r.j.player.ticked.length, 16);
  assert.strictEqual((await call("/api/admin/items", { auth: true })).j.source, "server");
  const saved = JSON.parse(fs.readFileSync(path.join(dataDir, "state.json"), "utf8"));
  assert.strictEqual(saved.groups.length, 1);
  assert.ok(saved.groups[0].players.find((p) => p.name === "Anna").ticked.length === 16);
  assert.ok(!fs.readdirSync(dataDir).some((f) => f.endsWith(".tmp")));
});

test("pages: start, player, admin login, assets", async () => {
  assert.match((await call("/")).text, /Einladungslink/);
  assert.match((await call(`/j/${code}`)).text, /player\.js\?v=/);
  assert.match((await call("/admin")).text, /Passwort/);
  assert.match((await call("/admin", { auth: true })).text, /Spielleitung/);
  assert.strictEqual((await call("/assets/art.js", { raw: true })).status, 200);
  assert.strictEqual((await call("/assets/fonts/nunito-latin-800-normal.woff2", { raw: true })).status, 200);
  assert.strictEqual((await call("/api/info")).j.ownerName, "Testperson");
});

test("delete group: only when closed, copy kept in backups, link then unknown", async () => {
  let r = await call("/api/admin/groups", { body: { name: "Zum Löschen" }, auth: true });
  const { id, code: c } = r.j.group;
  await call(`/api/g/${c}/join`, { body: { name: "Eva" } });
  r = await call(`/api/admin/groups/${id}/delete`, { body: {}, auth: true });
  assert.strictEqual(r.status, 409);
  await call(`/api/admin/groups/${id}/close`, { body: { closed: true }, auth: true });
  r = await call(`/api/admin/groups/${id}/delete`, { body: {}, auth: true });
  assert.strictEqual(r.status, 200);
  assert.ok(!r.j.groups.some((g) => g.id === id));
  assert.ok(fs.readdirSync(path.join(dataDir, "backups")).some((f) => f.startsWith("deleted-group-") && f.endsWith(`${id}.json`)));
  r = await call(`/api/g/${c}`);
  assert.strictEqual(r.status, 404);
  r = await call(`/api/admin/groups/${id}/delete`, { body: {} });
  assert.strictEqual(r.status, 401);
});
