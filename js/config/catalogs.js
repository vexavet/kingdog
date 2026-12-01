/* ============ CATÁLOGOS DE SERVICIOS, ESPECIES Y REGIÓN ============ */
const DEFAULT_VET_SERVICES = [
  "Consulta general",
  "Vacunación",
  "Cirugía",
  "Peluquería/Grooming",
  "Urgencias 24h",
  "Atención a domicilio",
  "Laboratorio",
  "Desparasitación",
  "Imagenología / Ecografía"
];

const DEFAULT_VET_SPECIES = [
  "Canino",
  "Felino",
  "Ave",
  "Conejo",
  "Roedor",
  "Reptil",
  "Exótico"
];

const REGIONAL_OPTIONS = [
  { code: "es_EC", label: "Español (Ecuador)", moneda: "USD" },
  { code: "es_CO", label: "Español (Colombia)", moneda: "COP" },
  { code: "es_PE", label: "Español (Perú)", moneda: "PEN" },
  { code: "es_MX", label: "Español (México)", moneda: "MXN" },
  { code: "es_CL", label: "Español (Chile)", moneda: "CLP" },
  { code: "es_AR", label: "Español (Argentina)", moneda: "ARS" },
  { code: "es_ES", label: "Español (España)", moneda: "EUR" },
  { code: "en_US", label: "English (United States)", moneda: "USD" }
];

const CURRENCY_OPTIONS = [
  { iso: "", label: "Selecciona un código ISO 4217", symbol: "$" },
  { iso: "USD", label: "USD - Dólar estadounidense ($)", symbol: "$" },
  { iso: "COP", label: "COP - Peso colombiano ($)", symbol: "$" },
  { iso: "PEN", label: "PEN - Sol peruano (S/)", symbol: "S/" },
  { iso: "MXN", label: "MXN - Peso mexicano ($)", symbol: "$" },
  { iso: "CLP", label: "CLP - Peso chileno ($)", symbol: "$" },
  { iso: "ARS", label: "ARS - Peso argentino ($)", symbol: "$" },
  { iso: "EUR", label: "EUR - Euro (€)", symbol: "€" }
];

const TIMEZONE_OPTIONS = [
  "(GMT-05:00) America/Guayaquil",
  "(GMT-05:00) America/Bogota",
  "(GMT-05:00) America/Lima",
  "(GMT-06:00) America/Mexico_City",
  "(GMT-04:00) America/Santiago",
  "(GMT-03:00) America/Argentina/Buenos_Aires",
  "(GMT+01:00) Europe/Madrid"
];
