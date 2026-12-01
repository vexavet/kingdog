/* ============ CONFIGURACIÓN SUPABASE (el mapa usa Leaflet + OpenStreetMap, sin API key) ============ */
const SUPABASE_URL = "https://ygszxwuyausdpmpejpwu.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inlnc3p4d3V5YXVzZHBtcGVqcHd1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTA4NTU3MzAsImV4cCI6MjEwNjQzMTczMH0.F4QkVCP_kbiOLGFr0UzaLQrsBbgGVF-7e6mL3tNcC90";
const ROL_SUPER = "super_admin", ROL_ADMIN = "administrador", ROL_VET = "veterinario";
const DEFAULT_CLINICA_ID = "11111111-1111-1111-1111-111111111111";
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
const BUCKET = "fotos-mascotas";
