/* ============ 14. MARKETING Y FIDELIZACIÓN ============ */
function viewMarketing(){
  $("workspace").innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Marketing, Segmentación y Campañas</h1>
        <p class="page-sub">Fidelización de propietarios, reactivación de pacientes inactivos y campañas preventivas</p>
      </div>
      <button class="btn pri" onclick="openCampanaModal()"><i data-lucide="plus"></i> Nueva Campaña</button>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card"><div><div class="kpi-label">Base de Clientes Contactables</div><div class="kpi-val">${state.propietarios.filter(p=>p.telefono || p.email).length}</div></div><div class="kpi-ico" style="background:#ccfbf1;color:#0d9488"><i data-lucide="users"></i></div></div>
      <div class="kpi-card"><div><div class="kpi-label">Propietarios Caninos</div><div class="kpi-val">${state.mascotas.filter(m=>(m.especie||"").toLowerCase().includes("can") || (m.especie||"").toLowerCase().includes("perr")).length}</div></div><div class="kpi-ico" style="background:#dbeafe;color:#2563eb"><i data-lucide="dog"></i></div></div>
      <div class="kpi-card"><div><div class="kpi-label">Propietarios Felinos</div><div class="kpi-val">${state.mascotas.filter(m=>(m.especie||"").toLowerCase().includes("fel") || (m.especie||"").toLowerCase().includes("gat")).length}</div></div><div class="kpi-ico" style="background:#fef3c7;color:#d97706"><i data-lucide="cat"></i></div></div>
    </div>

    <div class="card">
      <div class="card-head"><span class="card-title">Campañas Creadas (${state.campanas.length})</span></div>
      <div class="tbl-wrap"><table class="saas-tbl">
        <thead><tr><th>Campaña</th><th>Segmento</th><th>Canal</th><th>Mensaje</th><th>Estado</th></tr></thead>
        <tbody>
          ${state.campanas.map(c => `<tr>
            <td><strong>${esc(c.nombre)}</strong></td>
            <td><span class="badge b-info">${esc(c.segmento)}</span></td>
            <td>${esc(c.canal)}</td>
            <td style="max-width:340px;font-size:.82rem">${esc(c.mensaje)}</td>
            <td><span class="badge b-ok">${esc(c.estado || "Activa")}</span></td>
          </tr>`).join("") || `<tr><td colspan="5" style="text-align:center;color:#64748b;padding:24px">Crea tu primera campaña de vacunación o desparasitación masiva.</td></tr>`}
        </tbody>
      </table></div>
    </div>
  `;
}

function openCampanaModal(){
  openModal({
    title: "Crear Campaña de Marketing Veterinario",
    bodyHTML: `
      <form id="f-camp" class="form-grid">
        <div class="full"><label>Nombre de la Campaña *</label><input name="nombre" required placeholder="Ej. Jornada Desparasitación Trimestral"></div>
        <div><label>Segmento Objetivo</label><select name="segmento"><option>Todos los propietarios</option><option>Propietarios Caninos</option><option>Propietarios Felinos</option><option>Vacunas Pendientes</option></select></div>
        <div><label>Canal</label><select name="canal"><option>WhatsApp</option><option>Correo Electrónico</option><option>SMS</option></select></div>
        <div class="full"><label>Plantilla del Mensaje *</label><textarea name="mensaje" required>¡Hola! En ${state.config.nombre_clinica} tenemos jornada especial de medicina preventiva con 15% de descuento esta semana. ¡Agenda tu turno!</textarea></div>
      </form>
    `,
    footHTML: `<button type="button" class="btn" onclick="closeModal()">Cancelar</button><button type="submit" form="f-camp" class="btn pri">Guardar Campaña</button>`
  });
  $("f-camp").onsubmit = async e => {
    e.preventDefault();
    await db.insert("campanas_marketing", { ...Object.fromEntries(new FormData(e.target)), estado: "Activa" });
    closeModal();
    await syncAllData();
    renderSaas();
    toast("Campaña creada.");
  };
}
