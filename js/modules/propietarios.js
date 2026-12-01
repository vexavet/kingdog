/* ============ 3. PROPIETARIOS (CRM) ============ */
function viewPropietarios(){
  $("workspace").innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Propietarios y Clientes</h1>
        <p class="page-sub">Directorio de tutores, mascotas asociadas, contacto rápido por WhatsApp y estado de cuenta</p>
      </div>
      <button class="btn pri" onclick="openPropietarioModal()"><i data-lucide="user-plus"></i> Nuevo Propietario</button>
    </div>

    <div class="card">
      <div class="card-head">
        <input id="prop-q" type="search" placeholder="Buscar por nombre, teléfono, cédula/RUC o correo…" style="max-width:380px">
        <span class="badge b-teal">${state.propietarios.length} propietarios</span>
      </div>
      <div class="tbl-wrap">
        <table class="saas-tbl">
          <thead><tr><th>Propietario</th><th>Identificación</th><th>Contacto</th><th>Mascotas</th><th>Acciones</th></tr></thead>
          <tbody id="prop-tbody"></tbody>
        </table>
      </div>
    </div>
  `;

  const paintRows = (q = "") => {
    const list = state.propietarios.filter(p => (p.nombre + " " + (p.telefono||"") + " " + (p.identificacion||"") + " " + (p.email||"")).toLowerCase().includes(q));
    $("prop-tbody").innerHTML = list.map(p => {
      const pets = state.mascotas.filter(m => (m.duenio_nombre||"").trim().toLowerCase() === (p.nombre||"").trim().toLowerCase());
      return `<tr>
        <td><strong>${esc(p.nombre)}</strong><div style="font-size:.76rem;color:#64748b">${esc(p.direccion || "Sin dirección")}</div></td>
        <td>${esc(p.identificacion || "—")}</td>
        <td>
          <div>${esc(p.telefono || "—")}</div>
          <div style="font-size:.76rem;color:#64748b">${esc(p.email || "")}</div>
        </td>
        <td>
          <div class="fila">
            ${pets.map(m => `<button class="btn sm" onclick="navTo('historia','${m.id}')">${esc(m.nombre)}</button>`).join("") || `<span style="color:#64748b;font-size:.8rem">Sin mascotas</span>`}
          </div>
        </td>
        <td>
          <div class="fila">
            ${p.telefono ? `<a class="btn sm" target="_blank" href="https://wa.me/${p.telefono.replace(/\D/g,"")}">WhatsApp</a>` : ""}
            <button class="btn sm" onclick="openPropietarioModal('${esc(p.id)}')">Editar</button>
            <button class="btn sm pri" onclick="openMascotaModal(null,'','${esc(p.nombre)}')">+ Mascota</button>
          </div>
        </td>
      </tr>`;
    }).join("") || `<tr><td colspan="5" style="text-align:center;padding:24px;color:#64748b">No se encontraron propietarios.</td></tr>`;
  };
  paintRows();
  $("prop-q").oninput = e => paintRows(e.target.value.trim().toLowerCase());
}

function openPropietarioModal(id = null){
  const p = id ? state.propietarios.find(x => String(x.id) === String(id)) : null;
  openModal({
    title: p ? "Editar Propietario" : "Registrar Nuevo Propietario",
    bodyHTML: `
      <form id="f-prop" class="form-grid">
        <div class="full"><label>Nombre Completo *</label><input name="nombre" value="${esc(p?.nombre||"")}" required></div>
        <div><label>Cédula / RUC / DNI</label><input name="identificacion" value="${esc(p?.identificacion||"")}"></div>
        <div><label>Teléfono / WhatsApp</label><input name="telefono" value="${esc(p?.telefono||"")}" placeholder="+593999999999"></div>
        <div><label>Correo Electrónico</label><input type="email" name="email" value="${esc(p?.email||"")}"></div>
        <div><label>Dirección Domiciliaria</label><input name="direccion" value="${esc(p?.direccion||"")}"></div>
        <div class="full"><label>Observaciones</label><textarea name="observaciones">${esc(p?.observaciones||"")}</textarea></div>
      </form>
    `,
    footHTML: `<button type="button" class="btn" onclick="closeModal()">Cancelar</button><button type="submit" form="f-prop" class="btn pri">Guardar Propietario</button>`
  });
  $("f-prop").onsubmit = async e => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(e.target));
    if (p && !p._legacy) await db.update("propietarios", p.id, payload);
    else await db.insert("propietarios", payload);
    log(p ? "Editó propietario" : "Creó propietario", "propietarios", payload.nombre);
    closeModal();
    await syncAllData();
    renderSaas();
    toast("Propietario guardado.");
  };
}
