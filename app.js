/* ============================================================
   app.js — NASA Farm Navigators
   ------------------------------------------------------------
   - Inicializa el mapa con Leaflet y controles de dibujo.
   - Permite al usuario trazar polígonos de zonas agrícolas.
   - Consulta NASA_API (local/simulada) para obtener datos NDVI,
     humedad del suelo y cultivo asociado.
   - Actualiza en tiempo real la interfaz lateral con métricas.
   - Se integra con Charts.js, gamification.js y tractor.js.
   ============================================================ */

// Helpers globales
const $  = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);

// Estado global de la aplicación
const STATE = {
  zones: {},     // zonas dibujadas
  selected: null // id de zona activa
};

// ====================== MAPA ===========================
const map = L.map("mapContainer", {
  zoomControl: true,
  minZoom: 2,
  maxZoom: 19
}).setView([2.44, -76.61], 12); // Default: Popayán

// Capa base (OpenStreetMap)
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

// Grupo donde se almacenan los polígonos creados
const drawn = new L.FeatureGroup();
map.addLayer(drawn);

// Control de dibujo
const drawControl = new L.Control.Draw({
  draw: {
    polygon: {
      allowIntersection: false,
      showArea: true,
      shapeOptions: { color: "#64ffda" } // color NASA accent
    },
    rectangle: true,
    circle: false,
    marker: false,
    polyline: false,
    circlemarker: false
  },
  edit: {
    featureGroup: drawn,
    remove: true
  }
});
map.addControl(drawControl);

// =================== EVENTO: CREAR POLÍGONO ==================
map.on(L.Draw.Event.CREATED, async (e) => {
  try {
    const layer = e.layer;
    drawn.addLayer(layer);

    const id = "Z" + (Object.keys(STATE.zones).length + 1);
    const center = layer.getBounds().getCenter();

    // Mensaje temporal mientras carga
    $("#zoneId").textContent = "Analizando...";
    $("#zoneCrop").textContent = "...";
    $("#zoneNDVI").textContent = "...";
    $("#zoneMoist").textContent = "...";

    // Petición de datos (NASA_API)
    const payload = await NASA_API.fetchZone(center.lat, center.lng);

    // Normalizar datos
    const zone = {
      id,
      geo: layer.toGeoJSON(),
      center: { lat: center.lat, lng: center.lng },
      crop: payload.crop || "maíz",
      avg_ndvi: payload.avg_ndvi ?? null,
      avg_sm: payload.avg_sm ?? null,
      series: payload.series || []
    };
    STATE.zones[id] = zone;

    // Estilo del polígono
    if (layer.setStyle) {
      layer.setStyle({ color: "#64ffda", weight: 2, fillOpacity: 0.2 });
    }

    // Seleccionar zona en UI
    selectZone(id);

    // Gamificación: puntos por análisis
    if (window.GAM && typeof window.GAM.addPoints === "function") {
      window.GAM.addPoints(100, "Zona analizada");
    }

    console.log("Zona creada:", zone);
  } catch (err) {
    console.error("Error al crear zona:", err);
    alert("❌ No fue posible obtener datos para la zona.");
  }
});

// =================== SELECCIÓN DE ZONA ==================
function selectZone(id) {
  const z = STATE.zones[id];
  if (!z) return;
  STATE.selected = id;

  $("#zoneId").textContent = z.id || "—";
  $("#zoneCrop").textContent = z.crop || "—";
  $("#zoneNDVI").textContent =
    z.avg_ndvi != null ? z.avg_ndvi.toFixed(3) : "—";
  $("#zoneMoist").textContent =
    z.avg_sm != null ? z.avg_sm.toFixed(1) + "%" : "—";

  // Actualizar gráficas
  if (window.updateCharts) {
    updateCharts(z.series || []);
  }

  // Centrar mapa
  if (z.center) {
    map.panTo([z.center.lat, z.center.lng]);
  }
}

// ================== BOTONES SUPERIORES ===================
$("#btn3D").addEventListener("click", () => {
  $("#mapContainer").classList.add("hidden");
  $("#threeContainer").classList.remove("hidden");
  if (window.init3D && typeof window.init3D === "function") {
    window.init3D();
  }
});

$("#btnMap").addEventListener("click", () => {
  $("#threeContainer").classList.add("hidden");
  $("#mapContainer").classList.remove("hidden");
});

$("#btnExport").addEventListener("click", () => {
  // Exportar CSV simple
  const rows = [["id", "lat", "lng", "cultivo", "NDVI", "Humedad"]];
  Object.values(STATE.zones).forEach((z) => {
    rows.push([
      z.id,
      z.center.lat,
      z.center.lng,
      z.crop,
      z.avg_ndvi,
      z.avg_sm
    ]);
  });
  const csv = rows
    .map((r) =>
      r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")
    )
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "zones_report.csv";
  a.click();
  URL.revokeObjectURL(url);
});

// =================== EXPOSICIÓN GLOBAL ====================
window.STATE = STATE;
window.selectZone = selectZone;
