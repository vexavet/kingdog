/* ============ BRANDING GLOBAL (SOLO SUPER ADMIN) Y LOGO POR CLÍNICA ============ */
const DEFAULT_FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%230d9488'/%3E%3Cpath d='M12 34h10l5-12 9 24 6-14h10' fill='none' stroke='%23fff' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E";

function vexavetSvgHTML(size = 34){
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <ellipse cx="20" cy="46" rx="5.5" ry="8.2" transform="rotate(-18 20 46)" stroke="#ffffff" stroke-width="3.6" />
    <ellipse cx="32" cy="31" rx="5.8" ry="8.6" transform="rotate(-4 32 31)" stroke="#ffffff" stroke-width="3.6" />
    <path d="M 46.5 36.5 A 5.6 8.2 14 1 1 52.5 23.5" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round" />
    <path d="M 47.5 46 C 40 41, 30 43.5, 25 53.5 C 20 63.5, 21.5 73.5, 30.5 74.2 C 35.5 74.6, 39.5 72.2, 46.5 74.2" stroke="#ffffff" stroke-width="3.6" stroke-linecap="round" />
    <rect x="34.5" y="52.5" width="5.2" height="15.5" rx="1.2" fill="#ffffff" />
    <rect x="29.3" y="57.7" width="15.5" height="5.2" rx="1.2" fill="#ffffff" />
    <path fill-rule="evenodd" clip-rule="evenodd" fill="#ffffff" d="
      M 53.5 25 H 62.5 A 3.5 3.5 0 0 1 66 28.5 V 41.5 H 79.5 A 3.5 3.5 0 0 1 83 45 V 55 A 3.5 3.5 0 0 1 79.5 58.5 H 66 V 71.5 A 3.5 3.5 0 0 1 62.5 75 H 53.5 A 3.5 3.5 0 0 1 50 71.5 V 28.5 A 3.5 3.5 0 0 1 53.5 25 Z
      M 53 71.5 H 63 V 62.5 C 63 59.5, 62.2 58.2, 62.2 56.5 C 62.2 55.2, 63 54.5, 63.5 54.2 L 63.3 52.3 L 65.2 53.4 C 66 53.2, 66.8 53.2, 67.6 53.4 L 69.5 52.3 L 69.3 54.3 C 70.3 55, 70.8 56.2, 70.8 57.5 H 63 V 62.5 H 60.5 C 60.5 57.5, 60.2 54.8, 60.2 53.2 C 62.2 53, 64.8 52.4, 65.4 51.2 C 65.8 50.3, 65.5 48.8, 64.5 48.3 L 61.2 46.8 C 60.4 45.2, 58.8 44.2, 56.8 44.2 C 54.6 44.2, 53 45.5, 52.4 47.6 L 51.8 51.5 C 51.6 52.5, 52.3 53.2, 53.1 52.8 L 54.3 50.2 C 53.5 54.2, 53 60.5, 53 71.5 Z
    " />
  </svg>`;
}

function getLocalAvatars(){
  try { return JSON.parse(localStorage.getItem("vx_user_avatars") || "{}"); } catch { return {}; }
}
function setLocalUserAvatar(userId, url){
  const map = getLocalAvatars();
  if (url) map[userId] = url;
  else delete map[userId];
  localStorage.setItem("vx_user_avatars", JSON.stringify(map));
}
function getUserFoto(u){
  if (!u) return "";
  return u.foto_url || getLocalAvatars()[u.id] || "";
}
function userAvatarHTML(u){
  const url = getUserFoto(u);
  const name = u?.nombre || u?.usuario || "U";
  return url ? `<img src="${esc(url)}" alt="${esc(name)}">` : esc(name[0].toUpperCase());
}

/* Identidad visual global exclusiva de Super Admin */
function getGlobalBrandLogoUrl(){
  return state.globalBranding?.logo_url || localStorage.getItem("vx_global_logo_url") || "";
}
function getPageIconUrl(){
  return state.globalBranding?.favicon_url || localStorage.getItem("vx_global_favicon_url") || "";
}
function getCustomBg(){
  if (!isSuperAdmin()) return "";
  return state.globalBranding?.custom_bg || localStorage.getItem("vx_global_custom_bg") || "";
}
function getLoginBg(){
  return state.globalBranding?.login_bg || localStorage.getItem("vx_global_login_bg") || "";
}

/* Logo propio único por cada clínica */
function getClinicLogoMap(){
  try { return JSON.parse(localStorage.getItem("vx_clinic_logos") || "{}"); } catch { return {}; }
}
function setClinicLocalLogo(clinicaId, url){
  if (!clinicaId) return;
  const map = getClinicLogoMap();
  if (url) map[String(clinicaId)] = url;
  else delete map[String(clinicaId)];
  localStorage.setItem("vx_clinic_logos", JSON.stringify(map));
}
function getClinicOwnLogoUrl(clinicaId = activeClinicaId()){
  if (!clinicaId) return "";
  const cl = state.clinicas.find(c => String(c.id) === String(clinicaId));
  return cl?.logo_url || getClinicLogoMap()[String(clinicaId)] || "";
}

function applyCustomAppearance(){
  const fav = getPageIconUrl();
  const link = $("app-favicon");
  if (link) link.href = fav || DEFAULT_FAVICON;

  if (document.body.classList.contains("login-mode")){
    document.body.style.background = "";
    const loginBg = getLoginBg();
    if (loginBg){
      document.body.style.setProperty("--vx-bg-image", `url("${loginBg}")`);
    } else {
      document.body.style.removeProperty("--vx-bg-image");
    }
    return;
  }

  document.body.style.removeProperty("--vx-bg-image");

  if (isSuperAdmin()){
    const bg = getCustomBg();
    if (bg){
      if (/^(https?:\/\/|data:image)/i.test(bg)){
        document.body.style.background = `url("${bg}") center / cover fixed no-repeat`;
      } else {
        document.body.style.background = bg;
      }
    } else {
      document.body.style.background = "";
    }
  } else {
    document.body.style.background = "";
  }
}

function brandBadgeHTML(size = 34){
  const logo = getGlobalBrandLogoUrl();
  if (logo){
    return `<span class="sb-logo-badge" style="width:${size}px;height:${size}px"><img src="${esc(logo)}" alt="Logo VEXAVET"></span>`;
  }
  return `<span class="sb-logo-badge" style="width:${size}px;height:${size}px">${vexavetSvgHTML(Math.round(size * 0.72))}</span>`;
}
function welcomeLogoInnerHTML(size = 36){
  const logo = getGlobalBrandLogoUrl();
  if (logo){
    return `<img src="${esc(logo)}" alt="Logo VEXAVET">`;
  }
  return vexavetSvgHTML(size);
}

function workspaceBrandBadgeHTML(size = 34){
  if (isSuperAdmin()) return brandBadgeHTML(size);
  const clinicLogo = getClinicOwnLogoUrl();
  if (clinicLogo){
    return `<span class="sb-logo-badge" style="width:${size}px;height:${size}px"><img src="${esc(clinicLogo)}" alt="Logo ${esc(state.config.nombre_clinica || 'Clínica')}"></span>`;
  }
  return `<span class="sb-logo-badge" style="width:${size}px;height:${size}px">${vexavetSvgHTML(Math.round(size * 0.72))}</span>`;
}

async function processImageFile(file, maxDim = 600, preserveAlpha = false){
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(bmp.width * k));
  c.height = Math.max(1, Math.round(bmp.height * k));
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  const mime = preserveAlpha ? "image/png" : "image/jpeg";
  const blob = await new Promise(r => c.toBlob(r, mime, 0.86));
  const dataUrl = c.toDataURL(mime, 0.86);
  return { blob, dataUrl, mime, ext: preserveAlpha ? "png" : "jpg" };
}
async function uploadBrandingOrAvatar(file, folder, maxDim = 500, preserveAlpha = false){
  const { blob, dataUrl, mime, ext } = await processImageFile(file, maxDim, preserveAlpha);
  const ruta = `${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await sb.storage.from(BUCKET).upload(ruta, blob, { contentType: mime, upsert: true });
  if (!error){
    return sb.storage.from(BUCKET).getPublicUrl(ruta).data.publicUrl;
  }
  return dataUrl;
}
async function saveUserPhoto(userId, fotoUrl){
  setLocalUserAvatar(userId, fotoUrl || "");
  if (perfil && perfil.id === userId) perfil.foto_url = fotoUrl || null;
  const idx = state.perfiles.findIndex(x => x.id === userId);
  if (idx >= 0) state.perfiles[idx].foto_url = fotoUrl || null;
  try {
    await sb.from("perfiles").update({ foto_url: fotoUrl || null }).eq("id", userId);
  } catch {}
}
