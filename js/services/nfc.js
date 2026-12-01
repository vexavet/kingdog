/* ============ SOPORTE LECTOR NFC ACR122U-A9 ============ */
const NFC_BRIDGE_URL = "http://localhost:18923/";
const normalizeNfcUid = raw => String(raw ?? "").trim().toUpperCase().replace(/[^0-9A-F]/g, "");
function getLocalNfcMap(){
  try { return JSON.parse(localStorage.getItem("vx_nfc_map") || "{}"); } catch { return {}; }
}
function saveLocalNfcMap(uid, petId){
  const map = getLocalNfcMap();
  Object.keys(map).forEach(k => { if (map[k] === petId) delete map[k]; });
  if (uid && petId) map[normalizeNfcUid(uid)] = petId;
  localStorage.setItem("vx_nfc_map", JSON.stringify(map));
}
function getPetNfcUid(m){
  if (!m) return "";
  if (m.nfc_uid) return normalizeNfcUid(m.nfc_uid);
  const map = getLocalNfcMap();
  const found = Object.entries(map).find(([, pid]) => String(pid) === String(m.id));
  return found ? found[0] : "";
}

const nfcState = {
  connected: false,
  reader: "",
  initialized: false,
  lastSeq: 0,
  lastUid: "",
  lastError: "",
  polling: false
};

function updateNfcIndicators(){
  document.querySelectorAll("[data-nfc-status]").forEach(el => {
    el.classList.toggle("on", nfcState.connected);
    const lbl = el.querySelector("[data-nfc-label]");
    if (lbl){
      lbl.textContent = nfcState.connected
        ? (nfcState.reader ? "NFC Activo" : "Puente NFC · Sin lector")
        : "Conectar NFC";
    }
  });
}

function downloadNfcBridgeScript(){
  const batContent = [
    '@echo off',
    'chcp 65001 >nul',
    'title VEXAVET - Lector NFC ACR122U-A9',
    'color 0B',
    'echo ====================================================',
    'echo   VEXAVET - Puente Lector NFC ACR122U-A9 (Windows)',
    'echo ====================================================',
    'echo Iniciando servicio local en http://localhost:18923 ...',
    'set "BAT_PATH=%~f0"',
    'powershell -NoProfile -ExecutionPolicy Bypass -Command "$code = [System.IO.File]::ReadAllText($env:BAT_PATH, [System.Text.Encoding]::UTF8) -split (\'#__PS_\' + \'START__\'); Invoke-Expression $code[1]"',
    'pause',
    'exit /b',
    '',
    '#__PS_START__',
    'Add-Type -TypeDefinition @"',
    'using System;',
    'using System.Runtime.InteropServices;',
    'public class PcScReader {',
    '    [StructLayout(LayoutKind.Sequential)]',
    '    public struct SCARD_IO_REQUEST { public uint dwProtocol; public uint cbPciLength; }',
    '    [DllImport("winscard.dll")] public static extern uint SCardEstablishContext(uint dwScope, IntPtr pvReserved1, IntPtr pvReserved2, out IntPtr phContext);',
    '    [DllImport("winscard.dll")] public static extern uint SCardReleaseContext(IntPtr hContext);',
    '    [DllImport("winscard.dll", CharSet = CharSet.Unicode)] public static extern uint SCardListReaders(IntPtr hContext, string mszGroups, char[] mszReaders, ref uint pcchReaders);',
    '    [DllImport("winscard.dll", CharSet = CharSet.Unicode)] public static extern uint SCardConnect(IntPtr hContext, string szReader, uint dwShareMode, uint dwPreferredProtocols, out IntPtr phCard, out uint pdwActiveProtocol);',
    '    [DllImport("winscard.dll")] public static extern uint SCardDisconnect(IntPtr hCard, uint dwDisposition);',
    '    [DllImport("winscard.dll")] public static extern uint SCardTransmit(IntPtr hCard, ref SCARD_IO_REQUEST pioSendPci, byte[] pbSendBuffer, uint cbSendLength, IntPtr pioRecvPci, byte[] pbRecvBuffer, ref uint pcbRecvLength);',
    '    public static string GetFirstReader(IntPtr ctx) {',
    '        uint len = 0; uint ret = SCardListReaders(ctx, null, null, ref len);',
    '        if (ret != 0 || len <= 2) return null;',
    '        char[] buf = new char[len]; ret = SCardListReaders(ctx, null, buf, ref len);',
    '        if (ret != 0) return null;',
    '        string[] parts = (new string(buf)).Split(new char[] { \'\\0\' }, StringSplitOptions.RemoveEmptyEntries);',
    '        return parts.Length > 0 ? parts[0] : null;',
    '    }',
    '    public static string ReadCardUid(IntPtr ctx, string reader) {',
    '        IntPtr card; uint proto;',
    '        if (SCardConnect(ctx, reader, 2, 3, out card, out proto) != 0) return null;',
    '        try {',
    '            SCARD_IO_REQUEST pci = new SCARD_IO_REQUEST(); pci.dwProtocol = proto; pci.cbPciLength = (uint)Marshal.SizeOf(typeof(SCARD_IO_REQUEST));',
    '            byte[] cmd = new byte[] { 0xFF, 0xCA, 0x00, 0x00, 0x00 }; byte[] recv = new byte[258]; uint recvLen = (uint)recv.Length;',
    '            uint ret = SCardTransmit(card, ref pci, cmd, (uint)cmd.Length, IntPtr.Zero, recv, ref recvLen);',
    '            if (ret == 0 && recvLen >= 2 && recv[recvLen - 2] == 0x90 && recv[recvLen - 1] == 0x00) {',
    '                return BitConverter.ToString(recv, 0, (int)recvLen - 2).Replace("-", "");',
    '            }',
    '            return null;',
    '        } finally { SCardDisconnect(card, 0); }',
    '    }',
    '}',
    '"@',
    '$ctx = [IntPtr]::Zero',
    '[PcScReader]::SCardEstablishContext(0, [IntPtr]::Zero, [IntPtr]::Zero, [ref]$ctx) | Out-Null',
    '$listener = New-Object System.Net.HttpListener',
    '$listener.Prefixes.Add("http://localhost:18923/")',
    '$listener.Start()',
    'Write-Host "Servidor NFC escuchando correctamente. Puedes minimizar esta ventana." -ForegroundColor Green',
    '$lastUid = ""; $scanSeq = 0; $cardPresent = $false; $lastReader = ""; $browserLinked = $false; $pending = $null',
    'try {',
    '    while ($listener.IsListening) {',
    '        $reader = [PcScReader]::GetFirstReader($ctx)',
    '        if ($reader -ne $lastReader) {',
    '            $lastReader = $reader',
    '            if ($reader) { Write-Host "[OK] Lector detectado: $reader" -ForegroundColor Cyan }',
    '            else { Write-Host "[!] Esperando conexion del lector ACR122U..." -ForegroundColor Yellow }',
    '        }',
    '        if ($reader) {',
    '            $uid = [PcScReader]::ReadCardUid($ctx, $reader)',
    '            if ($uid) {',
    '                if (-not $cardPresent) {',
    '                    $cardPresent = $true; $lastUid = $uid; $scanSeq++',
    '                    $hora = (Get-Date).ToString("HH:mm:ss")',
    '                    Write-Host "[$hora] Tarjeta NFC leida -> UID: $uid" -ForegroundColor Green',
    '                    try { [Console]::Beep(1400, 90) } catch {}',
    '                }',
    '            } else { $cardPresent = $false }',
    '        }',
    '        $waitMs = 100',
    '        while ($true) {',
    '            if ($null -eq $pending) { $pending = $listener.BeginGetContext($null, $null) }',
    '            if (-not $pending.AsyncWaitHandle.WaitOne($waitMs)) { break }',
    '            $waitMs = 0',
    '            $context = $listener.EndGetContext($pending); $pending = $null',
    '            $req = $context.Request; $res = $context.Response',
    '            $origin = $req.Headers["Origin"]',
    '            if ($origin) { $res.Headers.Add("Access-Control-Allow-Origin", $origin); $res.Headers.Add("Vary", "Origin") }',
    '            else { $res.Headers.Add("Access-Control-Allow-Origin", "*") }',
    '            $res.Headers.Add("Access-Control-Allow-Methods", "GET, POST, OPTIONS")',
    '            $res.Headers.Add("Access-Control-Allow-Headers", "*")',
    '            $res.Headers.Add("Access-Control-Allow-Private-Network", "true")',
    '            $res.Headers.Add("Access-Control-Max-Age", "86400")',
    '            if (-not $browserLinked) { $browserLinked = $true; Write-Host "[OK] Navegador VEXAVET conectado al puente NFC." -ForegroundColor Magenta }',
    '            if ($req.HttpMethod -eq "OPTIONS") { $res.StatusCode = 204; $res.Close() }',
    '            else {',
    '                $json = @{ ok = $true; reader = [string]$reader; uid = $lastUid; seq = $scanSeq } | ConvertTo-Json -Compress',
    '                $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)',
    '                $res.ContentType = "application/json; charset=utf-8"',
    '                $res.ContentLength64 = $bytes.Length',
    '                $res.OutputStream.Write($bytes, 0, $bytes.Length)',
    '                $res.Close()',
    '            }',
    '        }',
    '    }',
    '} finally { $listener.Stop(); if ($ctx -ne [IntPtr]::Zero) { [PcScReader]::SCardReleaseContext($ctx) | Out-Null } }'
  ].join("\r\n");

  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([batContent], { type: "application/bat" }));
  a.download = "VEXAVET_Lector_NFC.bat";
  a.click();
  toast("Descargado VEXAVET_Lector_NFC.bat. Haz doble clic sobre él en Windows.");
}

function openNfcSetupModal(){
  openModal({
    title: "Lector NFC USB (ACR122U-A9)",
    size: "wide",
    bodyHTML: `
      <div style="display:grid;gap:14px">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border-radius:10px;background:${nfcState.connected?"#dcfce7":"#f8fafc"};border:1px solid ${nfcState.connected?"#86efac":"#e2e8f0"}">
          <div>
            <strong>Estado actual: ${nfcState.connected ? "Conectado a VEXAVET" : "Esperando puente local en Windows"}</strong>
            <div style="font-size:.82rem;color:#475569">${nfcState.reader ? `Lector: ${esc(nfcState.reader)}` : "Conecta el ACR122U-A9 por USB y ejecuta el puente en Windows."}</div>
          </div>
          <span class="badge ${nfcState.connected?"b-ok":"b-warn"}">${nfcState.connected ? "En línea" : "Sin conexión"}</span>
        </div>

        ${!nfcState.connected ? `<div style="padding:10px 12px;background:#fef3c7;border:1px solid #fde68a;border-radius:8px;font-size:.82rem;color:#92400e">
          Si el archivo <code>.bat</code> ya está abierto en Windows y aquí sigue en "Sin conexión", verifica si tu navegador bloquea conexiones locales (por ejemplo, desactiva <em>Brave Shields</em> para este sitio o permite el acceso a red local en Chrome/Edge).
        </div>` : ""}

        <div style="font-size:.9rem;line-height:1.55">
          <p style="margin:0 0 8px"><strong>¿Cómo conectar tu ACR122U-A9 en 2 pasos?</strong></p>
          <ol style="margin:0;padding-left:20px;display:grid;gap:6px">
            <li>Descarga el archivo puente nativo para Windows:<br>
              <button type="button" class="btn pri sm" style="margin-top:6px" onclick="downloadNfcBridgeScript()"><i data-lucide="download"></i> Descargar VEXAVET_Lector_NFC.bat</button>
            </li>
            <li>Haz <strong>doble clic</strong> sobre <code>VEXAVET_Lector_NFC.bat</code> y déjalo minimizado mientras usas la computadora. El indicador superior cambiará automáticamente a <strong>NFC Activo</strong>.</li>
          </ol>
        </div>

        <div style="padding:12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;font-size:.83rem;color:#475569">
          <strong>Comportamiento automático al acercar una tarjeta:</strong>
          <ul style="margin:6px 0 0;padding-left:18px">
            <li><strong>Con sesión iniciada:</strong> abre directamente la <em>Historia Clínica completa</em> de la mascota (o permite vincular la tarjeta si aún es nueva).</li>
            <li><strong>Sin sesión iniciada:</strong> abre directamente el <em>Carnet Digital Público</em> de la mascota.</li>
          </ul>
        </div>
      </div>
    `
  });
}

async function resolvePetIdByNfc(uid){
  const norm = normalizeNfcUid(uid);
  if (!norm) return null;

  if (perfil && state.mascotas.length){
    const localPet = state.mascotas.find(m => getPetNfcUid(m) === norm);
    if (localPet) return localPet.id;
  }

  try {
    const { data, error } = await sb.rpc("mascota_por_nfc", { p_uid: norm });
    if (!error && data) return data;
  } catch {}

  try {
    const { data } = await sb.from("mascotas").select("id").eq("nfc_uid", norm).maybeSingle();
    if (data?.id) return data.id;
  } catch {}

  return getLocalNfcMap()[norm] || null;
}

async function handleNfcScan(rawUid){
  const uid = normalizeNfcUid(rawUid);
  if (!uid) return;

  const modalInput = $("pm-nfc-uid");
  if (modalInput && $("dlg-saas")?.open){
    const editingId = modalInput.dataset.petId || "";
    const ownerPet = state.mascotas.find(m => getPetNfcUid(m) === uid && String(m.id) !== String(editingId));
    if (ownerPet){
      toast(`Esta tarjeta ya pertenece a ${ownerPet.nombre}. Cada tarjeta es única por mascota.`, true);
      return;
    }
    modalInput.value = uid;
    const box = modalInput.closest(".full");
    if (box){
      box.style.background = "#f0fdf4";
      box.style.borderColor = "#16a34a";
    }
    toast(`Tarjeta leída (${uid}). Pulsa "Guardar Paciente" para confirmar.`);
    return;
  }

  if (perfil){
    let pet = state.mascotas.find(m => getPetNfcUid(m) === uid);
    if (!pet){
      const petId = await resolvePetIdByNfc(uid);
      if (petId) pet = state.mascotas.find(m => String(m.id) === String(petId));
    }

    if (pet){
      closeModal();
      toast(`Tarjeta NFC · Abriendo historia clínica de ${pet.nombre}`);
      navTo("historia", pet.id);
      return;
    }

    openModal({
      title: "Tarjeta NFC Nueva Detectada",
      bodyHTML: `
        <div style="display:grid;gap:12px">
          <p style="margin:0">Se leyó la tarjeta NFC con código único <span class="badge b-teal">${esc(uid)}</span>, pero todavía no está asociada a ninguna mascota.</p>
          <div>
            <label>Asignar rápidamente a una mascota existente:</label>
            <select id="nfc-assign-pet">
              <option value="">Seleccionar mascota…</option>
              ${state.mascotas.map(m => `<option value="${m.id}">${esc(m.nombre)} (${esc(m.duenio_nombre || "Sin dueño")})</option>`).join("")}
            </select>
          </div>
        </div>
      `,
      footHTML: `
        <button type="button" class="btn" onclick="closeModal()">Cancelar</button>
        <button type="button" class="btn sec" onclick="closeModal();openMascotaModal(null,'${uid}')">Nueva Mascota</button>
        <button type="button" class="btn pri" id="nfc-assign-btn">Vincular Tarjeta</button>
      `
    });
    $("nfc-assign-btn").onclick = async () => {
      const pid = $("nfc-assign-pet").value;
      if (!pid) return toast("Selecciona una mascota de la lista.", true);
      saveLocalNfcMap(uid, pid);
      try { await db.update("mascotas", pid, { nfc_uid: uid }); } catch {}
      log("Vinculó tarjeta NFC", "mascotas", uid);
      closeModal();
      await syncAllData();
      toast("Tarjeta NFC vinculada correctamente.");
      navTo("historia", pid);
    };
    return;
  }

  const petId = await resolvePetIdByNfc(uid);
  if (petId){
    cerrarDialogLogin();
    publicId = petId;
    forzarPublico = true;
    try { history.replaceState(null, "", "?m=" + encodeURIComponent(petId)); } catch {}
    toast("Tarjeta NFC detectada · Abriendo carnet público");
    pintarPublico();
  } else {
    toast(`Tarjeta NFC (${uid}) aún no vinculada a ninguna mascota.`, true);
  }
}

function startNfcBridge(){
  if (nfcState.polling) return;
  nfcState.polling = true;

  const poll = async () => {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 2000);
      const res = await fetch(NFC_BRIDGE_URL + "?_t=" + Date.now(), { signal: ctrl.signal });
      clearTimeout(t);
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      const wasConnected = nfcState.connected;
      const oldReader = nfcState.reader;
      nfcState.connected = Boolean(data.ok);
      nfcState.reader = data.reader || "";
      nfcState.lastError = "";

      if (!wasConnected || oldReader !== nfcState.reader) updateNfcIndicators();

      const seq = Number(data.seq || 0);
      if (!nfcState.initialized){
        nfcState.initialized = true;
        nfcState.lastSeq = seq;
        nfcState.lastUid = data.uid || "";
      } else if (seq > nfcState.lastSeq && data.uid){
        nfcState.lastSeq = seq;
        nfcState.lastUid = data.uid;
        handleNfcScan(data.uid);
      }
    } catch (err) {
      nfcState.lastError = err?.message || "Sin conexión";
      if (nfcState.connected){
        nfcState.connected = false;
        nfcState.reader = "";
        updateNfcIndicators();
      }
    } finally {
      setTimeout(poll, 350);
    }
  };

  poll();

  let kBuf = "", kLast = 0;
  document.addEventListener("keydown", e => {
    const tag = (document.activeElement?.tagName || "").toUpperCase();
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    const now = Date.now();
    if (now - kLast > 80) kBuf = "";
    kLast = now;
    if (e.key === "Enter"){
      const clean = normalizeNfcUid(kBuf);
      kBuf = "";
      if (clean.length >= 8 && clean.length <= 20) handleNfcScan(clean);
    } else if (/^[0-9a-fA-F:]$/.test(e.key)){
      kBuf += e.key;
    }
  });
}
