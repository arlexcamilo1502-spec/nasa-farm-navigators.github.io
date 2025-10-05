// nasa_api.js — intenta local sample, luego backend (comentado) y si no, genera simulación
window.NASA_API = (function () {

  async function fetchLocalSample() {
    try {
      const r = await fetch("assets/datasets/glam_sample.json");
      if (!r.ok) throw new Error("no local sample");
      return await r.json();
    } catch (e) {
      console.warn("Local sample not available:", e);
      return null;
    }
  }

  function makeSimulatedSeries() {
    const series = [];
    for (let i = 11; i >= 0; i--) {
      const date = new Date(Date.now() - i * 24 * 3600 * 1000).toISOString().slice(0, 10);
      const ndvi = +(0.40 + Math.random() * 0.25).toFixed(3);
      const sm = +(20 + Math.random() * 40).toFixed(1);
      series.push({ date, ndvi, sm });
    }
    return series;
  }

  function summaryFromSeries(series) {
    if (!series || !series.length) return { avg_ndvi: null, avg_sm: null };
    const avg_ndvi = +(series.reduce((s, o) => s + o.ndvi, 0) / series.length).toFixed(3);
    const avg_sm = +(series.reduce((s, o) => s + o.sm, 0) / series.length).toFixed(1);
    return { avg_ndvi, avg_sm };
  }

  return {
    // lat, lon se usan si quieres integrar backend real
    async fetchZone(lat, lon) {
      // 1) sample local
      const local = await fetchLocalSample();
      if (local && local.series && local.series.length) {
        const sums = summaryFromSeries(local.series);
        return { crop: local.crop || "maiz", avg_ndvi: sums.avg_ndvi, avg_sm: sums.avg_sm, series: local.series };
      }

      // 2) intentar backend real (descomenta y configura si tienes)
      try {
        // const res = await fetch(`/api/nasa/zone?lat=${lat}&lon=${lon}`);
        // if (res.ok) return await res.json();
      } catch (e) {
        console.warn("Remote fetch failed", e);
      }

      // 3) fallback simulado
      const series = makeSimulatedSeries();
      const sums = summaryFromSeries(series);
      return { crop: "maiz", avg_ndvi: sums.avg_ndvi, avg_sm: sums.avg_sm, series };
    }
  };
})();
