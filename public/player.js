// Player page /j/<code>: join with a name (or pick your name again), then the 4x4 card.
// Each tick shows an animal (own shuffled deck per player: each animal once before repeats);
// a line that is complete for the first time shows a party (F1, F2, F3 in turn, decided by the server).
(function () {
  const { $, esc, api, toast } = RB;
  const code = decodeURIComponent(location.pathname.split("/")[2] || "");
  const KEY = `rb.player.${code}`;
  const app = $("#app");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const LINES = [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15], [0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15], [0, 5, 10, 15], [3, 6, 9, 12]];

  let group = null;
  let player = null;
  let queue = Promise.resolve();

  RB.scene();

  // ---------- animals and parties ----------
  const scr = $("#scr");
  scr.innerHTML = RBArt.ANIMALS.map(RBArt.actor).join("") + RBArt.partyHTML();
  const fx = $("#fx");
  const fit = () => scr.style.setProperty("--k", fx.clientWidth / 390);
  new ResizeObserver(fit).observe(fx);
  fit();
  const play = (el) => { if (!el) return; el.classList.remove("go"); void el.offsetWidth; el.classList.add("go"); };

  function nextAnimal() {
    const k = `rb.deck.${player.id}`;
    let d = {};
    try { d = JSON.parse(localStorage.getItem(k)) || {}; } catch { d = {}; }
    const ids = RBArt.ANIMALS.map((a) => a.id);
    let deck = Array.isArray(d.deck) ? d.deck.filter((x) => ids.includes(x)) : [];
    if (!deck.length) {
      deck = [...ids];
      for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
      if (deck[0] === d.last) deck.push(deck.shift()); // never the same animal twice in a row
    }
    const id = deck.shift();
    try { localStorage.setItem(k, JSON.stringify({ deck, last: id })); } catch { /* private mode: deck only in memory */ }
    return id;
  }
  function animal() {
    const id = nextAnimal();
    if (reduced.matches) {
      const a = RBArt.ANIMALS.find((x) => x.id === id);
      const s = $("#still");
      s.innerHTML = `${RBArt.staticArt(a)}<span>${esc(a.name)}!</span>`;
      s.classList.remove("show"); void s.offsetWidth; s.classList.add("show");
      return;
    }
    play(scr.querySelector(".a-" + id));
  }
  let partyTimer = null;
  const party = (kind, full) => {
    const pt = scr.querySelector(".party");
    const b = pt.querySelector(".bingo");
    b.textContent = full ? "Volle Karte!" : "Bingo!";
    b.style.fontSize = full ? "54px" : "";
    pt.className = "party";
    scr.querySelectorAll(".actor.go").forEach((a) => a.classList.remove("go")); // the party gets the stage alone
    void pt.offsetWidth;
    pt.className = "party on " + kind;
    if (kind === "f2" && !reduced.matches) play(scr.querySelector(".a-orca"));
    clearTimeout(partyTimer);
    partyTimer = setTimeout(() => { pt.className = "party"; }, 3300);
  };
  scr.addEventListener("click", (e) => { const pt = e.target.closest(".party.on"); if (pt) pt.className = "party"; });

  // ---------- screens ----------
  function showProblem(err, retry) {
    const wrongLink = err && (err.code === "unknown_link" || err.code === "closed");
    app.innerHTML = `<div class="panel card">
      <div class="hello"><svg viewBox="0 0 120 120" aria-hidden="true">${RBArt.hareHead()}</svg>
      <div><h2>${wrongLink ? (err.code === "closed" ? "Runde vorbei" : "Link unbekannt") : "Hoppla"}</h2></div></div>
      <div class="msg ${wrongLink ? "warn" : "bad"}">${esc(err && err.message ? err.message : String(err))}</div>
      ${retry ? `<p style="margin-top:12px"><button class="btn" type="button" id="retry">Nochmal versuchen</button></p>` : ""}</div>`;
    if (retry) $("#retry").onclick = retry;
  }

  function showJoin(problem) {
    player = null;
    setMenu();
    const others = group.players;
    app.innerHTML = `<div class="panel card">
      <h2>Mitspielen</h2>
      ${group.closed ? `<div class="msg warn">Diese Bingo-Runde ist vorbei. Du kannst deine Karte noch anschauen, aber nichts mehr ankreuzen.</div>` : `
      <form id="join">
        <label for="name"><b>Wie heisst du?</b></label>
        <div class="row" style="margin-top:8px">
          <input id="name" type="text" maxlength="24" autocomplete="given-name" autocapitalize="words" enterkeyhint="go" required>
          <button class="btn" type="submit">Karte holen</button>
        </div>
      </form>`}
      <div id="join-msg">${problem ? `<div class="msg bad">${esc(problem)}</div>` : ""}</div>
      ${others.length ? `<p style="margin:16px 0 0"><b>Schon dabei?</b> Tippe auf deinen Namen:</p>
        <div class="names">${others.map((p) => `<button type="button" data-id="${esc(p.id)}">${ava(p.id)}${esc(p.name)}</button>`).join("")}</div>` : ""}
    </div>`;
    const f = $("#join");
    if (f) f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = f.querySelector("button");
      btn.disabled = true;
      try {
        const r = await api(`/api/g/${encodeURIComponent(code)}/join`, { body: { name: $("#name").value } });
        group = r.group;
        setPlayer(r.player);
      } catch (err) {
        $("#join-msg").innerHTML = `<div class="msg bad">${esc(err.message)}</div>`;
        btn.disabled = false;
      }
    });
    app.querySelectorAll(".names button").forEach((b) => { b.onclick = () => loadPlayer(b.dataset.id); });
  }

  // Each player gets an animal: by join order in the group, so names in one group differ (12 animals).
  function animalOf(id) {
    const n = RBArt.ANIMALS.length;
    let k = group.players.findIndex((p) => p.id === id);
    if (k < 0) { k = 0; for (const ch of String(id)) k = (k * 31 + ch.charCodeAt(0)) >>> 0; }
    return RBArt.ANIMALS[k % n];
  }
  function ava(id) { return `<span class="ava">${RBArt.staticArt(animalOf(id))}</span>`; }

  function setMenu() {
    const btn = $("#menuBtn"), menu = $("#menu");
    if (!player) { btn.hidden = true; menu.hidden = true; return; }
    btn.hidden = false;
    btn.innerHTML = ava(player.id);
    btn.setAttribute("aria-label", `Menü (${player.name})`);
    menu.innerHTML = `<div class="menu-who">${ava(player.id)}<b>${esc(player.name)}</b></div>
      <button type="button" class="menu-item" id="switch">Nicht ${esc(player.name)}? Name wechseln</button>`;
    btn.onclick = (e) => { e.stopPropagation(); menu.hidden = !menu.hidden; btn.setAttribute("aria-expanded", String(!menu.hidden)); };
    $("#switch").onclick = () => { menu.hidden = true; try { localStorage.removeItem(KEY); } catch { /* fine */ } showJoin(); };
  }
  document.addEventListener("click", (e) => { const m = $("#menu"); if (m && !m.hidden && !m.contains(e.target)) m.hidden = true; });

  function setPlayer(p) {
    player = p;
    try { localStorage.setItem(KEY, p.id); } catch { /* fine */ }
    renderCard();
  }

  // Long single words (e.g. «Mitternachtssonne») get a smaller font until they fit, so they are not cut in the middle.
  function fitTexts() {
    const probe = document.createElement("span");
    probe.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;font-weight:800;left:0;top:0";
    document.body.appendChild(probe);
    app.querySelectorAll(".cell span").forEach((span) => {
      const room = span.parentElement.clientWidth - 10; // padding + a little air
      const words = span.textContent.split(/\s+|(?<=-)/);
      const widest = (fs) => {
        probe.style.fontSize = fs + "px";
        return Math.max(...words.map((w) => { probe.textContent = w; return probe.getBoundingClientRect().width; }));
      };
      let fs = 13;
      while (fs > 9 && widest(fs) > room) fs -= 0.5;
      span.style.fontSize = fs < 13 ? fs + "px" : "";
      while (fs > 9 && span.offsetHeight > span.parentElement.clientHeight - 6) { fs -= 0.5; span.style.fontSize = fs + "px"; }
    });
    probe.remove();
  }

  function renderCard() {
    $("#gname").textContent = group.name;
    const inLine = new Set(player.lines.flatMap((k) => LINES[k]));
    const on = new Set(player.ticked);
    setMenu();
    app.innerHTML = `<div class="card">
      <div class="card-head"><h2>${ava(player.id)}<span class="who">${esc(player.name)}</span></h2><span class="score${player.bingos ? " big" : ""}">${player.full ? "Volle Karte! " : ""}${player.bingos ? `${player.bingos}× Bingo!` : `${player.ticked.length} / 16`}</span></div>
      <div class="grid" role="group" aria-label="Bingokarte">${player.card.map((c, i) => `<button type="button" class="cell${inLine.has(i) ? " inline" : on.has(i) ? " on" : ""}" data-i="${i}" aria-pressed="${on.has(i)}" ${group.closed ? "disabled" : ""}><span lang="de">${esc(c.text).replace(/(\d) /g, "$1\u00a0")}</span></button>`).join("")}</div>
    </div>
    ${group.closed ? `<div class="msg warn">Diese Bingo-Runde ist vorbei. Du kannst deine Karte noch anschauen, aber nichts mehr ankreuzen.</div>` : ""}
    <div id="card-msg"></div>`;
    app.querySelectorAll(".cell").forEach((b) => { b.onclick = () => tap(Number(b.dataset.i)); });
    fitTexts();
  }

  function tap(i) {
    if (!player || group.closed) return;
    const wasOn = player.ticked.includes(i);
    const before = player;
    // show it at once; the server answer replaces it
    const ticked = wasOn ? player.ticked.filter((x) => x !== i) : [...player.ticked, i].sort((a, b) => a - b);
    const lines = LINES.map((l, k) => (l.every((x) => ticked.includes(x)) ? k : -1)).filter((k) => k >= 0);
    const mayParty = !wasOn && lines.some((k) => LINES[k].includes(i));
    player = { ...player, ticked, lines, bingos: lines.length, full: ticked.length === 16 };
    renderCard();
    const cell = app.querySelector(`.cell[data-i="${i}"]`);
    if (cell) cell.classList.add("pop");
    if (!wasOn && !mayParty) animal();
    if (wasOn) toast(`«${player.card[i].text}» wieder frei.`, "Rückgängig", () => send(i, true, true));
    send(i, !wasOn, false, mayParty, before);
  }

  function send(i, on, quiet, waitForParty, before) {
    if (quiet) {
      player = { ...player, ticked: [...new Set([...player.ticked, i])].sort((a, b) => a - b) };
      renderCard();
    }
    queue = queue.then(async () => {
      try {
        const r = await api(`/api/g/${encodeURIComponent(code)}/p/${encodeURIComponent(player.id)}/tick`, { body: { i, on } });
        player = r.player;
        renderCard();
        if (r.event && r.event.celebration) party(r.event.celebration, r.event.full);
        else if (waitForParty && !quiet) animal();
      } catch (err) {
        if (before) { player = before; renderCard(); }
        else reload();
        if (err.code === "closed") { group.closed = true; renderCard(); }
        const m = $("#card-msg");
        if (m) m.innerHTML = `<div class="msg bad">${esc(err.message)}</div>`;
      }
    });
  }

  async function reload() {
    try {
      const r = await api(`/api/g/${encodeURIComponent(code)}/p/${encodeURIComponent(player.id)}`);
      group = r.group;
      player = r.player;
      renderCard();
    } catch { /* keep what is shown */ }
  }

  async function loadPlayer(id) {
    try {
      const r = await api(`/api/g/${encodeURIComponent(code)}/p/${encodeURIComponent(id)}`);
      group = r.group;
      setPlayer(r.player);
    } catch (err) {
      if (err.code === "unknown_player") {
        try { localStorage.removeItem(KEY); } catch { /* fine */ }
        return showJoin(err.message);
      }
      showProblem(err, () => loadPlayer(id));
    }
  }

  async function start() {
    app.innerHTML = `<div class="panel card"><p class="mut">Einen Moment …</p></div>`;
    try {
      const r = await api(`/api/g/${encodeURIComponent(code)}`);
      group = r.group;
      $("#gname").textContent = group.name;
    } catch (err) {
      return showProblem(err, err.code === "busy" || err.code === "internal" ? start : null);
    }
    let saved = null;
    try { saved = localStorage.getItem(KEY); } catch { /* fine */ }
    if (saved && group.players.some((p) => p.id === saved)) return loadPlayer(saved);
    showJoin();
  }
  start();
  if (document.fonts) document.fonts.ready.then(() => { if (player) fitTexts(); });
  addEventListener("resize", () => { if (player) fitTexts(); });
})();
