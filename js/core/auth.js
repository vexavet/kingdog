/* ============ SESIÓN Y CUENTA (LOGIN MODAL) ============ */
async function cargarPerfil(u){
  const { data } = await sb.from("perfiles").select("*").eq("id", u.id).maybeSingle();
  if (!data || !data.activo){ await sb.auth.signOut(); perfil = null; return data ? "bloqueado" : "sinperfil"; }
  data.foto_url = getUserFoto(data);
  perfil = data;
  if (perfil.rol === ROL_SUPER){
    state.route = "superadmin";
  } else {
    state.activeClinicaId = perfil.clinica_id || DEFAULT_CLINICA_ID;
    state.route = "dashboard";
  }
  return null;
}

function abrirDialogLogin(){
  const overlay = $("vxLoginOverlay");
  if (!overlay) return;
  $("dlg-login-logo").innerHTML = welcomeLogoInnerHTML(28);
  $("l-err").textContent = "";
  const savedUser = localStorage.getItem("vx_remember_user") || "";
  if (savedUser && !$("l-mail").value){
    $("l-mail").value = savedUser;
    $("l-rem").checked = true;
  }
  overlay.classList.add("is-active");
  document.body.classList.add("vx-login-open");
  requestAnimationFrame(() => $("l-mail").focus());
}

function cerrarDialogLogin(){
  const overlay = $("vxLoginOverlay");
  if (!overlay) return;
  overlay.classList.remove("is-active");
  document.body.classList.remove("vx-login-open");
}

$("l-x").onclick = cerrarDialogLogin;
$("vxLoginOverlay").addEventListener("click", e => {
  if (e.target === $("vxLoginOverlay")) cerrarDialogLogin();
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && $("vxLoginOverlay")?.classList.contains("is-active")){
    cerrarDialogLogin();
  }
});
$("vxTogglePassBtn").addEventListener("click", () => {
  const passInput = $("l-pass");
  const eyeIcon = $("vxEyeIcon");
  const isPass = passInput.type === "password";
  passInput.type = isPass ? "text" : "password";
  eyeIcon.innerHTML = isPass
    ? '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line>'
    : '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle>';
});

$("fl").addEventListener("submit", async e => {
  e.preventDefault();
  $("l-err").textContent = "";
  $("l-ok").disabled = true;
  const userInput = $("l-mail").value.trim();
  const { data: email } = await sb.rpc("email_por_usuario", {p_usuario: userInput});
  const { data, error } = email ? await sb.auth.signInWithPassword({email, password: $("l-pass").value}) : {error: true};
  if (error){
    $("l-err").textContent = "Usuario o contraseña incorrectos.";
    $("l-ok").disabled = false;
    return;
  }
  const r = await cargarPerfil(data.user);
  $("l-ok").disabled = false;
  if (r){
    $("l-err").textContent = r === "bloqueado" ? "Tu acceso está bloqueado o pendiente de aprobación." : "Tu cuenta no tiene perfil asignado.";
    return;
  }
  if ($("l-rem").checked) localStorage.setItem("vx_remember_user", userInput);
  else localStorage.removeItem("vx_remember_user");
  cerrarDialogLogin();
  $("fl").reset();
  await log("Inició sesión");
  await syncAllData();
  render();
});

$("c-x").onclick = () => {
  if (editCuenta){
    $("c-nombre").value = perfil.nombre;
    $("c-act").value = $("c-new").value = "";
    modoCuenta(false);
  }
  $("dlg-cuenta").close();
};
let editCuenta = false;
function modoCuenta(ed){
  editCuenta = ed;
  ["c-nombre", "c-act", "c-new"].forEach(id => $(id).disabled = !ed);
  $("c-ed").textContent = ed ? "Cancelar" : "Editar perfil";
  $("c-ed").className = ed ? "btn" : "btn pri";
  $("c-save").hidden = !ed;
}
function refreshCuentaAvatar(){
  const url = getUserFoto(perfil);
  $("c-ava-prev").innerHTML = userAvatarHTML(perfil);
  $("c-foto-del").hidden = !url;
}
function abrirCuenta(){
  $("c-user").value = perfil.usuario || "";
  $("c-nombre").value = perfil.nombre;
  $("c-act").value = $("c-new").value = "";
  refreshCuentaAvatar();
  modoCuenta(false);
  $("dlg-cuenta").showModal();
  icons();
}
$("c-foto-up").onclick = () => $("c-foto-file").click();
$("c-foto-file").onchange = async e => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    const url = await uploadBrandingOrAvatar(f, "perfiles", 400, false);
    await saveUserPhoto(perfil.id, url);
    refreshCuentaAvatar();
    log("Actualizó foto de perfil", "perfiles", perfil.usuario);
    toast("Foto de perfil actualizada.");
    renderSaas();
  } catch { toast("No se pudo subir la imagen.", true); }
  e.target.value = "";
};
$("c-foto-del").onclick = async () => {
  if (!confirm("¿Eliminar tu foto de perfil?")) return;
  await saveUserPhoto(perfil.id, "");
  refreshCuentaAvatar();
  log("Eliminó foto de perfil", "perfiles", perfil.usuario);
  toast("Foto de perfil eliminada.");
  renderSaas();
};
$("c-ed").onclick = () => {
  const entrar = !editCuenta;
  if (!entrar){
    $("c-nombre").value = perfil.nombre;
    $("c-act").value = $("c-new").value = "";
  }
  modoCuenta(entrar);
};

async function guardarCuenta(){
  if (!editCuenta) return;
  const n = $("c-nombre").value.trim();
  const act = $("c-act").value;
  const nw = $("c-new").value;

  if (!n) return toast("El nombre visible no puede estar vacío.", true);

  const cambioNombre = n !== perfil.nombre;
  const cambioClave = Boolean(act || nw);

  if (!cambioNombre && !cambioClave){
    modoCuenta(false);
    return toast("No se realizaron cambios.");
  }

  if (cambioClave){
    if (!act) return toast("Escribe tu contraseña actual.", true);
    if (nw.length < 6) return toast("La nueva contraseña debe tener mínimo 6 caracteres.", true);
  }

  $("c-save").disabled = true;
  $("c-ed").disabled = true;

  try {
    if (cambioNombre){
      const { error } = await sb.rpc("actualizar_mi_nombre", {p_nombre: n});
      if (error){
        toast("No se pudo guardar el nombre: " + error.message, true);
        return;
      }
      perfil.nombre = n;
      await log("Cambió su nombre", "perfiles", n);
    }

    if (cambioClave){
      const { data: { user } } = await sb.auth.getUser();
      const chk = await sb.auth.signInWithPassword({email: user.email, password: act});
      if (chk.error){
        toast("La contraseña actual no es correcta.", true);
        return;
      }
      const { error } = await sb.auth.updateUser({password: nw});
      if (error){
        toast("No se pudo cambiar la contraseña: " + error.message, true);
        return;
      }
      $("c-act").value = $("c-new").value = "";
      await log("Cambió su contraseña", "perfiles");
    }

    modoCuenta(false);
    toast("Cambios guardados correctamente.");
    render();
  } finally {
    $("c-save").disabled = false;
    $("c-ed").disabled = false;
  }
}

$("c-save").onclick = guardarCuenta;
$("fc-n").addEventListener("submit", e => { e.preventDefault(); guardarCuenta(); });
$("fc-p").addEventListener("submit", e => { e.preventDefault(); guardarCuenta(); });
async function cerrarSesion(){
  try { await log("Cerró sesión"); await sb.auth.signOut(); } catch {}
  try { await sb.auth.signOut({scope: "local"}); } catch {}
  Object.keys(localStorage).filter(k => k.startsWith("sb-")).forEach(k => localStorage.removeItem(k));
  perfil = null; state.activeClinicaId = null; state.configEditMode = false; render();
}
