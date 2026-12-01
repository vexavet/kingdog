/* ============ 19. REGISTRO DE ACTIVIDAD / AUDITORÍA ============ */
function viewAuditoria(){
  if (!isAdmin()){ viewDashboard(); return; }
  $("workspace").innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Registro de Actividad y Auditoría</h1>
        <p class="page-sub">Trazabilidad de acciones realizadas por los usuarios en ${esc(state.config.nombre_clinica)}</p>
      </div>
    </div>
    <div class="card">
      <div class="tbl-wrap"><table class="saas-tbl">
        <thead><tr><th>Fecha / Hora</th><th>Usuario</th><th>Acción</th><th>Módulo</th><th>Detalle</th></tr></thead>
        <tbody>
          ${state.actividad.map(a => `<tr>
            <td>${fechaHora(a.creado_en)}</td>
            <td><strong>${esc(a.usuario_email || "Sistema")}</strong></td>
            <td>${esc(a.accion)}</td>
            <td><span class="badge b-gray">${esc(a.entidad || "general")}</span></td>
            <td>${esc(a.detalle || "—")}</td>
          </tr>`).join("") || `<tr><td colspan="5" style="text-align:center;color:#64748b;padding:24px">Sin registros de actividad.</td></tr>`}
        </tbody>
      </table></div>
    </div>
  `;
}
