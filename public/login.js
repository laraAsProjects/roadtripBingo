// Admin login (one password, like sportLog).
RB.scene();
const form = document.getElementById("login");
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const out = document.getElementById("out");
  out.innerHTML = "";
  try {
    const r = await fetch("/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: document.getElementById("pw").value }),
    });
    if (r.ok) return location.reload();
    const j = await r.json().catch(() => ({}));
    out.innerHTML = `<div class="msg bad">${RB.esc(j.message || "Das hat nicht geklappt. Versuch es gleich nochmal.")}</div>`;
  } catch {
    out.innerHTML = `<div class="msg bad">Der Server ist gerade nicht erreichbar. Versuch es gleich nochmal.</div>`;
  }
  form.classList.remove("shake"); void form.offsetWidth; form.classList.add("shake");
  document.getElementById("pw").select();
});
