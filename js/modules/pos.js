/* ============ 10. PUNTO DE VENTA (POS) ============ */
function addToCart(item){
  const ex = state.cart.find(c => c.key === item.key);
  if (ex) ex.qty += 1;
  else state.cart.push({ ...item, qty: 1 });
  renderSaas();
}
function addProcToPOS(procId){
  const p = state.procedimientos.find(x => String(x.id) === String(procId));
  if (!p) return;
  addToCart({ key: "proc-" + p.id, type: "servicio", id: p.id, name: p.nombre, price: Number(p.precio || 0) });
  navTo("pos");
  toast(`Añadido al POS: ${p.nombre}`);
}

function viewPOS(){
  const subtotal = state.cart.reduce((s, i) => s + i.price * i.qty, 0);
  const taxRate = Number(state.config.impuesto_porcentaje || 0) / 100;
  const tax = subtotal * taxRate;
  const total = subtotal + tax;

  $("workspace").innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Punto de Venta (POS) y Caja Rápida</h1>
        <p class="page-sub">Facturación de productos de farmacia, petshop y servicios veterinarios con descuento automático de stock</p>
      </div>
      <button class="btn" onclick="navTo('facturacion')"><i data-lucide="receipt"></i> Ver Ventas y Caja</button>
    </div>

    <div class="pos-layout">
      <div class="card">
        <div class="card-head">
          <input id="pos-q" type="search" placeholder="Filtrar productos o servicios por nombre o código…" style="max-width:340px">
          <span class="badge b-teal">${state.productos.length + state.procedimientos.length} ítems</span>
        </div>
        <div class="card-body">
          <h4 style="margin-bottom:10px;font-size:.9rem;color:#64748b">SERVICIOS Y PROCEDIMIENTOS</h4>
          <div class="prod-grid" style="margin-bottom:18px" id="pos-serv-grid">
            ${(state.procedimientos.length ? state.procedimientos : [
              { id: "s1", nombre: "Consulta Médica General", precio: 20, categoria: "Consulta" },
              { id: "s2", nombre: "Vacunación Anual", precio: 25, categoria: "Preventivo" },
              { id: "s3", nombre: "Baño y Corte Estético", precio: 18, categoria: "Grooming" }
            ]).map(s => `
              <button type="button" class="prod-tile" onclick='addToCart(${JSON.stringify({key:"srv-"+s.id,type:"servicio",id:s.id,name:s.nombre,price:Number(s.precio||0)})})'>
                <span class="badge b-info" style="width:fit-content">${esc(s.categoria||"Servicio")}</span>
                <strong style="font-size:.9rem">${esc(s.nombre)}</strong>
                <span style="font-weight:700;color:var(--saas-pri)">${money(s.precio)}</span>
              </button>
            `).join("")}
          </div>

          <h4 style="margin-bottom:10px;font-size:.9rem;color:#64748b">FARMACIA Y PRODUCTOS EN INVENTARIO</h4>
          <div class="prod-grid" id="pos-prod-grid">
            ${state.productos.map(p => `
              <button type="button" class="prod-tile" ${Number(p.existencias)<=0?"disabled":""} onclick='addToCart(${JSON.stringify({key:"prd-"+p.id,type:"producto",id:p.id,name:p.nombre,price:Number(p.precio_venta||0),stock:Number(p.existencias||0)})})'>
                <div style="display:flex;justify-content:space-between;width:100%">
                  <span class="badge ${Number(p.existencias)<=Number(p.stock_minimo||5)?"b-warn":"b-gray"}">Stock: ${p.existencias}</span>
                </div>
                <strong style="font-size:.9rem">${esc(p.nombre)}</strong>
                <span style="font-weight:700;color:var(--saas-ink)">${money(p.precio_venta)}</span>
              </button>
            `).join("") || `<p style="color:#64748b;font-size:.86rem">Agrega productos en Inventario para venderlos aquí.</p>`}
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <span class="card-title">Ticket de Venta Actual</span>
          ${state.cart.length ? `<button class="btn sm pel" onclick="state.cart=[];renderSaas()">Vaciar</button>` : ""}
        </div>
        <div class="card-body">
          <div class="form-grid" style="margin-bottom:12px">
            <div>
              <label>Cliente / Propietario</label>
              <input id="pos-cliente" list="dl-pos-cli" placeholder="Consumidor Final">
              <datalist id="dl-pos-cli">${state.propietarios.map(p=>`<option value="${esc(p.nombre)}">`).join("")}</datalist>
            </div>
            <div>
              <label>Paciente (Opcional)</label>
              <select id="pos-pet">
                <option value="">Ninguno</option>
                ${state.mascotas.map(m=>`<option value="${esc(m.nombre)}">${esc(m.nombre)}</option>`).join("")}
              </select>
            </div>
          </div>

          <div style="border-top:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0;padding:10px 0;margin-bottom:12px;display:grid;gap:8px;max-height:260px;overflow-y:auto">
            ${state.cart.length ? state.cart.map((it, idx) => `
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:.86rem">
                <div style="min-width:0;flex:1">
                  <strong>${esc(it.name)}</strong>
                  <div style="font-size:.75rem;color:#64748b">${money(it.price)} c/u</div>
                </div>
                <div class="fila" style="gap:4px">
                  <button class="btn sm" onclick="state.cart[${idx}].qty=Math.max(1,state.cart[${idx}].qty-1);renderSaas()">-</button>
                  <span style="min-width:22px;text-align:center;font-weight:700">${it.qty}</span>
                  <button class="btn sm" onclick="state.cart[${idx}].qty+=1;renderSaas()">+</button>
                  <button class="btn sm pel" onclick="state.cart.splice(${idx},1);renderSaas()">✕</button>
                </div>
                <strong style="min-width:65px;text-align:right">${money(it.price * it.qty)}</strong>
              </div>
            `).join("") : `<div style="text-align:center;padding:24px;color:#64748b;font-size:.86rem">Selecciona servicios o productos a la izquierda para armar la factura.</div>`}
          </div>

          <div style="display:grid;gap:4px;font-size:.88rem;margin-bottom:14px">
            <div style="display:flex;justify-content:space-between"><span>Subtotal:</span><strong>${money(subtotal)}</strong></div>
            <div style="display:flex;justify-content:space-between"><span>${esc(state.config.impuesto_nombre)} (${state.config.impuesto_porcentaje}%):</span><strong>${money(tax)}</strong></div>
            <div style="display:flex;justify-content:space-between;font-size:1.15rem;padding-top:6px;border-top:1px dashed #cbd5e1"><span>TOTAL A COBRAR:</span><strong style="color:var(--saas-pri)">${money(total)}</strong></div>
          </div>

          <div style="margin-bottom:12px">
            <label>Método de Pago</label>
            <select id="pos-pago">
              ${(state.config.metodos_pago || "Efectivo,Tarjeta,Transferencia").split(",").map(m => `<option>${esc(m.trim())}</option>`).join("")}
            </select>
          </div>

          <button class="btn pri" style="width:100%;min-height:44px;font-size:.98rem" ${!state.cart.length?"disabled":""} id="pos-cobrar">
            <i data-lucide="check-circle-2"></i> Procesar Cobro y Emitir Comprobante
          </button>
        </div>
      </div>
    </div>
  `;

  $("pos-q").oninput = e => {
    const q = e.target.value.trim().toLowerCase();
    document.querySelectorAll(".prod-tile").forEach(btn => {
      btn.hidden = !btn.textContent.toLowerCase().includes(q);
    });
  };

  $("pos-cobrar").onclick = async () => {
    if (!state.cart.length) return;
    $("pos-cobrar").disabled = true;
    const numero = "FAC-" + String(state.ventas.length + 1).padStart(5, "0");
    const venta = await db.insert("ventas", {
      numero_factura: numero,
      cliente_nombre: $("pos-cliente").value.trim() || "Consumidor Final",
      mascota_nombre: $("pos-pet").value || "",
      items_json: JSON.stringify(state.cart),
      subtotal,
      impuesto: tax,
      total,
      metodo_pago: $("pos-pago").value,
      estado: "Pagada"
    });
    for (const it of state.cart){
      if (it.type === "producto"){
        const prod = state.productos.find(p => String(p.id) === String(it.id));
        if (prod){
          const nuevoStock = Math.max(0, Number(prod.existencias || 0) - it.qty);
          await db.update("productos", prod.id, { existencias: nuevoStock });
          await db.insert("movimientos_inventario", {
            producto_id: prod.id,
            producto_nombre: prod.nombre,
            tipo: "Salida Venta",
            cantidad: it.qty,
            motivo: `Venta ${numero}`
          });
        }
      }
    }
    await db.insert("movimientos_caja", {
      tipo: "Ingreso",
      concepto: `Venta POS ${numero} (${venta.cliente_nombre})`,
      monto: total,
      metodo_pago: venta.metodo_pago
    });
    log("Emitió venta POS", "ventas", `${numero} - ${money(total)}`);
    state.cart = [];
    await syncAllData();
    renderSaas();
    toast(`Venta ${numero} registrada por ${money(total)}`);
  };
}
