/* ============ CARGADOR DINÁMICO DE LEAFLET (OpenStreetMap) ============ */
let leafletLoadPromise = null;
function loadLeafletSDK(){
  if (window.L && L.map) return Promise.resolve(true);
  if (leafletLoadPromise) return leafletLoadPromise;
  leafletLoadPromise = new Promise(resolve => {
    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.href = "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css";
    css.integrity = "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=";
    css.crossOrigin = "";
    document.head.appendChild(css);
    const sc = document.createElement("script");
    sc.src = "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js";
    sc.integrity = "sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=";
    sc.crossOrigin = "";
    sc.async = true;
    sc.onload = () => resolve(Boolean(window.L && L.map));
    sc.onerror = () => { leafletLoadPromise = null; resolve(false); };
    document.head.appendChild(sc);
  });
  return leafletLoadPromise;
}

function parseCoordsStr(str){
  const parts = String(str || "").split(",").map(s => Number(s.trim()));
  if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1]) && Math.abs(parts[0]) <= 90 && Math.abs(parts[1]) <= 180){
    return { lat: parts[0], lng: parts[1] };
  }
  return { lat: -1.2633707946509414, lng: -80.36605690329509 };
}

function formatRadiusLabel(kmVal){
  const km = Math.max(0.05, Number(kmVal || 5));
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${Number(km.toFixed(2))} km`;
}
