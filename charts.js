// charts.js — Chart.js helpers
let ndviChart = null, moistChart = null;

function createOrUpdateNDVI(canvasId, series) {
  const labels = (series||[]).map(s => s.date);
  const data = (series||[]).map(s => s.ndvi);
  const ctx = document.getElementById(canvasId).getContext('2d');
  if (!ndviChart) {
    ndviChart = new Chart(ctx, {
      type: 'line',
      data: { labels, datasets: [{ label: 'NDVI', data, borderColor:'#23d18b', backgroundColor:'rgba(35,209,139,0.12)', fill:true }]},
      options: { responsive:true, plugins:{legend:{display:false}}, scales:{y:{min:0,max:1}} }
    });
  } else {
    ndviChart.data.labels = labels; ndviChart.data.datasets[0].data = data; ndviChart.update();
  }
}

function createOrUpdateMoist(canvasId, series) {
  const labels = (series||[]).map(s => s.date);
  const data = (series||[]).map(s => s.sm);
  const ctx = document.getElementById(canvasId).getContext('2d');
  if (!moistChart) {
    moistChart = new Chart(ctx, {
      type: 'line',
      data: { labels, datasets: [{ label: 'Humedad (%)', data, borderColor:'#5aa9ff', backgroundColor:'rgba(90,169,255,0.12)', fill:true }]},
      options: { responsive:true, plugins:{legend:{display:false}}, scales:{y:{min:0,max:100}} }
    });
  } else {
    moistChart.data.labels = labels; moistChart.data.datasets[0].data = data; moistChart.update();
  }
}

window.updateCharts = function(series) {
  createOrUpdateNDVI('ndviChart', series);
  createOrUpdateMoist('moistChart', series);
};
