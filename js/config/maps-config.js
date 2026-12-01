/* Proveedor de teselas del mapa (Leaflet).
   "esri" (por defecto): sin API key, funciona en local y en vistas previas.
   "osm": servidores públicos de OpenStreetMap; devuelven 403 si la petición no trae Referer
          (p. ej. al abrir el archivo con file://) o no cumple su política de uso. Ideal si la app está en un dominio HTTPS.
   "carto": CARTO Voyager (datos de OSM). Desde 2026 EXIGE una API key gratuita: https://carto.com/basemaps/apikey
          Pégala en MAP_CARTO_API_KEY; sin ella las teselas salen con la marca "API KEY REQUIRED".
   Para producción comercial conviene un proveedor con plan propio (MapTiler, Stadia, etc.): añade una entrada más. */
const MAP_TILE_PROVIDER = "maptiler";   // "maptiler" | "esri" | "osm" | "carto"
const MAP_MAPTILER_API_KEY = "yt3FCNtI8K622kB86nGS";        // MapTiler (estilo más parecido a Google Maps): clave gratis en https://cloud.maptiler.com/account/keys/
const MAP_MAPTILER_STYLE = "openstreetmap"; // otros: "basic-v2", "bright-v2", "openstreetmap"
const MAP_CARTO_API_KEY = "";
const MAP_SATELLITE = {
  imagery: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  labels: "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
  attribution: 'Tiles &copy; <a href="https://www.esri.com" target="_blank" rel="noopener">Esri</a> &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community'
};
const MAP_TILE_PROVIDERS = {
  maptiler: {
    url: "https://api.maptiler.com/maps/" + MAP_MAPTILER_STYLE + "/256/{z}/{x}/{y}.png?key=" + encodeURIComponent(MAP_MAPTILER_API_KEY),
    maxZoom: 22,
    attribution: '<a href="https://www.maptiler.com/copyright/" target="_blank" rel="noopener">&copy; MapTiler</a> <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">&copy; OpenStreetMap contributors</a>'
  },
  esri: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
    maxZoom: 19,
    attribution: 'Tiles &copy; <a href="https://www.esri.com" target="_blank" rel="noopener">Esri</a> &mdash; Source: Esri, DeLorme, NAVTEQ, USGS, TomTom, OpenStreetMap contributors'
  },
  osm: {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
  },
  carto: {
    url: "https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=" + encodeURIComponent(MAP_CARTO_API_KEY),
    maxZoom: 20,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a>'
  }
};
