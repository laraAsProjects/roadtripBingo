// Roadtrip-Bingo: one admin (password) makes groups; guests join a group with its secret link,
// type their name and get a balanced 4x4 bingo card. Every tick shows an animal, every new line a party.
// No npm dependencies: just Node (>= 20). The QR code library is vendored (vendor/, MIT).
//
//   data/config.json   password, secret, ownerName, card mix - never committed (or env PASSWORD, SECRET, OWNER_NAME)
//   data/state.json    groups, players, cards, ticks - never committed
//   data/items.json    the real item list (edited on the admin page) - never committed;
//                      without it the placeholder list items.example.json is used
//   data/backups/      one copy of state.json per day (last 60) + a copy of items.json before each change

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const game = require("./lib/game");
const qrcode = require("./vendor/qrcode-generator");

const ROOT = __dirname;
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, "data");
const PUBLIC_DIR = path.join(ROOT, "public");
const PORT = Number(process.env.PORT || 3000);
const COOKIE_DAYS = 400;
const MAX_PLAYERS = 40;
const MAX_GROUPS_SHOWN = 500;

// ---------- config ----------

fs.mkdirSync(DATA_DIR, { recursive: true });
const CONFIG_FILE = path.join(DATA_DIR, "config.json");
const config = fs.existsSync(CONFIG_FILE) ? JSON.parse(fs.readFileSync(CONFIG_FILE, "utf8")) : {};
if (process.env.PASSWORD) config.password = process.env.PASSWORD;
if (process.env.SECRET) config.secret = process.env.SECRET;
if (process.env.OWNER_NAME) config.ownerName = process.env.OWNER_NAME;
if (!config.password) throw new Error("No password: put it in data/config.json (see config.example.json) or set PASSWORD");
if (!config.secret || config.secret.length < 16) throw new Error("No secret (min. 16 characters): data/config.json 'secret' or SECRET");
const [MIX, mixError] = game.checkMix(config.card || {});
if (mixError) throw new Error("data/config.json: " + mixError);
const ownerName = () => String(config.ownerName || "").trim();
const tellOwner = () => (ownerName() ? `Bitte sag es ${ownerName()}` : "Bitte sag es der Person, die das Spiel eingerichtet hat");

// ---------- state ----------

const STATE_FILE = path.join(DATA_DIR, "state.json");
const ITEMS_FILE = path.join(DATA_DIR, "items.json");
const EXAMPLE_ITEMS = path.join(ROOT, "items.example.json");
const BACKUP_DIR = path.join(DATA_DIR, "backups");

let state = { groups: [] };
if (fs.existsSync(STATE_FILE)) state = { ...state, ...JSON.parse(fs.readFileSync(STATE_FILE, "utf8")) };

function writeAtomic(file, obj) {
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 1));
  fs.renameSync(tmp, file);
}
const save = () => writeAtomic(STATE_FILE, state);

function backup() {
  if (!fs.existsSync(STATE_FILE)) return;
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const day = new Date().toISOString().slice(0, 10);
  const file = path.join(BACKUP_DIR, `state-${day}.json`);
  if (!fs.existsSync(file)) fs.copyFileSync(STATE_FILE, file);
  const all = fs.readdirSync(BACKUP_DIR).filter((f) => /^state-\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort();
  for (const old of all.slice(0, -60)) fs.unlinkSync(path.join(BACKUP_DIR, old));
}
backup();
setInterval(backup, 3600e3).unref();

function loadItems() {
  const own = fs.existsSync(ITEMS_FILE);
  const raw = JSON.parse(fs.readFileSync(own ? ITEMS_FILE : EXAMPLE_ITEMS, "utf8"));
  const items = (raw.items || [])
    .map((i) => ({ text: String(i.text || "").trim(), level: i.level }))
    .filter((i) => i.text && game.LEVELS.includes(i.level));
  return { items, source: own ? "server" : "example", updatedAt: raw.updatedAt || null };
}
let itemList = loadItems();

// ---------- errors: friendly for players, details for the admin and the log ----------

const recentErrors = []; // last 50, shown on the admin page (since the last start)
const newRef = () => crypto.randomBytes(3).toString("hex").toUpperCase();
function logProblem(ref, where, err, extra = "") {
  const msg = err && err.stack ? err.stack : String(err);
  console.error(`[${new Date().toISOString()}] ref ${ref} ${where} ${extra}\n${msg}`);
  recentErrors.unshift({ ref, time: new Date().toISOString(), where, message: String(err && err.message ? err.message : err), detail: (extra + "\n" + msg).trim().slice(0, 2000) });
  recentErrors.length = Math.min(recentErrors.length, 50);
}

const MESSAGES = {
  unknown_link: () => "Diesen Link kennen wir nicht. Vielleicht ist er alt oder nicht ganz kopiert: frag nach dem aktuellen Link.",
  closed: () => "Diese Bingo-Runde ist vorbei. Frag nach dem Link für die neue Runde.",
  unknown_player: () => "Diese Karte gibt es hier nicht (mehr). Tippe auf deinen Namen oder mach neu mit.",
  name_missing: () => "Bitte schreib deinen Namen.",
  name_taken: (name) => `«${name}» spielt schon mit. Bist du das? Dann tippe unten auf deinen Namen. Sonst nimm einen anderen Namen (z.B. mit Initiale).`,
  group_full: () => `In dieser Runde spielen schon ${MAX_PLAYERS} Leute mit. ${tellOwner()}.`,
  too_many_tries: () => "Zu viele Versuche. Warte ein paar Minuten und versuch es dann nochmal.",
  bad_request: () => "Das hat nicht geklappt. Lade die Seite neu und versuch es nochmal.",
  login_needed: () => "Bitte melde dich neu an.",
  too_few_items: (ref) => `Die Liste mit den Dingen zum Suchen ist noch nicht fertig. ${tellOwner()} (Code ${ref}).`,
  internal: (ref) => `Da ist etwas schiefgelaufen. ${tellOwner()} (Code ${ref}).`,
};
function fail(res, status, code, arg) {
  return json(res, { error: code, message: MESSAGES[code](arg), ...(code === "internal" || code === "too_few_items" ? { ref: arg } : {}) }, status);
}

// ---------- admin login cookie (like sportLog) ----------

function sign(text) {
  return crypto.createHmac("sha256", config.secret).update(text).digest("base64url");
}
function safeEqual(a, b) {
  const ha = crypto.createHash("sha256").update(String(a)).digest();
  const hb = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}
const pwTag = () => sign("pw:" + config.password).slice(0, 12); // new password = logged out everywhere
function cookies(req) {
  return Object.fromEntries((req.headers.cookie || "").split(";").map((c) => c.trim().split("=")).filter((p) => p.length === 2));
}
function authCookie(req, value, days = COOKIE_DAYS) {
  const secure = req.headers["x-forwarded-proto"] === "https" ? "; Secure" : "";
  return `rb_admin=${value}; Path=/; Max-Age=${days * 86400}; HttpOnly; SameSite=Lax${secure}`;
}
function isAdmin(req) {
  const v = cookies(req).rb_admin;
  return !!v && safeEqual(v, sign("admin." + pwTag()));
}

// Rate limits per IP: 10 wrong passwords, 30 unknown group links per 15 min.
const attempts = new Map();
function clientIp(req) {
  const fwd = req.headers["x-forwarded-for"];
  return (fwd ? fwd.split(",")[0] : req.socket.remoteAddress || "").trim();
}
function tooMany(kind, ip, max) {
  const a = attempts.get(kind + ip);
  return a && a.reset > Date.now() && a.count >= max;
}
function noteFailure(kind, ip) {
  const a = attempts.get(kind + ip);
  if (!a || a.reset < Date.now()) attempts.set(kind + ip, { count: 1, reset: Date.now() + 15 * 60e3 });
  else a.count++;
}
setInterval(() => { for (const [k, a] of attempts) if (a.reset < Date.now()) attempts.delete(k); }, 600e3).unref();

// ---------- groups and players ----------

const ID = () => crypto.randomBytes(9).toString("base64url");
const WORDS = ["fjord", "elg", "rein", "hare", "orca", "lunde", "sel", "ørn", "fjell", "bru", "ferje", "rorbu", "tunnel", "hval", "sau", "rev", "ugle", "lemen", "bølge", "øy", "strand", "fyr", "sol", "vind", "båt", "bekk", "foss", "tind", "vik", "nes"]
  .map((w) => w.replace("ø", "o").replace("å", "a").replace("æ", "ae"));
function newCode() {
  for (;;) {
    const w = () => WORDS[crypto.randomInt(WORDS.length)];
    const code = `${w()}-${w()}-${String(crypto.randomInt(10000)).padStart(4, "0")}`;
    if (!state.groups.some((g) => g.code === code)) return code;
  }
}
const findGroup = (code) => state.groups.find((g) => g.code === code);
const cleanName = (v, max = 24) => String(v ?? "").replace(/[\u0000-\u001f\u007f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, max);

function playerView(p) {
  const lines = game.completeLines(p.ticked);
  return { id: p.id, name: p.name, card: p.card, ticked: [...p.ticked].sort((a, b) => a - b), lines, bingos: lines.length, full: game.isFull(p.ticked) };
}
const groupView = (g) => ({ name: g.name, closed: !!g.closedAt, players: g.players.map((p) => ({ id: p.id, name: p.name })) });

// ---------- responses ----------

const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8",
};
const CSP = "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'";
function send(res, status, body, headers = {}) {
  if (res.headersSent) return;
  res.writeHead(status, { "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "X-Frame-Options": "DENY", "Content-Security-Policy": CSP, ...headers });
  res.end(body);
}
const json = (res, obj, status = 200) => send(res, status, JSON.stringify(obj), { "Content-Type": "application/json", "Cache-Control": "no-store" });
function sendFile(res, file, headers = {}) {
  fs.readFile(file, (err, buf) => {
    if (err) return send(res, 404, "Not found", { "Content-Type": "text/plain" });
    send(res, 200, buf, { "Content-Type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream", ...headers });
  });
}
// Pages link their files with ?v=<last change>, so phones never keep an old version.
function sendPage(res, name, status = 200) {
  const files = fs.readdirSync(PUBLIC_DIR).filter((f) => /\.(js|css)$/.test(f));
  const v = Math.max(...files.map((f) => fs.statSync(path.join(PUBLIC_DIR, f)).mtimeMs)).toString(36).slice(0, 8);
  const html = fs.readFileSync(path.join(PUBLIC_DIR, name), "utf8").replace(/(\/assets\/[\w.-]+\.(?:js|css))"/g, `$1?v=${v}"`);
  send(res, status, html, { "Content-Type": TYPES[".html"], "Cache-Control": "no-store" });
}
function readJson(req, limit = 20000) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.setEncoding("utf8");
    req.on("data", (c) => {
      data += c;
      if (data.length > limit) { reject(new Error("too big")); req.destroy(); }
    });
    req.on("end", () => {
      try { resolve(data ? JSON.parse(data) : {}); } catch { reject(new Error("bad json")); }
    });
    req.on("error", reject);
  });
}
function origin(req) {
  if (config.baseUrl) return String(config.baseUrl).replace(/\/+$/, "");
  const proto = req.headers["x-forwarded-proto"] === "https" ? "https" : "http";
  return `${proto}://${req.headers.host || "localhost"}`;
}
function qrSvg(text) {
  const q = qrcode(0, "M");
  q.addData(text);
  q.make();
  const n = q.getModuleCount();
  const m = 4;
  let d = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + m},${r + m}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n + 2 * m} ${n + 2 * m}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#22283B"/></svg>`;
}

// ---------- admin data ----------

function itemReport(items) {
  const c = game.checkItemCounts(items, MIX);
  return { counts: c.counts, need: { easy: MIX.easy, medium: MIX.medium, hard: MIX.hard }, errors: c.errors, warnings: c.warnings };
}
function adminOverview() {
  return {
    ownerName: ownerName(),
    mix: MIX,
    items: { source: itemList.source, updatedAt: itemList.updatedAt, ...itemReport(itemList.items) },
    errorCount: recentErrors.length,
    groups: [...state.groups].reverse().slice(0, MAX_GROUPS_SHOWN).map((g) => ({
      id: g.id, name: g.name, code: g.code, createdAt: g.createdAt, closedAt: g.closedAt || null,
      players: g.players.map((p) => ({ ...playerView(p), card: undefined, joinedAt: p.joinedAt, lastActive: p.lastActive || p.joinedAt })),
    })),
  };
}

// ---------- routes ----------
//   GET  /                      start page (admin: to /admin)
//   GET  /admin                 login or admin page        POST /login {password}   POST /logout
//   GET  /j/<code>              player page (join, rejoin, card)
//   GET  /assets/<file>         page code, pictures, fonts (public: no data in it)
//   GET  /api/info              {ownerName}
//   GET  /api/g/<code>          group name + players       POST /api/g/<code>/join {name}
//   GET  /api/g/<code>/p/<id>   a player's card            POST /api/g/<code>/p/<id>/tick {i, on}
//   admin (login cookie): GET /api/admin/overview, POST /api/admin/groups {name},
//     POST /api/admin/groups/<id>/close {closed}, POST /api/admin/groups/<id>/delete (closed groups only), POST /api/admin/groups/<id>/players/<pid>/remove,
//     GET /api/admin/groups/<id>/qr.svg, GET|PUT /api/admin/items, POST /api/admin/items/check, GET /api/admin/errors

async function handle(req, res) {
  const url = new URL(req.url, "http://x");
  const p = url.pathname;
  const ip = clientIp(req);

  if (req.method === "GET" && /^\/assets\/(fonts\/)?[\w.-]+$/.test(p)) {
    const long = p.startsWith("/assets/fonts/");
    return sendFile(res, path.join(PUBLIC_DIR, p.slice(8)), { "Cache-Control": long ? "public, max-age=2592000" : "no-cache" });
  }
  if (req.method === "GET" && p === "/manifest.webmanifest") return sendFile(res, path.join(PUBLIC_DIR, "manifest.webmanifest"), { "Cache-Control": "no-cache" });
  if (req.method === "GET" && p === "/favicon.ico") return sendFile(res, path.join(PUBLIC_DIR, "icon.svg"), { "Content-Type": "image/svg+xml" });
  if (req.method === "GET" && p === "/healthz") return send(res, 200, "ok", { "Content-Type": "text/plain" });

  if (req.method === "GET" && p === "/") {
    if (isAdmin(req)) return send(res, 302, "", { Location: "/admin" });
    return sendPage(res, "index.html");
  }
  if (req.method === "GET" && /^\/j\/[\w-]{1,60}\/?$/.test(p)) return sendPage(res, "player.html");
  if (req.method === "GET" && p === "/admin") return sendPage(res, isAdmin(req) ? "admin.html" : "login.html");
  if (req.method === "GET" && p === "/api/info") return json(res, { ownerName: ownerName() });

  if (p === "/login" && req.method === "POST") {
    if (tooMany("pw", ip, 10)) return fail(res, 429, "too_many_tries");
    const body = await readJson(req).catch(() => null);
    if (!body || !safeEqual(String(body.password || "").trim(), String(config.password).trim())) {
      noteFailure("pw", ip);
      return json(res, { error: "wrong_password", message: "Falsches Passwort." }, 401);
    }
    return send(res, 204, "", { "Set-Cookie": authCookie(req, sign("admin." + pwTag())) });
  }
  if (p === "/logout" && req.method === "POST") return send(res, 204, "", { "Set-Cookie": authCookie(req, "", 0) });

  // ----- players -----
  let m = p.match(/^\/api\/g\/([\w-]{1,60})(\/.*)?$/);
  if (m) {
    const g = findGroup(m[1]);
    if (!g) {
      if (tooMany("code", ip, 30)) return fail(res, 429, "too_many_tries");
      noteFailure("code", ip);
      return fail(res, 404, "unknown_link");
    }
    const rest = m[2] || "";
    if (rest === "" && req.method === "GET") return json(res, { group: groupView(g) });

    if (rest === "/join" && req.method === "POST") {
      if (g.closedAt) return fail(res, 410, "closed");
      const body = await readJson(req).catch(() => null);
      if (!body) return fail(res, 400, "bad_request");
      const name = cleanName(body.name);
      if (!name) return fail(res, 400, "name_missing");
      const same = g.players.find((x) => x.name.toLowerCase() === name.toLowerCase());
      if (same) return fail(res, 409, "name_taken", same.name);
      if (g.players.length >= MAX_PLAYERS) return fail(res, 409, "group_full");
      let card;
      try {
        card = game.makeCard(itemList.items, MIX, g.players.map((x) => x.card));
      } catch (err) {
        const ref = newRef();
        logProblem(ref, "join: making a card", err, (err.details || []).join(" "));
        return fail(res, err.code === "too_few_items" ? 503 : 500, err.code === "too_few_items" ? "too_few_items" : "internal", ref);
      }
      const now = new Date().toISOString();
      const player = { id: ID(), name, joinedAt: now, lastActive: now, card, ticked: [], wonLines: [], celebrations: 0, fullAt: null };
      g.players.push(player);
      save();
      return json(res, { group: groupView(g), player: playerView(player) });
    }

    const pm = rest.match(/^\/p\/([\w-]{1,30})(\/tick)?$/);
    if (pm) {
      const player = g.players.find((x) => x.id === pm[1]);
      if (!player) return fail(res, 404, "unknown_player");
      if (!pm[2] && req.method === "GET") return json(res, { group: groupView(g), player: playerView(player) });
      if (pm[2] && req.method === "POST") {
        if (g.closedAt) return fail(res, 410, "closed");
        const body = await readJson(req).catch(() => null);
        const i = body && Number.isInteger(body.i) ? body.i : -1;
        if (i < 0 || i >= game.CELLS || typeof body.on !== "boolean") return fail(res, 400, "bad_request");
        const set = new Set(player.ticked);
        const wasOn = set.has(i);
        if (body.on) set.add(i); else set.delete(i);
        player.ticked = [...set].sort((a, b) => a - b);
        player.lastActive = new Date().toISOString();
        // A line that is complete for the first time = a party; the party kind rotates per player.
        const event = { celebration: null, full: false, newLines: [] };
        if (body.on && !wasOn) {
          const lines = game.completeLines(player.ticked);
          event.newLines = lines.filter((k) => !player.wonLines.includes(k));
          const fullNow = game.isFull(player.ticked) && !player.fullAt;
          if (event.newLines.length || fullNow) {
            event.celebration = ["f1", "f2", "f3"][player.celebrations % 3];
            player.celebrations++;
            player.wonLines.push(...event.newLines);
          }
          if (fullNow) { player.fullAt = player.lastActive; event.full = true; }
        }
        save();
        return json(res, { player: playerView(player), event });
      }
    }
    return fail(res, 404, "unknown_link");
  }

  // ----- admin -----
  if (p.startsWith("/api/admin/")) {
    if (!isAdmin(req)) return fail(res, 401, "login_needed");
    if (p === "/api/admin/overview" && req.method === "GET") return json(res, adminOverview());
    if (p === "/api/admin/errors" && req.method === "GET") return json(res, { errors: recentErrors });

    if (p === "/api/admin/groups" && req.method === "POST") {
      const body = await readJson(req).catch(() => null);
      const name = cleanName(body && body.name, 60);
      if (!name) return json(res, { error: "name_missing", message: "Bitte gib der Gruppe einen Namen." }, 400);
      const g = { id: ID(), name, code: newCode(), createdAt: new Date().toISOString(), closedAt: null, players: [], removedPlayers: [] };
      state.groups.push(g);
      save();
      return json(res, { group: { id: g.id, code: g.code } });
    }
    m = p.match(/^\/api\/admin\/groups\/([\w-]+)\/(close|delete|qr\.svg|players\/([\w-]+)\/remove)$/);
    if (m) {
      const g = state.groups.find((x) => x.id === m[1]);
      if (!g) return json(res, { error: "unknown_group", message: "Diese Gruppe gibt es nicht." }, 404);
      if (m[2] === "qr.svg" && req.method === "GET") {
        return send(res, 200, qrSvg(`${origin(req)}/j/${g.code}`), { "Content-Type": "image/svg+xml", "Cache-Control": "no-store" });
      }
      if (m[2] === "close" && req.method === "POST") {
        const body = await readJson(req).catch(() => null);
        if (!body || typeof body.closed !== "boolean") return fail(res, 400, "bad_request");
        g.closedAt = body.closed ? new Date().toISOString() : null;
        save();
        return json(res, adminOverview());
      }
      if (m[2] === "delete" && req.method === "POST") {
        if (!g.closedAt) return json(res, { error: "not_closed", message: "Bitte die Gruppe zuerst schliessen, dann kannst du sie löschen." }, 409);
        // a copy stays in backups/ as a safety net, then the group is gone from the app
        fs.mkdirSync(BACKUP_DIR, { recursive: true });
        const stamp = new Date().toISOString().replace(/[:.]/g, "-");
        writeAtomic(path.join(BACKUP_DIR, `deleted-group-${stamp}-${g.id}.json`), g);
        state.groups = state.groups.filter((x) => x.id !== g.id);
        save();
        return json(res, adminOverview());
      }
      if (m[3] && req.method === "POST") {
        const i = g.players.findIndex((x) => x.id === m[3]);
        if (i < 0) return json(res, { error: "unknown_player", message: "Diese Person ist nicht (mehr) in der Gruppe." }, 404);
        const [gone] = g.players.splice(i, 1);
        (g.removedPlayers = g.removedPlayers || []).push({ ...gone, removedAt: new Date().toISOString() }); // kept as a safety net
        save();
        return json(res, adminOverview());
      }
    }

    if (p === "/api/admin/items" && req.method === "GET") {
      return json(res, { text: game.itemsToText(itemList.items), source: itemList.source, updatedAt: itemList.updatedAt, ...itemReport(itemList.items) });
    }
    if ((p === "/api/admin/items" && req.method === "PUT") || (p === "/api/admin/items/check" && req.method === "POST")) {
      const body = await readJson(req, 200000).catch(() => null);
      if (!body || typeof body.text !== "string") return fail(res, 400, "bad_request");
      const parsed = game.parseItemText(body.text);
      const counts = itemReport(parsed.items);
      const report = { counts: counts.counts, need: counts.need, errors: [...parsed.errors, ...counts.errors], warnings: [...parsed.warnings, ...counts.warnings], total: parsed.items.length };
      if (p.endsWith("/check") || report.errors.length) return json(res, { saved: false, ...report }, p.endsWith("/check") ? 200 : 422);
      if (fs.existsSync(ITEMS_FILE)) {
        fs.mkdirSync(BACKUP_DIR, { recursive: true });
        fs.copyFileSync(ITEMS_FILE, path.join(BACKUP_DIR, `items-${new Date().toISOString().replace(/[:.]/g, "-")}.json`));
      }
      const updatedAt = new Date().toISOString();
      writeAtomic(ITEMS_FILE, { updatedAt, items: parsed.items });
      itemList = loadItems();
      return json(res, { saved: true, ...report, text: game.itemsToText(itemList.items) });
    }
  }

  if (p.startsWith("/api/")) return json(res, { error: "not_found", message: MESSAGES.bad_request() }, 404);
  return sendPage(res, "notfound.html", 404);
}

const server = http.createServer(async (req, res) => {
  try {
    await handle(req, res);
  } catch (err) {
    const ref = newRef();
    logProblem(ref, `${req.method} ${String(req.url).replace(/\/p\/[\w-]+/, "/p/…")}`, err);
    if (!res.headersSent) fail(res, 500, "internal", ref);
  }
});

server.listen(PORT, () => {
  console.log(`Roadtrip-Bingo on http://localhost:${PORT}  (${state.groups.length} groups, items: ${itemList.source}, ${itemList.items.length})`);
});
