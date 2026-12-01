function toast(msg, error = false){
  const t = $("toast"); t.textContent = msg; t.className = "ver" + (error ? " error" : "");
  clearTimeout(toast.t); toast.t = setTimeout(() => t.className = "", 3400);
}
function icons(){ if (window.lucide) lucide.createIcons(); }
async function log(accion, entidad, detalle){
  if (!perfil) return;
  try {
    await sb.from("registro_actividad").insert({
      clinica_id: activeClinicaId(),
      usuario_id: perfil.id,
      usuario_email: perfil.usuario || perfil.email,
      accion, entidad: entidad || null, detalle: detalle || null
    });
  } catch {}
}

/* ============ MODALES & CONTRASEÑAS ============ */
function openModal({title, bodyHTML, footHTML = "", size = ""}){
  const d = $("dlg-saas");
  d.className = size;
  $("ds-title").textContent = title;
  $("ds-body").innerHTML = bodyHTML;
  $("ds-foot").innerHTML = footHTML || `<button type="button" class="btn" onclick="closeModal()">Cerrar</button>`;
  d.showModal();
  icons();
}
function closeModal(){ const d = $("dlg-saas"); if (d.open) d.close(); }
$("ds-close").onclick = closeModal;

const OJO_ABIERTO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const OJO_TACHADO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.9 5.2A9.9 9.9 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="M3 3l18 18"/></svg>';
function ojos(root = document){
  root.querySelectorAll("input[type=password]:not([data-ojo])").forEach(i => {
    i.dataset.ojo = "1";
    const w = document.createElement("div"); w.className = "clave";
    i.parentNode.insertBefore(w, i); w.appendChild(i);
    const b = document.createElement("button"); b.type = "button"; b.className = "ojo"; b.innerHTML = OJO_ABIERTO;
    b.onclick = () => {
      const ver = i.type === "password"; i.type = ver ? "text" : "password";
      b.innerHTML = ver ? OJO_TACHADO : OJO_ABIERTO;
    };
    w.appendChild(b);
  });
}
ojos();
