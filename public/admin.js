// Admin page: groups (create, link + QR, players and progress, close/reopen), the item list, technical problems.
(function () {
  const { $, esc, api, toast, fmtDate, fmtTime } = RB;
  const LEVEL = { easy: "leicht", medium: "mittel", hard: "schwer" };
  const openGroups = new Set();
  let data = null;
  let firstLoad = true;

  RB.scene();

  const showTop = (err) => {
    $("#top-msg").innerHTML = err ? `<div class="msg bad">${esc(err.message || err)}</div>` : "";
    if (err && err.code === "login_needed") setTimeout(() => location.reload(), 1500);
  };

  async function load() {
    try {
      data = await api("/api/admin/overview");
      showTop(null);
      if (firstLoad && data.groups[0]) openGroups.add(data.groups[0].id);
      firstLoad = false;
      renderGroups();
      renderErrors();
    } catch (err) { showTop(err); }
  }

  function renderGroups() {
    const box = $("#groups");
    if (!data.groups.length) { box.innerHTML = `<p class="mut">Noch keine Gruppe. Erstelle oben die erste.</p>`; return; }
    box.innerHTML = data.groups.map((g) => {
      const link = `${location.origin}/j/${g.code}`;
      return `<details class="group" data-id="${esc(g.id)}" ${openGroups.has(g.id) ? "open" : ""}>
        <summary><span class="gname">${esc(g.name)} <span class="small mut">${fmtDate(g.createdAt).slice(0, 6)}</span></span>
          <span class="tag">${g.players.length} ${g.players.length === 1 ? "Person" : "Personen"}</span>
          <span class="tag ${g.closedAt ? "closed" : ""}">${g.closedAt ? "geschlossen" : "offen"}</span></summary>
        <div class="gbody">
          <p class="small mut" style="margin:0 0 8px">Erstellt am ${fmtDate(g.createdAt)}${g.closedAt ? `, geschlossen am ${fmtDate(g.closedAt)}` : ""}</p>
          <div class="share">
            <div>
              <b>Einladungslink</b>
              <div class="code" style="margin-top:6px">${esc(link)}</div>
              <div class="actions"><button class="btn" type="button" data-copy="${esc(link)}">Link kopieren</button>
              <a class="ghost" style="display:inline-flex;align-items:center;text-decoration:none" href="${esc(link)}" target="_blank" rel="noopener">Öffnen</a></div>
              <p class="small mut" style="margin:8px 0 0">Wer den Link oder den QR-Code hat, kann mitspielen. Gäste brauchen kein Passwort.</p>
            </div>
            <img src="/api/admin/groups/${encodeURIComponent(g.id)}/qr.svg" alt="QR-Code für ${esc(g.name)}" loading="lazy">
          </div>
          ${g.players.length ? `<table class="players"><thead><tr><th>Name</th><th>Karte</th><th>Gesehen</th><th>Bingo</th><th>Zuletzt</th><th></th></tr></thead><tbody>
            ${g.players.map((p) => `<tr>
              <td><b>${esc(p.name)}</b>${p.full ? ` <span class="tag">voll</span>` : ""}</td>
              <td><div class="dots" aria-label="${p.ticked.length} von 16">${Array.from({ length: 16 }, (_, i) => `<i class="${p.ticked.includes(i) ? "on" : ""}"></i>`).join("")}</div></td>
              <td>${p.ticked.length}/16</td><td>${p.bingos ? `${p.bingos}×` : "–"}</td>
              <td class="small">${fmtTime(p.lastActive)}</td>
              <td><button class="link" type="button" data-remove="${esc(p.id)}" data-name="${esc(p.name)}" aria-label="${esc(p.name)} entfernen">entfernen</button></td>
            </tr>`).join("")}</tbody></table>` : `<p class="mut" style="margin-top:12px">Noch niemand dabei.</p>`}
          <div class="actions">
            ${g.closedAt ? `<button class="ghost" type="button" data-close="0">Wieder öffnen</button><button class="ghost danger" type="button" data-delete="1">Gruppe löschen</button>` : `<button class="ghost danger" type="button" data-close="1">Gruppe schliessen</button>`}
          </div>
        </div>
      </details>`;
    }).join("");
    box.querySelectorAll("details.group").forEach((d) => {
      d.addEventListener("toggle", () => { if (d.open) openGroups.add(d.dataset.id); else openGroups.delete(d.dataset.id); });
    });
  }

  $("#groups").addEventListener("click", async (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const g = data.groups.find((x) => x.id === b.closest(".group").dataset.id);
    try {
      if (b.dataset.copy) {
        try { await navigator.clipboard.writeText(b.dataset.copy); toast("Link kopiert."); } catch { toast("Kopieren ging nicht: bitte den Link oben markieren."); }
        return;
      }
      if (b.dataset.close) {
        const closing = b.dataset.close === "1";
        const ok = confirm(closing
          ? `«${g.name}» schliessen?\n\nDanach kann niemand mehr mitmachen oder ankreuzen. Die Karten bleiben gespeichert, du kannst die Gruppe wieder öffnen.`
          : `«${g.name}» wieder öffnen?`);
        if (!ok) return;
        data = await api(`/api/admin/groups/${encodeURIComponent(g.id)}/close`, { body: { closed: closing } });
        renderGroups();
        toast(closing ? "Gruppe geschlossen." : "Gruppe wieder offen.");
      }
      if (b.dataset.delete) {
        if (!confirm(`«${g.name}» ganz löschen?\n\nDie Gruppe, ihr Link und alle Karten verschwinden aus der App. Das geht nicht rückgängig.`)) return;
        data = await api(`/api/admin/groups/${encodeURIComponent(g.id)}/delete`, { body: {} });
        openGroups.delete(g.id);
        renderGroups();
        toast("Gruppe gelöscht.");
      }
      if (b.dataset.remove) {
        if (!confirm(`${b.dataset.name} aus «${g.name}» entfernen?\n\nDie Karte verschwindet aus der Gruppe (sie bleibt als Sicherung in den Daten). Die Person kann danach mit dem Link neu mitmachen.`)) return;
        data = await api(`/api/admin/groups/${encodeURIComponent(g.id)}/players/${encodeURIComponent(b.dataset.remove)}/remove`, { body: {} });
        renderGroups();
        toast(`${b.dataset.name} entfernt.`);
      }
    } catch (err) { showTop(err); }
  });

  $("#newgroup").addEventListener("submit", async (e) => {
    e.preventDefault();
    const out = $("#newgroup-out");
    out.innerHTML = "";
    try {
      const r = await api("/api/admin/groups", { body: { name: $("#gname-in").value } });
      $("#gname-in").value = "";
      openGroups.clear();
      openGroups.add(r.group.id);
      await load();
      toast("Gruppe erstellt.");
    } catch (err) { out.innerHTML = `<div class="msg bad">${esc(err.message)}</div>`; }
  });

  $("#logout").onclick = async () => { await fetch("/logout", { method: "POST" }).catch(() => {}); location.href = "/"; };

  // ---------- item list ----------
  function report(r, saved) {
    const counts = ["easy", "medium", "hard"].map((l) => `<span class="${r.counts[l] < r.need[l] ? "low" : ""}">${LEVEL[l]}: ${r.counts[l]} (pro Karte ${r.need[l]})</span>`).join("");
    return `<div class="counts">${counts}</div>
      ${r.errors.length ? `<div class="msg bad">${saved === false ? "Nicht gespeichert: " : ""}bitte zuerst korrigieren<ul>${r.errors.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
      ${r.warnings.length ? `<div class="msg warn">Hinweise<ul>${r.warnings.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}
      ${saved ? `<div class="msg good">Gespeichert. Neue Karten nehmen ab jetzt diese Liste; bestehende Karten bleiben, wie sie sind.</div>` : ""}`;
  }
  async function loadItems() {
    const box = $("#items");
    try {
      const r = await api("/api/admin/items");
      box.innerHTML = `
        <p>${r.source === "example" ? `<b>Zurzeit gilt die Beispielliste</b> (Platzhalter aus dem Code). Sobald du hier speicherst, gilt deine Liste; sie liegt nur auf dem Server.` : `Deine Liste, zuletzt gespeichert am ${fmtTime(r.updatedAt)}. Sie liegt nur auf dem Server.`}</p>
        <p class="small mut">Ein Ding pro Zeile. Die Stufe steht als Überschrift darüber (<code># leicht</code>, <code># mittel</code>, <code># schwer</code>) oder vorne in der Zeile (<code>schwer: Elch</code>). Kurz halten: höchstens etwa 4 Wörter.</p>
        <textarea id="items-text" spellcheck="false" aria-label="Liste der Dinge">${esc(r.text)}</textarea>
        <div class="actions"><button class="ghost" type="button" id="items-check">Prüfen</button><button class="btn" type="button" id="items-save">Speichern</button></div>
        <div id="items-out">${report(r)}</div>`;
      $("#items-check").onclick = async () => {
        try {
          const c = await api("/api/admin/items/check", { body: { text: $("#items-text").value } });
          $("#items-out").innerHTML = report(c);
        } catch (err) { $("#items-out").innerHTML = `<div class="msg bad">${esc(err.message)}</div>`; }
      };
      $("#items-save").onclick = async () => {
        try {
          const c = await api("/api/admin/items", { method: "PUT", body: { text: $("#items-text").value }, allowError: true });
          if (c.saved) { $("#items-text").value = c.text; load(); }
          $("#items-out").innerHTML = c.counts ? report(c, c.saved) : `<div class="msg bad">${esc(c.message)}</div>`;
        } catch (err) { $("#items-out").innerHTML = `<div class="msg bad">${esc(err.message)}</div>`; }
      };
    } catch (err) { box.innerHTML = `<div class="msg bad">${esc(err.message)}</div>`; }
  }

  // ---------- technical problems (details only here and in the server log) ----------
  async function renderErrors() {
    const box = $("#errors");
    if (!data.errorCount) { box.innerHTML = `<p class="mut">Keine seit dem letzten Start des Servers.</p>`; return; }
    try {
      const r = await api("/api/admin/errors");
      box.innerHTML = `<p class="small mut">Seit dem letzten Start. Spieler sehen nur eine einfache Meldung mit dem Code. Im Server-Log: <code>docker compose logs roadtripbingo | grep -A20 CODE</code></p>` +
        r.errors.map((x) => `<details class="err"><summary><b>${esc(x.ref)}</b> · ${fmtTime(x.time)} · ${esc(x.where)}: ${esc(x.message)}</summary><pre>${esc(x.detail)}</pre></details>`).join("");
    } catch (err) { box.innerHTML = `<div class="msg bad">${esc(err.message)}</div>`; }
  }

  load();
  loadItems();
  setInterval(() => { if (!document.hidden && !document.querySelector(".group[open] :focus")) load(); }, 30000);
})();
