/* =====================================================================
   LÓGICA: construye router 3D, rack y cables a partir de projects.js
   ===================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const NS = "http://www.w3.org/2000/svg";
const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const ORD = [...PROJECTS].sort((a, b) => b.rackU - a.rackU);   // puertos ordenados de abajo a arriba del rack => cables sin cruces
const href = p => p.url || `Pagines/${p.id}/index.html`;   // página propia de cada proyecto
const cables = {};          // id -> elementos SVG del cable

/* ---------- Router 3D ---------- */
function buildRouter() {
  const n = PROJECTS.length, r = $("#router");
  r.style.setProperty("--w", (170 + n * 64) + "px");
  const ports = ORD.map((p, i) =>
    `<div class="port" data-id="${p.id}" style="--c:${p.color}"><span class="sock"></span><i class="led g"></i><i class="led a"></i><b>${i + 1}</b></div>`).join("");
  $("#rfront").innerHTML =
    `<div class="brand"><strong>ASIR-GW</strong><small>AX6000 Gigabit Router</small>
       <div class="status"><i class="led g"></i><i class="led b"></i><i class="led a"></i><em class="sl">PWR WAN WiFi</em></div></div>
     <div class="ports">${ports}</div>`;
  $(".face.top").innerHTML = "<div class='vents'></div><span class='toplogo'>ASIR</span>";
  const ant = (x, t) => `<div class="ant" style="left:${x};--t:${t}"><i class="af"></i><i class="ab"></i><i class="al"></i><i class="ar"></i><i class="ac"></i></div>`;
  r.insertAdjacentHTML("beforeend", ant("38px", -9) + ant("calc(50% - 8px)", 0) + ant("calc(100% - 54px)", 9));
  document.querySelectorAll(".led").forEach(l => l.style.animationDelay = (Math.random() * 2).toFixed(2) + "s");
}

/* ---------- Rack 19" ---------- */
const DEV = {
  switch: () => `<div class="p24">${"<i></i>".repeat(24)}</div>`,
  patch: () => `<div class="p24">${"<i></i>".repeat(24)}</div>`,
  server: () => `<div class="bays">${"<i></i>".repeat(6)}</div>`,
  nas: () => `<div class="bays">${"<i></i>".repeat(8)}</div>`,
  firewall: () => `<div class="p24 fw">${"<i></i>".repeat(8)}</div>`,
  ups: () => `<div class="bays"><i></i><i></i></div>`
};
function buildRack() {
  const slots = [];
  PROJECTS.forEach(p => slots.push({ u: p.rackU, size: p.size || 1, type: p.type, label: p.name, p }));
  RACK_DECOR.forEach(d => slots.push(d));
  let html = "";
  for (let u = 1; u <= RACK_UNITS; u++) {
    const s = slots.find(x => x.u === u);
    const covered = slots.some(x => x.u < u && u < x.u + (x.size || 1));
    html += `<div class="num" style="grid-row:${u}">U${u}</div>`;
    if (covered) continue;
    if (!s) { html += `<div class="dev empty" style="grid-row:${u}"></div>`; continue; }
    const p = s.p;
    html += `<div class="dev ${s.type}" ${p ? `data-id="${p.id}" style="--c:${p.color};grid-row:${u}/span ${s.size}" tabindex="0"` : `style="grid-row:${u}/span ${s.size}"`}>
      ${p ? `<span class="jack" data-id="${p.id}"></span>` : ""}
      <span class="dl">${esc(s.label)}</span>${(DEV[s.type] || DEV.server)()}<i class="led g"></i><i class="led a"></i></div>`;
  }
  $("#rack").innerHTML = `<div class="slots" style="grid-template-rows:repeat(${RACK_UNITS},38px)">${html}</div>`;
}

/* ---------- Cables SVG ---------- */
function mk(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  parent && parent.appendChild(e); return e;
}
function buildCables() {
  const svg = $("#cables"); svg.innerHTML = "";
  ORD.forEach((p, i) => {
    const g = mk("g", { class: "cable", "data-id": p.id, tabindex: 0, role: "button", "aria-label": p.label }, svg);
    g.style.setProperty("--c", p.color);
    const c = { g };
    c.shadow = mk("path", { class: "sh" }, g);
    c.body = mk("path", { class: "body", id: "path-" + p.id }, g);
    c.hl = mk("path", { class: "hl" }, g);
    c.flow = mk("path", { class: "flow" }, g);
    c.hit = mk("path", { class: "hit" }, g);
    c.p1 = mk("rect", { class: "plug", width: 14, height: 16, rx: 2 }, g);
    c.b1 = mk("rect", { class: "boot", width: 12, height: 10, rx: 3 }, g);
    c.p2 = mk("rect", { class: "plug", width: 16, height: 12, rx: 2 }, g);
    c.b2 = mk("rect", { class: "boot", width: 12, height: 10, rx: 3 }, g);
    c.tag = mk("rect", { class: "tag", height: 20, rx: 4 }, g);
    c.txt = mk("text", { class: "tagt" }, g); c.txt.textContent = `P${i + 1}`;
    c.w = 30; mk("title", {}, g).textContent = p.label;
    cables[p.id] = c;
    g.addEventListener("click", () => select(p.id));
    g.addEventListener("keydown", e => (e.key === "Enter" || e.key === " ") && select(p.id));
    g.addEventListener("mouseenter", () => hot(p.id, true));
    g.addEventListener("mouseleave", () => hot(p.id, false));
  });
}
function hot(id, on) {  // ilumina cable, puerto y equipo a la vez
  cables[id].g.classList.toggle("hot", on);
  $(`.dev[data-id="${id}"]`)?.classList.toggle("hot", on);
  $(`.port[data-id="${id}"]`)?.classList.toggle("hot", on);
}
const roundPath = (raw, r) => {   // polilínea ortogonal con esquinas redondeadas
  const pts = raw.filter((q, k) => k === 0 || q[0] !== raw[k - 1][0] || q[1] !== raw[k - 1][1]);
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let k = 1; k < pts.length - 1; k++) {
    const [px, py] = pts[k - 1], [x, y] = pts[k], [nx, ny] = pts[k + 1];
    const l1 = Math.hypot(x - px, y - py) || 1, l2 = Math.hypot(nx - x, ny - y) || 1, rr = Math.min(r, l1 / 2, l2 / 2);
    d += ` L${x - (x - px) / l1 * rr},${y - (y - py) / l1 * rr} Q${x},${y} ${x + (nx - x) / l2 * rr},${y + (ny - y) / l2 * rr}`;
  }
  const e = pts[pts.length - 1]; return d + ` L${e[0]},${e[1]}`;
};
function layout() {     // cables ordenados: bajan a su carril, cruzan al pasillo y suben/bajan hasta su equipo
  const st = $("#stage").getBoundingClientRect(), svg = $("#cables");
  if (!st.width) return;
  svg.setAttribute("viewBox", `0 0 ${st.width} ${st.height}`);
  const n = ORD.length, mob = matchMedia("(max-width:860px)").matches;
  const pos = ORD.map(p => {
    const a = $(`.port[data-id="${p.id}"] .sock`).getBoundingClientRect(), b = $(`.jack[data-id="${p.id}"]`).getBoundingClientRect();
    return { sx: a.left + a.width / 2 - st.left, sy: a.top + a.height / 2 - st.top, ex: b.left - st.left, ey: b.top + b.height / 2 - st.top };
  });
  const laneTop = Math.max(...pos.map(q => q.sy)) + 50, minEy = Math.min(...pos.map(q => q.ey));
  const g = Math.max(6, Math.min(11, (minEy - 12 - laneTop) / n)), gx = mob ? 7 : 10;
  ORD.forEach((p, i) => {
    const c = cables[p.id], { sx, sy, ex, ey } = pos[i];
    const ly = laneTop + (mob ? i : n - 1 - i) * g, vx = ex - 34 - (n - 1 - i) * gx;
    const d = roundPath([[sx, sy], [sx, ly], [vx, ly], [vx, ey], [ex, ey]], 9);
    ["shadow", "body", "hl", "flow", "hit"].forEach(k => c[k].setAttribute("d", d));
    c.shadow.setAttribute("transform", "translate(3,5)");
    c.p1.setAttribute("x", sx - 7); c.p1.setAttribute("y", sy - 10);
    c.b1.setAttribute("x", sx - 6); c.b1.setAttribute("y", sy + 4);
    c.p2.setAttribute("x", ex - 16); c.p2.setAttribute("y", ey - 6);
    c.b2.setAttribute("x", ex - 30); c.b2.setAttribute("y", ey - 5);
    c.tag.setAttribute("x", sx - c.w / 2); c.tag.setAttribute("y", sy + 20); c.tag.setAttribute("width", c.w);
    c.txt.setAttribute("x", sx); c.txt.setAttribute("y", sy + 34);
  });
}

/* ---------- Selección y animación ---------- */
function select(id) {
  Object.entries(cables).forEach(([k, c]) => c.g.classList.toggle("active", k === id));
  document.querySelectorAll(".dev[data-id]").forEach(d => {
    const on = d.dataset.id === id; d.classList.remove("active"); void d.offsetWidth; d.classList.toggle("active", on);
  });
  document.querySelectorAll(".port").forEach(p => p.classList.toggle("active", p.dataset.id === id));
  cables[id].g.parentNode.appendChild(cables[id].g);   // cable seleccionado al frente
  packet(id);
  const p = PROJECTS.find(q => q.id === id), u = href(p);
  const t = document.createElement("div"); t.className = "toast"; t.textContent = "⟶ " + u; document.body.appendChild(t); setTimeout(() => t.remove(), 1500);
  setTimeout(() => { /^https?:/.test(u) ? window.open(u, "_blank", "noopener") : (location.href = u); }, 950);
}
function packet(id) {   // paquete de datos que viaja del router al rack
  const c = cables[id], dot = mk("circle", { r: 6, class: "packet" }, c.g);
  const m = mk("animateMotion", { dur: "1s", begin: "indefinite", fill: "freeze" }, dot);
  mk("mpath", { href: "#path-" + id }, m);
  m.beginElement(); setTimeout(() => dot.remove(), 1200);
}

/* ---------- Índice de proyectos ---------- */
const list = a => `<ul>${(a || []).map(x => `<li>${esc(x)}</li>`).join("") || "<li class='mute'>—</li>"}</ul>`;
const chips = a => (a || []).map(x => `<span class="chip">${esc(x)}</span>`).join("");
function renderProjects() {
  $("#projects").innerHTML = `<h2>Proyectos</h2><p class="lead">Cada proyecto tiene su propia página con objetivos, procedimiento, resultados y documentación.</p><div class="pgrid">` +
    PROJECTS.map(p => `<a class="pcard" href="${esc(href(p))}" style="--c:${p.color}"><span class="pn">P${ORD.indexOf(p) + 1}</span><h3>${esc(p.label)}</h3><strong>${esc(p.name)}</strong><p>${esc(p.desc)}</p><div>${chips((p.tech || []).slice(0, 3))}</div><em>Abrir página →</em></a>`).join("") + `</div>`;
}

/* ---------- Secciones personales ---------- */
function renderSite() {
  document.title = `${SITE.name} · Portfolio ASIR`;
  $("#logo").innerHTML = `${esc(SITE.name)}<span>.lab</span>`;
  $("#name").textContent = SITE.name; $("#tagline").textContent = SITE.tagline;
  renderProjects();
  $("#stats").innerHTML = [[PROJECTS.length, "proyectos"], [new Set(PROJECTS.flatMap(p => [...(p.tech || []), ...(p.tools || [])])).size, "tecnologías"], [PROJECTS.reduce((a, p) => a + (p.procedure || []).length, 0), "fases documentadas"]].map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join("");
  $("#about").innerHTML = `<h2>Sobre mí</h2><p class="lead">${esc(SITE.about)}</p><h3>Formación académica</h3>${list(SITE.education)}
    <p class="links"><a class="btn" href="${esc(SITE.cv)}" download>Descargar currículum</a></p>`;
  $("#skills").innerHTML = `<h2>Conocimientos técnicos</h2><div class="cols">` +
    Object.entries(SITE.skills).map(([k, v]) => `<div class="card"><h3>${esc(k)}</h3>${chips(v)}</div>`).join("") + `</div>`;
  const c = SITE.contact;
  $("#contact").innerHTML = `<h2>Contacto</h2><p class="links"><a class="btn" href="mailto:${esc(c.email)}">${esc(c.email)}</a>
    <a class="btn" href="${esc(c.linkedin)}" target="_blank" rel="noopener">LinkedIn</a><a class="btn" href="${esc(c.github)}" target="_blank" rel="noopener">GitHub</a></p>`;
  $("#footer").textContent = `© ${new Date().getFullYear()} ${SITE.name} · Portfolio de administración de sistemas y redes`;
}

/* ---------- Arranque, escala y giro 3D ---------- */
let raf = 0; const redraw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(layout); };
function fit() {
  const w = 170 + PROJECTS.length * 64, avail = $(".router-wrap").clientWidth - 24;
  $("#router").style.setProperty("--s", Math.min(1, avail / w).toFixed(3));
  redraw();
}
function init() {
  renderSite(); buildRouter(); buildRack(); buildCables(); show(); addEventListener("hashchange", show); fit();
  const bind = (sel, key) => document.querySelectorAll(sel).forEach(el => {
    el.addEventListener("click", () => select(el.dataset.id));
    el.addEventListener("keydown", e => e.key === "Enter" && select(el.dataset.id));
    el.addEventListener("mouseenter", () => hot(el.dataset.id, true));
    el.addEventListener("mouseleave", () => hot(el.dataset.id, false));
  });
  bind(".dev[data-id]"); bind(".port");
  /* giro suave: el ratón fija un objetivo y un bucle rAF lo persigue con inercia */
  const T = { rx: -12, ry: 14, tx: -12, ty: 14 }; let spinning = 0;
  const frame = () => {
    T.rx += (T.tx - T.rx) * .08; T.ry += (T.ty - T.ry) * .08;
    const rt = $("#router").style; rt.setProperty("--rx", T.rx.toFixed(2) + "deg"); rt.setProperty("--ry", T.ry.toFixed(2) + "deg");
    layout();
    spinning = Math.abs(T.tx - T.rx) > .03 || Math.abs(T.ty - T.ry) > .03 ? requestAnimationFrame(frame) : 0;
  };
  const spin = () => spinning || (spinning = requestAnimationFrame(frame));
  $("#lab").addEventListener("pointermove", e => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = $("#stage").getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .35, y = (e.clientY - r.top) / r.height - .3;
    T.ty = 14 + Math.max(-.5, Math.min(.7, x)) * 40; T.tx = -12 - Math.max(-.4, Math.min(.8, y)) * 20; spin();
  });
  $("#lab").addEventListener("pointerleave", () => { T.tx = -12; T.ty = 14; spin(); });
  new ResizeObserver(fit).observe($("#stage"));
}
/* ---------- Subpáginas ---------- */
const VIEWS = ["lab", "proyecto", "sobre-mi", "conocimientos", "contacto"];
let cur = "lab";
function show() {
  const v = location.hash.slice(1); cur = VIEWS.includes(v) ? v : "lab";
  VIEWS.forEach(x => $("#" + x).classList.toggle("on", x === cur));
  document.querySelectorAll(".site-top nav a").forEach(a => a.classList.toggle("on", a.dataset.v === cur));
  scrollTo({ top: 0, behavior: "instant" });
  if (cur === "lab") fit();
}
document.addEventListener("DOMContentLoaded", init);
