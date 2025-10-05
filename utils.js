// utils.js — helpers globales
window.$ = (sel) => document.querySelector(sel);
window.$$ = (sel) => Array.from(document.querySelectorAll(sel));

window.sleep = (ms) => new Promise((r) => setTimeout(r, ms));

window.formatNum = (n, dec = 2) =>
  typeof n === "number" ? n.toFixed(dec) : (n === null || n === undefined) ? '—' : String(n);

window.downloadFile = function (filename, content, mime = "text/plain") {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};
