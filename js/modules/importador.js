/* ============ 16. IMPORTADOR MASIVO EXCEL / CSV ============ */
let parsedImportRows = [];
function viewImportador(){
  $("workspace").innerHTML = `
    <div class="page-head">
      <div>
        <h1 class="page-title">Importador Masivo (Excel / CSV)</h1>
        <p class="page-sub">Migra tus pacientes, propietarios o inventario desde archivos .xlsx, .xls o .csv</p>
      </div>
      <button class="btn" onclick="descargarPlantillaImport()"><i data-lucide="download"></i> Descargar Plantilla Excel</button>
    </div>

    <div class="card">
      <div class="card-body" style="display:grid;gap:14px">
        <div class="form-grid">
          <div>
            <label>1. Tipo de Datos a Importar</label>
            <select id="imp-type">
              <option value="mascotas">Mascotas y Propietarios</option>
              <option value="productos">Productos de Inventario</option>
            </select>
          </div>
          <div>
            <label>2. Seleccionar Archivo (.xlsx, .csv)</label>
            <input type="file" id="imp-file" accept=".xlsx,.xls,.csv">
          </div>
        </div>
        <div id="imp-preview"></div>
      </div>
    </div>
  `;

  $("imp-file").onchange = async e => {
    const f = e.target.files[0];
    if (!f) return;
    const buf = await f.arrayBuffer();
    const wb = XLSX.read(buf);
    const sheet = wb.Sheets[wb.SheetNames[0]];
    parsedImportRows = XLSX.utils.sheet_to_json(sheet);
    if (!parsedImportRows.length){
      $("imp-preview").innerHTML = `<p class="err">El archivo está vacío.</p>`;
      return;
    }
    const cols = Object.keys(parsedImportRows[0]);
    $("imp-preview").innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <strong>Vista previa: ${parsedImportRows.length} filas detectadas</strong>
        <button class="btn pri" id="imp-run"><i data-lucide="upload"></i> Confirmar e Importar Todo</button>
      </div>
      <div class="tbl-wrap" style="max-height:280px"><table class="saas-tbl">
        <thead><tr>${cols.map(c=>`<th>${esc(c)}</th>`).join("")}</tr></thead>
        <tbody>${parsedImportRows.slice(0,8).map(r=>`<tr>${cols.map(c=>`<td>${esc(r[c])}</td>`).join("")}</tr>`).join("")}</tbody>
      </table></div>
    `;
    icons();
    $("imp-run").onclick = async () => {
      const type = $("imp-type").value;
      $("imp-run").disabled = true;
      let okCount = 0;
      for (const r of parsedImportRows){
        if (type === "mascotas" && (r.nombre || r.Nombre)){
          await db.insert("mascotas", {
            nombre: String(r.nombre || r.Nombre).trim(),
            especie: String(r.especie || r.Especie || "Canino").trim(),
            raza: String(r.raza || r.Raza || "").trim(),
            sexo: String(r.sexo || r.Sexo || "Macho").trim(),
            duenio_nombre: String(r.duenio_nombre || r.Propietario || "").trim(),
            duenio_telefono: String(r.duenio_telefono || r.Telefono || "").trim(),
            vacunas_al_dia: true
          });
          okCount++;
        } else if (type === "productos" && (r.nombre || r.Nombre)){
          await db.insert("productos", {
            codigo: String(r.codigo || r.Codigo || "").trim(),
            nombre: String(r.nombre || r.Nombre).trim(),
            categoria: String(r.categoria || r.Categoria || "Medicamento").trim(),
            precio_compra: Number(r.precio_compra || r.Costo || 0),
            precio_venta: Number(r.precio_venta || r.Precio || 0),
            existencias: Number(r.existencias || r.Stock || 0),
            stock_minimo: 5
          });
          okCount++;
        }
      }
      await syncAllData();
      toast(`¡Importación completada! ${okCount} registros añadidos.`);
      navTo(type);
    };
  };
}

function descargarPlantillaImport(){
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([
    { nombre: "Rocky", especie: "Canino", raza: "Labrador", sexo: "Macho", duenio_nombre: "Carlos Pérez", duenio_telefono: "+593991234567" }
  ]), "Mascotas");
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet([
    { codigo: "MED-101", nombre: "Amoxicilina 250mg", categoria: "Medicamento", precio_compra: 4.5, precio_venta: 9.0, existencias: 25 }
  ]), "Productos");
  XLSX.writeFile(wb, "Plantilla_Importacion_VEXAVET.xlsx");
}
