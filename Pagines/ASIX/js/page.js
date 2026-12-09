/* Página individual de proyecto: lee el id de la carpeta (Pagines/<id>/) o de ?id= */
(() => {
  const $ = s => document.querySelector(s);
  const esc = t => String(t ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const list = a => `<ul>${(a || []).map(x => `<li>${esc(x)}</li>`).join("") || "<li class='mute'>—</li>"}</ul>`;
  const chips = a => (a || []).map(x => `<span class="chip">${esc(x)}</span>`).join("");
  const asset = u => /^(https?:|\/|data:)/.test(u) ? u : "../../" + u;
  const href = q => q.url || `../${q.id}/index.html`;
  const id = new URLSearchParams(location.search).get("id") || location.pathname.replace(/index\.html$/, "").split("/").filter(Boolean).pop();
  const i = PROJECTS.findIndex(p => p.id === id), p = PROJECTS[i];
  $("#logo").innerHTML = `${esc(SITE.name)}<span>.lab</span>`;
  $("#footer").textContent = `© ${new Date().getFullYear()} ${SITE.name} · Portfolio de administración de sistemas y redes`;
  if (!p) { $("#page").innerHTML = `<h2>Proyecto no encontrado</h2><p class="links"><a class="btn" href="../../index.html#proyecto">← Ver todos los proyectos</a></p>`; return; }
  document.title = `${p.name} · ${SITE.name}`;
  const imgs = (p.images || []).map(x => `<figure><img src="${esc(asset(x.src))}" alt="${esc(x.caption)}" loading="lazy"><figcaption>${esc(x.caption)}</figcaption></figure>`).join("")
    || `<p class="mute">Aún no hay capturas. Añade imágenes en <code>assets/img</code> y enlázalas en <code>js/projects.js</code>.</p>`;
  const prev = PROJECTS[i - 1], next = PROJECTS[i + 1];
  const nav = (q, dir) => q ? `<a class="pcard" style="--c:${q.color}" href="${esc(href(q))}"><span class="pn">${dir}</span><strong>${esc(q.label)}</strong></a>` : "<span></span>";
  $("#page").style.setProperty("--c", p.color);
  $("#page").innerHTML = `<p class="crumb"><a href="../../index.html#lab">Laboratorio</a> / <a href="../../index.html#proyecto">Proyectos</a> / <span>${esc(p.label)}</span></p>
   <div class="phead"><span class="pbadge">PROYECTO ${String(i + 1).padStart(2, "0")} / ${String(PROJECTS.length).padStart(2, "0")}</span><h2>${esc(p.name)}</h2><p class="lead">${esc(p.desc)}</p></div>
   <div class="cols">
     <div class="card"><h3>Objetivos</h3>${list(p.objectives)}</div>
     <div class="card"><h3>Procedimiento</h3><ol>${(p.procedure || []).map(x => `<li>${esc(x)}</li>`).join("")}</ol></div>
     <div class="card"><h3>Resultados</h3>${list(p.results)}</div>
   </div>
   <div class="cols stack"><div><h3>Tecnologías</h3>${chips(p.tech)}</div><div><h3>Sistemas operativos</h3>${chips(p.os)}</div><div><h3>Herramientas</h3>${chips(p.tools)}</div></div>
   <h3>Capturas y multimedia</h3><div class="gallery">${imgs}</div>
   ${p.video ? `<video controls src="${esc(asset(p.video))}"></video>` : ""}
   <p class="links">${p.pdf ? `<a class="btn" href="${esc(asset(p.pdf))}" target="_blank" rel="noopener">Documentación PDF</a>` : ""}${p.github ? `<a class="btn" href="${esc(p.github)}" target="_blank" rel="noopener">Ver en GitHub</a>` : ""}<a class="btn ghost" href="../../index.html#lab">← Volver al laboratorio</a></p>
   <div class="pnav">${nav(prev, "← Anterior")}${nav(next, "Siguiente →")}</div>`;
})();
