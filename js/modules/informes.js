/* ============ 15. INFORMES Y ESTADÍSTICAS ============ */
let repChart = null;
function viewInformes(){
  const totalIng = state.ventas.reduce((s,v)=>s+Number(v.total||0),0);
  const especiesCount = {};
  state.mascotas.forEach(m => { const k = m.especie || "Otro"; especiesCount[k] = (especiesCount[k]||0) + 1; });

  $("workspace").innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Informes Gerenciales y Estadísticas</h1>
        <p class="page-sub">Indicadores clínicos, financieros, distribución de especies y exportación a Excel/CSV</p>
      </div>
      <div class="fila">
        <button class="btn" onclick="exportarExcelCompleto()"><i data-lucide="download"></i> Exportar Reporte Excel (.xlsx)</button>
        <button class="btn pri" onclick="window.print()"><i data-lucide="printer"></i> Imprimir PDF</button>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-card"><div><div class="kpi-label">Facturación Acumulada</div><div class="kpi-val">${money(totalIng)}</div></div></div>
      <div class="kpi-card"><div><div class="kpi-label">Ticket Promedio</div><div class="kpi-val">${money(state.ventas.length ? totalIng / state.ventas.length : 0)}</div></div></div>
      <div class="kpi-card"><div><div class="kpi-label">Total Consultas Clínicas</div><div class="kpi-val">${state.consultas.length}</div></div></div>
      <div class="kpi-card"><div><div class="kpi-label">Vacunas Aplicadas</div><div class="kpi-val">${state.vacunas.length}</div></div></div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-head"><span class="card-title">Distribución de Pacientes por Especie</span></div>
        <div class="card-body"><canvas id="rep-chart" height="210"></canvas></div>
      </div>

      <div class="card">
        <div class="card-head"><span class="card-title">Desglose de Ventas por Método de Pago</span></div>
        <div class="card-body">
          <table class="saas-tbl">
            <thead><tr><th>Método de Pago</th><th>Transacciones</th><th>Total Recaudado</th></tr></thead>
            <tbody>
              ${Object.entries(state.ventas.reduce((acc, v) => {
                const k = v.metodo_pago || "Efectivo";
                acc[k] = acc[k] || { count: 0, total: 0 };
                acc[k].count++;
                acc[k].total += Number(v.total || 0);
                return acc;
              }, {})).map(([k, val]) => `<tr><td><strong>${esc(k)}</strong></td><td>${val.count}</td><td><strong>${money(val.total)}</strong></td></tr>`).join("") || `<tr><td colspan="3" style="text-align:center;color:#64748b;padding:20px">Sin datos de ventas aún.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  const ctx = $("rep-chart");
  if (ctx && window.Chart){
    if (repChart) repChart.destroy();
    repChart = new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: Object.keys(especiesCount).length ? Object.keys(especiesCount) : ["Sin pacientes"],
        datasets: [{ data: Object.values(especiesCount).length ? Object.values(especiesCount) : [1], backgroundColor: ["#0d9488","#2563eb","#f59e0b","#8b5cf6","#ec4899"] }]
      },
      options: { responsive: true }
    });
  }
}

function exportarExcelCompleto(){
  if (!window.XLSX) return toast("Librería Excel no disponible", true);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(state.mascotas), "Mascotas");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(state.propietarios), "Propietarios");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(state.consultas), "Consultas");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(state.productos), "Inventario");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(state.ventas), "Ventas");
  XLSX.writeFile(wb, `Reporte_${(state.config.nombre_clinica||"VEXAVET").replace(/\s+/g,"_")}_${hoy()}.xlsx`);
  toast("Reporte Excel descargado.");
}
