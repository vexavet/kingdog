/* ============ 8. SOLICITUDES Y TAREAS ============ */
function viewSolicitudes(){
  const cols = ["Pendiente", "En progreso", "Completada"];
  $("workspace").innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Solicitudes, Tareas y Órdenes Internas</h1>
        <p class="page-sub">Seguimiento operativo entre recepción, veterinarios, laboratorio y peluquería</p>
      </div>
      <button class="btn pri" onclick="openSolicitudModal()"><i data-lucide="plus"></i> Nueva Tarea / Solicitud</button>
    </div>

    <div class="grid-3">
      ${cols.map(col => {
        const items = state.solicitudes.filter(s => (s.estado || "Pendiente") === col);
        return `<div class="card">
          <div class="card-head">
            <span class="card-title">${col}</span>
            <span class="badge ${col==="Completada"?"b-ok":col==="En progreso"?"b-info":"b-warn"}">${items.length}</span>
          </div>
          <div class="card-body" style="display:grid;gap:10px">
            ${items.map(s => `
              <div style="border:1px solid var(--saas-border);border-radius:10px;padding:12px;background:#f8fafc">
                <div style="display:flex;justify-content:space-between;gap:6px">
                  <strong>${esc(s.titulo)}</strong>
                  <span class="badge ${s.prioridad==="Alta"?"b-err":s.prioridad==="Media"?"b-warn":"b-gray"}">${esc(s.prioridad || "Media")}</span>
                </div>
                <p style="font-size:.82rem;color:#475569;margin:6px 0">${esc(s.descripcion || "")}</p>
                <div style="font-size:.75rem;color:#64748b;margin-bottom:8px">Asignado: <strong>${esc(s.asignado_a || "Equipo")}</strong> ${s.fecha_limite ? `· Límite: ${fecha(s.fecha_limite)}` : ""}</div>
                <div class="fila">
                  ${col !== "En progreso" ? `<button class="btn sm" onclick="moverSolicitud('${s.id}','En progreso')">En progreso</button>` : ""}
                  ${col !== "Completada" ? `<button class="btn sm pri" onclick="moverSolicitud('${s.id}','Completada')">Completar</button>` : ""}
                  <button class="btn sm pel" onclick="eliminarSolicitud('${s.id}')">✕</button>
                </div>
              </div>
            `).join("") || `<div style="color:#64748b;font-size:.84rem;text-align:center;padding:16px">Sin tareas en esta columna.</div>`}
          </div>
        </div>`;
      }).join("")}
    </div>
  `;
}

function openSolicitudModal(){
  openModal({
    title: "Nueva Solicitud / Tarea Interna",
    bodyHTML: `
      <form id="f-sol" class="form-grid">
        <div class="full"><label>Título de la Tarea *</label><input name="titulo" required placeholder="Ej. Llamar a dueño de Max por resultados de hemograma"></div>
        <div><label>Prioridad</label><select name="prioridad"><option>Alta</option><option selected>Media</option><option>Baja</option></select></div>
        <div><label>Asignado a</label><select name="asignado_a">${state.perfiles.map(p => `<option>${esc(p.nombre)}</option>`).join("")}</select></div>
        <div><label>Fecha Límite</label><input type="date" name="fecha_limite" value="${hoy()}"></div>
        <div><label>Estado</label><select name="estado"><option>Pendiente</option><option>En progreso</option></select></div>
        <div class="full"><label>Descripción / Detalles</label><textarea name="descripcion"></textarea></div>
      </form>
    `,
    footHTML: `<button type="button" class="btn" onclick="closeModal()">Cancelar</button><button type="submit" form="f-sol" class="btn pri">Crear Tarea</button>`
  });
  $("f-sol").onsubmit = async e => {
    e.preventDefault();
    await db.insert("solicitudes_tareas", Object.fromEntries(new FormData(e.target)));
    closeModal();
    await syncAllData();
    renderSaas();
    toast("Tarea creada.");
  };
}
async function moverSolicitud(id, estado){ await db.update("solicitudes_tareas", id, { estado }); await syncAllData(); renderSaas(); }
async function eliminarSolicitud(id){ await db.remove("solicitudes_tareas", id); await syncAllData(); renderSaas(); }
