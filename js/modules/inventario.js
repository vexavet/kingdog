/* ============ 11. INVENTARIO Y PROVEEDORES ============ */
function viewInventario(){
  const valorInv = state.productos.reduce((s, p) => s + Number(p.precio_compra || 0) * Number(p.existencias || 0), 0);
  const bajos = state.productos.filter(p => Number(p.existencias) <= Number(p.stock_minimo || 5));

  $("workspace").innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Inventario, Farmacia y Proveedores</h1>
        <p class="page-sub">Control de existencias, lotes, fechas de caducidad, entradas/salidas y compras</p>
      </div>
      <div class="fila">
        <button class="btn" onclick="openProveedorModal()"><i data-lucide="truck"></i> Proveedores (${state.proveedores.length})</button>
        <button class="btn" onclick="openMovimientoInvModal()"><i data-lucide="arrow-left-right"></i> Entrada / Ajuste Stock</button>
        <button class="btn pri" onclick="openProductoModal()"><i data-lucide="plus"></i> Nuevo Producto</button>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card"><div><div class="kpi-label">Total Productos</div><div class="kpi-val">${state.productos.length}</div></div><div class="kpi-ico" style="background:#ccfbf1;color:#0d9488"><i data-lucide="package"></i></div></div>
      <div class="kpi-card"><div><div class="kpi-label">Valorización Costo</div><div class="kpi-val">${money(valorInv)}</div></div><div class="kpi-ico" style="background:#dbeafe;color:#2563eb"><i data-lucide="dollar-sign"></i></div></div>
      <div class="kpi-card"><div><div class="kpi-label">Alerta Stock Bajo</div><div class="kpi-val">${bajos.length}</div></div><div class="kpi-ico" style="background:#fef3c7;color:#d97706"><i data-lucide="alert-circle"></i></div></div>
    </div>

    <div class="card" style="margin-bottom:18px">
      <div class="card-head">
        <input id="inv-q" type="search" placeholder="Buscar producto por nombre, código o categoría…" style="max-width:340px">
        <span class="badge b-gray">Catálogo de Farmacia y Petshop</span>
      </div>
      <div class="tbl-wrap"><table class="saas-tbl">
        <thead><tr><th>Código / Producto</th><th>Categoría</th><th>Costo</th><th>P. Venta</th><th>Existencias</th><th>Vencimiento</th><th>Acciones</th></tr></thead>
        <tbody id="inv-tbody"></tbody>
      </table></div>
    </div>

    <div class="card">
      <div class="card-head"><span class="card-title">Kardex / Últimos Movimientos de Inventario</span></div>
      <div class="tbl-wrap"><table class="saas-tbl">
        <thead><tr><th>Fecha</th><th>Producto</th><th>Tipo Movimiento</th><th>Cantidad</th><th>Motivo</th></tr></thead>
        <tbody>
          ${state.movimientos.slice(0,15).map(m => `<tr>
            <td>${fechaHora(m.creado_en)}</td>
            <td><strong>${esc(m.producto_nombre)}</strong></td>
            <td><span class="badge ${m.tipo?.includes("Entrada")?"b-ok":"b-warn"}">${esc(m.tipo)}</span></td>
            <td><strong>${m.cantidad}</strong></td>
            <td>${esc(m.motivo || "—")}</td>
          </tr>`).join("") || `<tr><td colspan="5" style="text-align:center;color:#64748b;padding:18px">Sin movimientos de inventario aún.</td></tr>`}
        </tbody>
      </table></div>
    </div>
  `;

  const paintInv = (q = "") => {
    const list = state.productos.filter(p => (p.nombre + " " + (p.codigo||"") + " " + (p.categoria||"")).toLowerCase().includes(q));
    $("inv-tbody").innerHTML = list.map(p => {
      const low = Number(p.existencias) <= Number(p.stock_minimo || 5);
      return `<tr>
        <td><strong>${esc(p.nombre)}</strong><div style="font-size:.75rem;color:#64748b">${esc(p.codigo || "S/C")} · ${esc(p.proveedor || "")}</div></td>
        <td><span class="badge b-gray">${esc(p.categoria || "General")}</span></td>
        <td>${money(p.precio_compra)}</td>
        <td><strong>${money(p.precio_venta)}</strong></td>
        <td><span class="badge ${low?"b-err":"b-ok"}">${p.existencias} unid.</span></td>
        <td>${fecha(p.fecha_vencimiento)}</td>
        <td><button class="btn sm" onclick="openProductoModal('${p.id}')">Editar</button></td>
      </tr>`;
    }).join("") || `<tr><td colspan="7" style="text-align:center;color:#64748b;padding:24px">No hay productos registrados.</td></tr>`;
  };
  paintInv();
  $("inv-q").oninput = e => paintInv(e.target.value.trim().toLowerCase());
}

function openProductoModal(id = null){
  const p = id ? state.productos.find(x => String(x.id) === String(id)) : null;
  openModal({
    title: p ? "Editar Producto" : "Nuevo Producto en Inventario",
    bodyHTML: `
      <form id="f-prod" class="form-grid">
        <div><label>Código / SKU</label><input name="codigo" value="${esc(p?.codigo||"")}" placeholder="MED-001"></div>
        <div><label>Categoría</label><select name="categoria">${["Medicamento","Vacuna / Biológico","Alimento","Accesorio / Petshop","Insumo Quirúrgico"].map(c=>`<option ${p?.categoria===c?"selected":""}>${c}</option>`).join("")}</select></div>
        <div class="full"><label>Nombre del Producto *</label><input name="nombre" value="${esc(p?.nombre||"")}" required></div>
        <div><label>Precio Compra (${state.config.moneda})</label><input type="number" step="0.01" name="precio_compra" value="${p?.precio_compra ?? 0}"></div>
        <div><label>Precio Venta (${state.config.moneda}) *</label><input type="number" step="0.01" name="precio_venta" value="${p?.precio_venta ?? 0}" required></div>
        <div><label>Existencias Actuales *</label><input type="number" name="existencias" value="${p?.existencias ?? 10}" required></div>
        <div><label>Stock Mínimo Alerta</label><input type="number" name="stock_minimo" value="${p?.stock_minimo ?? 5}"></div>
        <div><label>Fecha Caducidad</label><input type="date" name="fecha_vencimiento" value="${p?.fecha_vencimiento || ""}"></div>
        <div><label>Proveedor</label><input name="proveedor" list="dl-prov" value="${esc(p?.proveedor||"")}"><datalist id="dl-prov">${state.proveedores.map(pr=>`<option value="${esc(pr.nombre)}">`).join("")}</datalist></div>
      </form>
    `,
    footHTML: `<button type="button" class="btn" onclick="closeModal()">Cancelar</button><button type="submit" form="f-prod" class="btn pri">Guardar Producto</button>`
  });
  $("f-prod").onsubmit = async e => {
    e.preventDefault();
    const payload = Object.fromEntries(new FormData(e.target));
    payload.precio_compra = Number(payload.precio_compra || 0);
    payload.precio_venta = Number(payload.precio_venta || 0);
    payload.existencias = Number(payload.existencias || 0);
    payload.stock_minimo = Number(payload.stock_minimo || 5);
    payload.fecha_vencimiento = payload.fecha_vencimiento || null;
    if (p) await db.update("productos", p.id, payload);
    else await db.insert("productos", payload);
    closeModal();
    await syncAllData();
    renderSaas();
    toast("Producto guardado.");
  };
}

function openMovimientoInvModal(){
  openModal({
    title: "Registrar Entrada o Ajuste de Inventario",
    bodyHTML: `
      <form id="f-movi" class="form-grid">
        <div class="full"><label>Producto *</label><select name="producto_id" id="mi-prod" required>${state.productos.map(p=>`<option value="${p.id}">${esc(p.nombre)} (Actual: ${p.existencias})</option>`).join("")}</select></div>
        <div><label>Tipo Movimiento</label><select name="tipo"><option>Entrada Compra</option><option>Ajuste Positivo</option><option>Salida Merma / Vencido</option></select></div>
        <div><label>Cantidad *</label><input type="number" min="1" name="cantidad" value="1" required></div>
        <div class="full"><label>Motivo / Nº Factura Proveedor</label><input name="motivo" placeholder="Compra proveedor / Reposición"></div>
      </form>
    `,
    footHTML: `<button type="button" class="btn" onclick="closeModal()">Cancelar</button><button type="submit" form="f-movi" class="btn pri">Aplicar Movimiento</button>`
  });
  $("f-movi").onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const prod = state.productos.find(p => String(p.id) === String(fd.get("producto_id")));
    if (!prod) return;
    const qty = Number(fd.get("cantidad") || 0);
    const isOut = fd.get("tipo").startsWith("Salida");
    const nuevo = isOut ? Math.max(0, Number(prod.existencias) - qty) : Number(prod.existencias) + qty;
    await db.update("productos", prod.id, { existencias: nuevo });
    await db.insert("movimientos_inventario", {
      producto_id: prod.id,
      producto_nombre: prod.nombre,
      tipo: fd.get("tipo"),
      cantidad: qty,
      motivo: fd.get("motivo")
    });
    closeModal();
    await syncAllData();
    renderSaas();
    toast("Stock actualizado.");
  };
}

function openProveedorModal(){
  openModal({
    title: "Proveedores Veterinarios",
    bodyHTML: `
      <form id="f-prov" class="form-grid" style="margin-bottom:14px">
        <div><label>Empresa / Proveedor *</label><input name="nombre" required></div>
        <div><label>Teléfono</label><input name="telefono"></div>
        <div><label>Correo</label><input name="email"></div>
        <div><label>RUC / NIT</label><input name="ruc"></div>
        <div class="full"><button class="btn pri sm">Agregar Proveedor</button></div>
      </form>
      <div style="display:grid;gap:6px">
        ${state.proveedores.map(p => `<div style="padding:8px 10px;border:1px solid #e2e8f0;border-radius:8px;display:flex;justify-content:space-between"><strong>${esc(p.nombre)}</strong><span style="font-size:.82rem;color:#64748b">${esc(p.telefono||"")} · ${esc(p.email||"")}</span></div>`).join("")}
      </div>
    `
  });
  $("f-prov").onsubmit = async e => {
    e.preventDefault();
    await db.insert("proveedores", Object.fromEntries(new FormData(e.target)));
    await syncAllData();
    closeModal();
    renderSaas();
    toast("Proveedor registrado.");
  };
}
