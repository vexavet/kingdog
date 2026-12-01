/* ============ 17. USUARIOS Y ROLES ============ */
function rolesPosibles(){ return isSuperAdmin() ? [ROL_VET, ROL_ADMIN, ROL_SUPER] : [ROL_VET, ROL_ADMIN]; }
function viewUsuarios(){
  if (!isAdmin()){ viewDashboard(); return; }
  $("workspace").innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Usuarios, Veterinarios y Control de Roles</h1>
        <p class="page-sub">Administra el equipo médico y administrativo de ${esc(state.config.nombre_clinica)}</p>
      </div>
    </div>

    <div class="card" style="margin-bottom:18px">
      <div class="card-head"><span class="card-title">Crear Nuevo Usuario del Equipo</span></div>
      <div class="card-body">
        <form id="f-new-user" class="form-grid">
          <div><label>Usuario (sin espacios) *</label><input id="nu-u" required pattern="[a-zA-Z0-9._-]{3,30}" placeholder="dra.andrea" autocapitalize="none"></div>
          <div><label>Nombre Completo *</label><input id="nu-n" required placeholder="Dra. Andrea Gómez"></div>
          <div><label>Rol en Clínica *</label><select id="nu-r">${rolesPosibles().map(r => `<option value="${r}">${r.replace("_"," ")}</option>`).join("")}</select></div>
          <div><label>Contraseña Inicial (mín. 6) *</label><input id="nu-p" type="password" required minlength="6"></div>
          <div><label>Foto de Perfil (Opcional)</label><input id="nu-foto" type="file" accept="image/jpeg,image/png,image/webp"></div>
          <div class="full"><button class="btn pri" id="nu-btn"><i data-lucide="user-plus"></i> Crear Usuario</button></div>
        </form>
      </div>
    </div>

    <div class="card">
      <div class="card-head"><span class="card-title">Equipo Registrado (${state.perfiles.length})</span></div>
      <div class="tbl-wrap"><table class="saas-tbl">
        <thead><tr><th>Usuario</th><th>Nombre</th><th>Rol</th><th>Estado</th><th>Acciones</th></tr></thead>
        <tbody>
          ${state.perfiles.map(p => {
            const protegido = p.id === perfil.id || (p.rol === ROL_SUPER && !isSuperAdmin());
            return `<tr>
              <td>
                <div style="display:flex;align-items:center;gap:10px">
                  <span class="user-ava" style="width:32px;height:32px">${userAvatarHTML(p)}</span>
                  <strong>${esc(p.usuario || p.email || "—")}</strong>
                </div>
              </td>
              <td>${esc(p.nombre)}</td>
              <td><span class="badge ${p.rol===ROL_SUPER?"b-err":p.rol===ROL_ADMIN?"b-info":"b-teal"}">${esc(p.rol.replace("_"," "))}</span></td>
              <td><span class="badge ${p.activo?"b-ok":"b-err"}">${p.activo ? "Activo" : "Bloqueado"}</span></td>
              <td>
                ${protegido ? `<span style="font-size:.8rem;color:#64748b">${p.id === perfil.id ? "Tu sesión actual" : "Protegido"}</span>` : `
                  <div class="fila">
                    <button class="btn sm" onclick="abrirEditarUsuario('${p.id}')">Editar</button>
                    <button class="btn sm ${p.activo?"pel":"pri"}" onclick="toggleUsuarioActivo('${p.id}',${!p.activo})">${p.activo ? "Bloquear" : "Activar"}</button>
                    <button class="btn sm pel" onclick="borrarUsuario('${p.id}')">Eliminar</button>
                  </div>
                `}
              </td>
            </tr>`;
          }).join("")}
        </tbody>
      </table></div>
    </div>
  `;
  ojos($("workspace"));

  $("f-new-user").onsubmit = async e => {
    e.preventDefault();
    $("nu-btn").disabled = true;
    const usuario = $("nu-u").value.trim().toLowerCase();
    const { data, error } = await sb.rpc("crear_usuario_admin", {
      p_usuario: usuario,
      p_password: $("nu-p").value,
      p_nombre: $("nu-n").value.trim(),
      p_rol: $("nu-r").value,
      p_clinica_id: activeClinicaId()
    });
    $("nu-btn").disabled = false;
    if (error) return toast("Error: " + error.message, true);
    if (data){
      const fotoFile = $("nu-foto")?.files?.[0];
      if (fotoFile){
        try {
          const url = await uploadBrandingOrAvatar(fotoFile, "perfiles", 400, false);
          await saveUserPhoto(data, url);
        } catch {}
      }
    }
    log("Creó usuario", "perfiles", usuario);
    await syncAllData();
    renderSaas();
    toast("Usuario creado correctamente.");
  };
}

let editUserPhotoUrl = "";
function abrirEditarUsuario(id){
  const u = state.perfiles.find(x => x.id === id);
  if (!u) return;
  $("fe").dataset.id = u.id;
  $("e-u").value = u.usuario || "";
  $("e-n").value = u.nombre;
  $("e-r").innerHTML = rolesPosibles().map(r => `<option value="${r}" ${u.rol===r?"selected":""}>${r.replace("_"," ")}</option>`).join("");
  $("e-p").value = "";
  editUserPhotoUrl = getUserFoto(u);
  $("eu-ava-prev").innerHTML = userAvatarHTML({ ...u, foto_url: editUserPhotoUrl });
  $("eu-foto-del").hidden = !editUserPhotoUrl;
  $("dlg-editar").showModal();
  icons();
}
$("eu-foto-file").onchange = async e => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    editUserPhotoUrl = await uploadBrandingOrAvatar(f, "perfiles", 400, false);
    $("eu-ava-prev").innerHTML = `<img src="${esc(editUserPhotoUrl)}" alt="Foto">`;
    $("eu-foto-del").hidden = false;
    toast("Foto lista para guardar.");
  } catch { toast("No se pudo procesar la imagen.", true); }
  e.target.value = "";
};
$("eu-foto-del").onclick = () => {
  editUserPhotoUrl = "";
  $("eu-ava-prev").textContent = ($("e-n").value || "U")[0].toUpperCase();
  $("eu-foto-del").hidden = true;
};
$("e-x").onclick = () => $("dlg-editar").close();
$("fe").addEventListener("submit", async e => {
  e.preventDefault();
  const id = e.target.dataset.id;
  const { error } = await sb.rpc("editar_usuario_admin", {
    p_id: id,
    p_usuario: $("e-u").value.trim().toLowerCase(),
    p_nombre: $("e-n").value.trim(),
    p_rol: $("e-r").value,
    p_password: $("e-p").value || null
  });
  if (error) return toast("Error al editar: " + error.message, true);
  await saveUserPhoto(id, editUserPhotoUrl);
  $("dlg-editar").close();
  await syncAllData();
  renderSaas();
  toast("Usuario actualizado.");
});

async function borrarUsuario(id){
  if (!isAdmin()) return;
  if (!confirm("¿Eliminar permanentemente este usuario? Esta acción no se puede deshacer.")) return;
  const { error } = await sb.rpc("eliminar_usuario_admin", { p_id: id });
  if (error){ toast("Error: " + error.message, true); return; }
  await syncAllData(); renderSaas(); toast("Usuario eliminado.");
}
async function toggleUsuarioActivo(id, activo){
  const { error } = await sb.from("perfiles").update({ activo }).eq("id", id);
  if (error) return toast("Error: " + error.message, true);
  await syncAllData();
  renderSaas();
  toast(activo ? "Usuario activado." : "Usuario bloqueado.");
}
