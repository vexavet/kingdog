/* ============ PERSISTENCIA LOCAL DE CONFIGURACIÓN POR CLÍNICA ============ */
function getClinicConfigOverrides(){
  try { return JSON.parse(localStorage.getItem("vx_clinic_cfg_overrides") || "{}"); } catch { return {}; }
}
function saveClinicConfigOverride(clinicaId, patch){
  if (!clinicaId) return;
  const all = getClinicConfigOverrides();
  all[String(clinicaId)] = { ...(all[String(clinicaId)] || {}), ...patch };
  localStorage.setItem("vx_clinic_cfg_overrides", JSON.stringify(all));
}
function getClinicOverride(clinicaId){
  return getClinicConfigOverrides()[String(clinicaId)] || {};
}
/* ============ CAPA DE DATOS HÍBRIDA MULTI-TENANT ============ */
const missingTables = new Set();
const localStore = {
  get(t){ try { return JSON.parse(localStorage.getItem("vx_tbl_" + activeClinicaId() + "_" + t) || "[]"); } catch { return []; } },
  set(t, rows){ localStorage.setItem("vx_tbl_" + activeClinicaId() + "_" + t, JSON.stringify(rows)); }
};
const isMissingTableErr = err => err && (err.code === "42P01" || err.code === "PGRST205" || /relation .* does not exist|Could not find the table/i.test(err.message || ""));
const extractMissingCol = err => {
  const m = (err?.message || "").match(/Could not find the '([^']+)' column|column "([^"]+)" of relation/i);
  return m ? (m[1] || m[2]) : null;
};

const GLOBAL_TABLES = new Set(["clinicas", "configuracion_clinica"]);

const db = {
  async list(table, orderCol = "creado_en", asc = false){
    if (missingTables.has(table)) return localStore.get(table);
    let q = sb.from(table).select("*");
    if (!GLOBAL_TABLES.has(table) && activeClinicaId()){
      q = q.eq("clinica_id", activeClinicaId());
    }
    if (orderCol) q = q.order(orderCol, {ascending: asc});
    const { data, error } = await q;
    if (error){
      if (isMissingTableErr(error)){ missingTables.add(table); return localStore.get(table); }
      if (/clinica_id/i.test(error.message || "")){
        let q2 = sb.from(table).select("*");
        if (orderCol) q2 = q2.order(orderCol, {ascending: asc});
        const r2 = await q2;
        return r2.data || [];
      }
      return [];
    }
    return data || [];
  },
  async insert(table, payload){
    const withTenant = GLOBAL_TABLES.has(table) ? {...payload} : { clinica_id: activeClinicaId(), ...payload };
    if (missingTables.has(table)){
      const row = {id: crypto.randomUUID(), creado_en: new Date().toISOString(), ...withTenant};
      const all = [row, ...localStore.get(table)]; localStore.set(table, all);
      return row;
    }
    let body = {...withTenant};
    for (let i = 0; i < 8; i++){
      const { data, error } = await sb.from(table).insert(body).select().single();
      if (!error) return data;
      if (isMissingTableErr(error)){
        missingTables.add(table);
        const row = {id: crypto.randomUUID(), creado_en: new Date().toISOString(), ...withTenant};
        localStore.set(table, [row, ...localStore.get(table)]);
        return row;
      }
      const badCol = extractMissingCol(error);
      if (badCol && badCol in body){ delete body[badCol]; continue; }
      throw error;
    }
  },
  async update(table, id, payload){
    if (missingTables.has(table)){
      const all = localStore.get(table).map(r => String(r.id) === String(id) ? {...r, ...payload} : r);
      localStore.set(table, all);
      return all.find(r => String(r.id) === String(id));
    }
    let body = {...payload};
    for (let i = 0; i < 8; i++){
      const { data, error } = await sb.from(table).update(body).eq("id", id).select().single();
      if (!error) return data;
      if (isMissingTableErr(error)){
        missingTables.add(table);
        const all = localStore.get(table).map(r => String(r.id) === String(id) ? {...r, ...payload} : r);
        localStore.set(table, all);
        return all.find(r => String(r.id) === String(id));
      }
      const badCol = extractMissingCol(error);
      if (badCol && badCol in body){ delete body[badCol]; continue; }
      throw error;
    }
  },
  async remove(table, id){
    if (missingTables.has(table)){
      localStore.set(table, localStore.get(table).filter(r => String(r.id) !== String(id)));
      return;
    }
    const { error } = await sb.from(table).delete().eq("id", id);
    if (error){
      if (isMissingTableErr(error)){
        missingTables.add(table);
        localStore.set(table, localStore.get(table).filter(r => String(r.id) !== String(id)));
        return;
      }
      throw error;
    }
  }
};
