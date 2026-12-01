/* ============ UTILIDADES ============ */
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const hoy = () => new Date().toISOString().slice(0, 10);
const fecha = d => {
  if (!d) return "—";
  const dt = new Date(d.length > 10 ? d : d + "T00:00:00");
  return isNaN(dt) ? d : dt.toLocaleDateString("es-EC");
};
const fechaHora = d => {
  if (!d) return "—";
  const dt = new Date(d);
  return isNaN(dt) ? d : dt.toLocaleString("es-EC", {dateStyle:"short", timeStyle:"short"});
};
const money = n => (state.config?.moneda || "$") + Number(n || 0).toFixed(2);
const edad = f => {
  if (!f) return "—";
  const d = new Date(f), n = new Date();
  let m = (n.getFullYear() - d.getFullYear()) * 12 + n.getMonth() - d.getMonth();
  if (n.getDate() < d.getDate()) m--;
  if (m < 0) return "Recién nacido";
  return m >= 12 ? Math.floor(m / 12) + " años" + (m % 12 ? " " + (m % 12) + " m" : "") : m + " meses";
};
const avatarHTML = (url, nombre) => url ? `<img src="${esc(url)}" alt="${esc(nombre)}">` : esc((nombre || "?")[0].toUpperCase());
const params = new URLSearchParams(location.search);
let publicId = params.get("m"), forzarPublico = params.get("vista") === "publica";
const enlace = id => location.origin + location.pathname + "?m=" + id;
const isSuperAdmin = () => perfil?.rol === ROL_SUPER;
const isAdmin = () => perfil?.rol === ROL_ADMIN || perfil?.rol === ROL_SUPER;
const activeClinicaId = () => state.activeClinicaId || perfil?.clinica_id || DEFAULT_CLINICA_ID;


/* ============ VALIDACIÓN DE UNICIDAD (RUC Y NOMBRE DE CLÍNICA) ============ */
function checkClinicaDuplicada(nombre, ruc, excludeId = null){
  const normNombre = String(nombre || "").trim().toLowerCase();
  const normRuc = String(ruc || "").trim().toLowerCase();
  const overrides = getClinicConfigOverrides();

  for (const cl of state.clinicas){
    if (excludeId && String(cl.id) === String(excludeId)) continue;
    const ov = overrides[String(cl.id)] || {};
    const clNombre = String(cl.nombre || ov.nombre_clinica || "").trim().toLowerCase();
    const clRuc = String(cl.nit_ruc || ov.nit_ruc || "").trim().toLowerCase();

    if (normNombre && clNombre && normNombre === clNombre){
      return `El nombre de veterinaria "${nombre.trim()}" ya está registrado en otra clínica.`;
    }
    if (normRuc && clRuc && normRuc === clRuc){
      return `El RUC "${ruc.trim()}" ya está registrado en otra veterinaria.`;
    }
  }
  return null;
}
