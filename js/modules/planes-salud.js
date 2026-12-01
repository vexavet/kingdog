/* ============ 9. PLANES DE SALUD Y MEMBRESÍAS ============ */
function viewPlanesSalud(){
  $("workspace").innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Planes de Salud Preventiva y Membresías</h1>
        <p class="page-sub">Suscripciones de bienestar para mascotas con consultas, vacunas y descuentos incluidos</p>
      </div>
      <button class="btn pri" onclick="openPlanModal()"><i data-lucide="plus"></i> Afiliar Mascota a Plan</button>
    </div>

    <div class="card">
      <div class="card-head"><span class="card-title">Membresías Activas (${state.planesAfiliados.length})</span></div>
      <div class="tbl-wrap"><table class="saas-tbl">
        <thead><tr><th>Paciente</th><th>Propietario</th><th>Plan Contratado</th><th>Cuota Mensual</th><th>Vigencia</th><th>Beneficios</th><th>Estado</th></tr></thead>
        <tbody>
          ${state.planesAfiliados.map(pl => `<tr>
            <td><strong>${esc(pl.mascota_nombre)}</strong></td>
            <td>${esc(pl.duenio_nombre || "—")}</td>
            <td><span class="badge b-teal">${esc(pl.nombre_plan)}</span></td>
            <td><strong>${money(pl.precio_mensual)}/mes</strong></td>
            <td>${fecha(pl.fecha_inicio)} → ${fecha(pl.fecha_vencimiento)}</td>
            <td style="font-size:.8rem">${esc(pl.beneficios || "Consultas ilimitadas + Vacunación anual")}</td>
            <td><span class="badge ${pl.estado==="Activo"?"b-ok":"b-warn"}">${esc(pl.estado || "Activo")}</span></td>
          </tr>`).join("") || `<tr><td colspan="7" style="text-align:center;color:#64748b;padding:24px">No hay mascotas afiliadas a planes de salud todavía.</td></tr>`}
        </tbody>
      </table></div>
    </div>
  `;
}

function openPlanModal(){
  openModal({
    title: "Afiliar Mascota a Plan de Salud",
    bodyHTML: `
      <form id="f-plan" class="form-grid">
        <div><label>Paciente *</label><select name="mascota_id" id="pl-pet" required>${state.mascotas.map(m => `<option value="${m.id}" data-duenio="${esc(m.duenio_nombre||"")}">${esc(m.nombre)} (${esc(m.duenio_nombre||"")})</option>`).join("")}</select></div>
        <div><label>Plan de Salud *</label><select name="nombre_plan"><option>Plan Cachorro Integral</option><option>Plan Bienestar Adulto</option><option>Plan Senior Gold</option><option>Plan Felino Preventivo</option></select></div>
        <div><label>Tarifa Mensual (${state.config.moneda}) *</label><input type="number" step="0.01" name="precio_mensual" value="25.00" required></div>
        <div><label>Fecha Inicio</label><input type="date" name="fecha_inicio" value="${hoy()}"></div>
        <div><label>Fecha Vencimiento</label><input type="date" name="fecha_vencimiento" value="${new Date(Date.now()+365*86400000).toISOString().slice(0,10)}"></div>
        <div><label>Estado</label><select name="estado"><option>Activo</option><option>Pendiente Pago</option></select></div>
        <div class="full"><label>Coberturas y Beneficios Incluidos</label><textarea name="beneficios">Consultas médicas ilimitadas, esquema anual de vacunas, 4 desparasitaciones y 15% desc. en farmacia y cirugía.</textarea></div>
      </form>
    `,
    footHTML: `<button type="button" class="btn" onclick="closeModal()">Cancelar</button><button type="submit" form="f-plan" class="btn pri">Activar Plan</button>`
  });
  $("f-plan").onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const sel = $("pl-pet");
    const opt = sel.options[sel.selectedIndex];
    await db.insert("planes_afiliados", {
      mascota_id: fd.get("mascota_id"),
      mascota_nombre: opt ? opt.text.split(" (")[0] : "Paciente",
      duenio_nombre: opt?.dataset?.duenio || "",
      nombre_plan: fd.get("nombre_plan"),
      precio_mensual: Number(fd.get("precio_mensual") || 0),
      fecha_inicio: fd.get("fecha_inicio"),
      fecha_vencimiento: fd.get("fecha_vencimiento"),
      estado: fd.get("estado"),
      beneficios: fd.get("beneficios")
    });
    closeModal();
    await syncAllData();
    renderSaas();
    toast("Plan de salud activado.");
  };
}
