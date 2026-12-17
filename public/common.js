// Shared bits for all pages: the scene and logo, the server calls with friendly error messages, the toast.
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let owner = "";
  const tellOwner = () => (owner ? `Bitte sag es ${owner}` : "Bitte sag es der Person, die das Spiel eingerichtet hat");
  const info = fetch("/api/info").then((r) => r.json()).then((j) => { owner = j.ownerName || ""; }).catch(() => {});

  // An error with a message a player can read. Technical details only go to the console (and the server log).
  class Problem extends Error {
    constructor(message, code, status) { super(message); this.code = code; this.status = status; }
  }
  const BUSY = "Der Server ist gerade nicht erreichbar oder beschäftigt. Prüf kurz das Internet und versuch es gleich nochmal.";

  async function api(path, opts = {}) {
    let r;
    try {
      r = await fetch(path, {
        method: opts.method || (opts.body ? "POST" : "GET"),
        headers: opts.body ? { "Content-Type": "application/json" } : {},
        body: opts.body ? JSON.stringify(opts.body) : undefined,
        cache: "no-store",
      });
    } catch (e) {
      console.warn("network", e);
      throw new Problem(BUSY, "busy", 0);
    }
    let j = null;
    try { j = await r.json(); } catch { /* not JSON, e.g. from the proxy while the app restarts */ }
    if (r.ok && j) return j;
    if (j && opts.allowError) return { ...j, status: r.status };
    if (j && j.message) {
      throw new Problem(j.message, j.error, r.status);
    }
    if ([502, 503, 504].includes(r.status) || r.status === 0) throw new Problem(BUSY, "busy", r.status);
    await info;
    const ref = "C" + Math.random().toString(36).slice(2, 7).toUpperCase();
    console.error(`ref ${ref}: ${opts.method || (opts.body ? "POST" : "GET")} ${path} -> ${r.status}`);
    throw new Problem(`Da ist etwas schiefgelaufen. ${tellOwner()} (Code ${ref}).`, "internal", r.status);
  }

  let toastTimer = null;
  function toast(text, action, onAction, ms = 4000) {
    const t = $("#toast");
    if (!t) return;
    clearTimeout(toastTimer);
    t.innerHTML = `<span>${esc(text)}</span>${action ? `<button type="button">${esc(action)}</button>` : ""}`;
    t.classList.toggle("plain", !action);
    t.hidden = false;
    if (action) t.querySelector("button").onclick = () => { t.hidden = true; onAction(); };
    toastTimer = setTimeout(() => { t.hidden = true; }, ms);
  }

  function scene() {
    const s = $("#scene");
    if (s) s.innerHTML = RBArt.sceneR("R1", "app");
    const l = $("#logo");
    if (l) l.innerHTML = RBArt.logoI4();
  }

  const fmtDate = (iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
  };
  const fmtTime = (iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    return `${fmtDate(iso)} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  };

  window.RB = { $, esc, api, Problem, toast, scene, fmtDate, fmtTime, tellOwner, info };
})();
