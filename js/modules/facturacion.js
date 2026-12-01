/* ============ 12. FACTURACIÓN Y CONTROL DE CAJA ============ */
function viewFacturacion(){
  const ingresos = state.movimientosCaja.filter(m => m.tipo === "Ingreso").reduce((s,m) => s + Number(m.monto||0), 0);
  const egresos = state.movimientosCaja.filter(m => m.tipo === "Egreso").reduce((s,m) => s + Number(m.monto||0), 0);
  $("workspace").innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Facturación, Cuentas y Control de Caja</h1>
        <p class="page-sub">Historial de facturas emitidas, ingresos, egresos operativos y arqueo de caja</p>
      </div>
      <div class="fila">
        <button class="btn" onclick="openCajaModal('Egreso')"><i data-lucide="minus-circle"></i> Registrar Gasto / Egreso</button>
        <button class="btn pri" onclick="navTo('pos')"><i data-lucide="plus"></i> Nueva Factura POS</button>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card"><div><div class="kpi-label">Total Ingresos Caja</div><div class="kpi-val" style="color:var(--ok)">${money(ingresos)}</div></div><div class="kpi-ico" style="background:#dcfce7;color:#16a34a"><i data-lucide="trending-up"></i></div></div>
      <div class="kpi-card"><div><div class="kpi-label">Total Egresos / Gastos</div><div class="kpi-val" style="color:var(--err)">${money(egresos)}</div></div><div class="kpi-ico" style="background:#fee2e2;color:#dc2626"><i data-lucide="trending-down"></i></div></div>
      <div class="kpi-card"><div><div class="kpi-label">Balance Neto en Caja</div><div class="kpi-val">${money(ingresos - egresos)}</div></div><div class="kpi-ico" style="background:#ccfbf1;color:#0d9488"><i data-lucide="wallet"></i></div></div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-head"><span class="card-title">Comprobantes y Facturas Emitidas (${state.ventas.length})</span></div>
        <div class="tbl-wrap"><table class="saas-tbl">
          <thead><tr><th>Nº Factura</th><th>Fecha</th><th>Cliente / Mascota</th><th>Pago</th><th>Total</th></tr></thead>
          <tbody>
            ${state.ventas.map(v => `<tr>
              <td><strong>${esc(v.numero_factura)}</strong></td>
              <td>${fechaHora(v.creado_en)}</td>
              <td>${esc(v.cliente_nombre)} ${v.mascota_nombre ? `<span style="color:#64748b">(${esc(v.mascota_nombre)})</span>` : ""}</td>
              <td><span class="badge b-gray">${esc(v.metodo_pago)}</span></td>
              <td><strong>${money(v.total)}</strong></td>
            </tr>`).join("") || `<tr><td colspan="5" style="text-align:center;color:#64748b;padding:22px">Sin facturas emitidas aún.</td></tr>`}
          </tbody>
        </table></div>
      </div>

      <div class="card">
        <div class="card-head"><span class="card-title">Movimientos de Caja (Ingresos y Egresos)</span></div>
        <div class="tbl-wrap"><table class="saas-tbl">
          <thead><tr><th>Fecha</th><th>Tipo</th><th>Concepto</th><th>Monto</th></tr></thead>
          <tbody>
            ${state.movimientosCaja.map(c => `<tr>
              <td>${fechaHora(c.creado_en)}</td>
              <td><span class="badge ${c.tipo==="Ingreso"?"b-ok":"b-err"}">${esc(c.tipo)}</span></td>
              <td>${esc(c.concepto)}</td>
              <td><strong>${c.tipo==="Egreso"?"-":""}${money(c.monto)}</strong></td>
            </tr>`).join("") || `<tr><td colspan="4" style="text-align:center;color:#64748b;padding:22px">Sin movimientos registrados.</td></tr>`}
          </tbody>
        </table></div>
      </div>
    </div>
  `;
}

function openCajaModal(tipo){
  openModal({
    title: `Registrar ${tipo} en Caja`,
    bodyHTML: `
      <form id="f-caja" class="form-grid">
        <div class="full"><label>Concepto / Descripción *</label><input name="concepto" required placeholder="Ej. Pago servicios básicos / Compra insumos limpieza"></div>
        <div><label>Monto (${state.config.moneda}) *</label><input type="number" step="0.01" name="monto" required></div>
        <div><label>Método</label><select name="metodo_pago"><option>Efectivo</option><option>Transferencia</option><option>Tarjeta</option></select></div>
      </form>
    `,
    footHTML: `<button type="button" class="btn" onclick="closeModal()">Cancelar</button><button type="submit" form="f-caja" class="btn pri">Guardar</button>`
  });
  $("f-caja").onsubmit = async e => {
    e.preventDefault();
    const payload = { tipo, ...Object.fromEntries(new FormData(e.target)) };
    payload.monto = Number(payload.monto || 0);
    await db.insert("movimientos_caja", payload);
    closeModal();
    await syncAllData();
    renderSaas();
    toast("Movimiento de caja registrado.");
  };
}
