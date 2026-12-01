/* ============ LISTA DE PAÍSES PARA SELECTOR DE TELÉFONO ============ */
const COUNTRY_CODES = [
  { name: "Ecuador", dial: "+593", flag: "🇪🇨" },
  { name: "Afghanistan", dial: "+93", flag: "🇦🇫" },
  { name: "Åland Islands", dial: "+358", flag: "🇦🇽" },
  { name: "Albania", dial: "+355", flag: "🇦🇱" },
  { name: "Algeria", dial: "+213", flag: "🇩🇿" },
  { name: "Argentina", dial: "+54", flag: "🇦🇷" },
  { name: "Australia", dial: "+61", flag: "🇦🇺" },
  { name: "Bolivia", dial: "+591", flag: "🇧🇴" },
  { name: "Brasil", dial: "+55", flag: "🇧🇷" },
  { name: "Canadá", dial: "+1", flag: "🇨🇦" },
  { name: "Chile", dial: "+56", flag: "🇨🇱" },
  { name: "Colombia", dial: "+57", flag: "🇨🇴" },
  { name: "Costa Rica", dial: "+506", flag: "🇨🇷" },
  { name: "Cuba", dial: "+53", flag: "🇨🇺" },
  { name: "El Salvador", dial: "+503", flag: "🇸🇻" },
  { name: "España", dial: "+34", flag: "🇪🇸" },
  { name: "Estados Unidos", dial: "+1", flag: "🇺🇸" },
  { name: "Francia", dial: "+33", flag: "🇫🇷" },
  { name: "Guatemala", dial: "+502", flag: "🇬🇹" },
  { name: "Honduras", dial: "+504", flag: "🇭🇳" },
  { name: "Italia", dial: "+39", flag: "🇮🇹" },
  { name: "México", dial: "+52", flag: "🇲🇽" },
  { name: "Nicaragua", dial: "+505", flag: "🇳🇮" },
  { name: "Panamá", dial: "+507", flag: "🇵🇦" },
  { name: "Paraguay", dial: "+595", flag: "🇵🇾" },
  { name: "Perú", dial: "+51", flag: "🇵🇪" },
  { name: "Portugal", dial: "+351", flag: "🇵🇹" },
  { name: "Reino Unido", dial: "+44", flag: "🇬🇧" },
  { name: "República Dominicana", dial: "+1809", flag: "🇩🇴" },
  { name: "Uruguay", dial: "+598", flag: "🇺🇾" },
  { name: "Venezuela", dial: "+58", flag: "🇻🇪" }
];

function detectCountryFromPhone(phoneVal){
  const clean = String(phoneVal || "").trim();
  if (!clean) return COUNTRY_CODES[0];
  const sorted = [...COUNTRY_CODES].sort((a, b) => b.dial.length - a.dial.length);
  return sorted.find(c => clean.startsWith(c.dial)) || COUNTRY_CODES[0];
}

function buildPhoneIntlHTML(prefix, currentPhone = "", disabled = false){
  const curCountry = detectCountryFromPhone(currentPhone);
  const disAttr = disabled ? "disabled" : "";
  return `
    <div class="phone-intl-wrap" id="${prefix}-phone-wrap">
      <div class="phone-intl-box">
        <button type="button" class="phone-flag-btn" id="${prefix}-flag-btn" ${disAttr} title="Seleccionar código de país">
          <span id="${prefix}-flag-icon">${curCountry.flag}</span>
          <span style="font-size:.65rem;color:#64748b">▾</span>
        </button>
        <input type="tel" name="telefono" id="${prefix}-phone-input" value="${esc(currentPhone || curCountry.dial)}" placeholder="+593999999999" ${disAttr}>
      </div>
      <div class="phone-dropdown" id="${prefix}-phone-dd" hidden>
        <div class="phone-search-box">
          <input type="text" id="${prefix}-phone-search" placeholder="Buscar país o código (+593, +57...)" autocomplete="off">
        </div>
        <div class="phone-list" id="${prefix}-phone-list">
          ${COUNTRY_CODES.map(c => `
            <button type="button" class="phone-opt ${c.dial===curCountry.dial && c.name===curCountry.name ? "active" : ""}" data-dial="${esc(c.dial)}" data-flag="${esc(c.flag)}" data-name="${esc(c.name)}">
              <span style="font-size:1.1rem">${c.flag}</span>
              <span>${esc(c.name)}</span>
              <span class="p-dial">${esc(c.dial)}</span>
            </button>
          `).join("")}
        </div>
      </div>
    </div>
  `;
}

function initPhoneIntlWidget(prefix){
  const wrap = $(`${prefix}-phone-wrap`);
  const btn = $(`${prefix}-flag-btn`);
  const dd = $(`${prefix}-phone-dd`);
  const search = $(`${prefix}-phone-search`);
  const list = $(`${prefix}-phone-list`);
  const input = $(`${prefix}-phone-input`);
  const flagIcon = $(`${prefix}-flag-icon`);
  if (!wrap || !btn || !dd || !input) return;

  btn.onclick = e => {
    e.stopPropagation();
    if (btn.disabled) return;
    const willOpen = dd.hidden;
    dd.hidden = !willOpen;
    if (willOpen && search){
      search.value = "";
      list.querySelectorAll(".phone-opt").forEach(o => o.hidden = false);
      setTimeout(() => search.focus(), 20);
    }
  };

  if (search){
    search.onclick = e => e.stopPropagation();
    search.oninput = e => {
      const q = e.target.value.trim().toLowerCase();
      list.querySelectorAll(".phone-opt").forEach(opt => {
        const txt = (opt.dataset.name + " " + opt.dataset.dial).toLowerCase();
        opt.hidden = !txt.includes(q);
      });
    };
  }

  list.querySelectorAll(".phone-opt").forEach(opt => {
    opt.onclick = e => {
      e.stopPropagation();
      const newDial = opt.dataset.dial;
      const newFlag = opt.dataset.flag;
      flagIcon.textContent = newFlag;
      list.querySelectorAll(".phone-opt").forEach(o => o.classList.remove("active"));
      opt.classList.add("active");

      const currentVal = input.value.trim();
      const sortedDials = [...COUNTRY_CODES].map(c => c.dial).sort((a, b) => b.length - a.length);
      const matchedDial = sortedDials.find(d => currentVal.startsWith(d));
      if (matchedDial){
        input.value = newDial + currentVal.slice(matchedDial.length);
      } else if (currentVal.startsWith("+")){
        input.value = newDial + currentVal.replace(/^\+\d{1,4}/, "");
      } else {
        input.value = newDial + currentVal.replace(/^0+/, "");
      }
      dd.hidden = true;
      input.focus();
    };
  });

  input.oninput = () => {
    const detected = detectCountryFromPhone(input.value);
    if (detected && flagIcon) flagIcon.textContent = detected.flag;
  };

  document.addEventListener("click", e => {
    if (!e.target.closest(`#${prefix}-phone-wrap`) && dd && !dd.hidden){
      dd.hidden = true;
    }
  });
}
