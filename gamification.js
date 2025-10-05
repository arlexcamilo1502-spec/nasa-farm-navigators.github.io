// gamification.js — sistema de misiones, puntos e historial
window.GAM = (function() {
  let points = 0, level = 1;
  const history = [];

  function addPoints(n, reason) {
    points += n;
    const newLevel = Math.floor(points / 500) + 1;
    if (newLevel > level) level = newLevel;
    updateUI();
    history.push({ ts: new Date().toISOString(), points: n, reason });
    console.log(`GAM: +${n} pts — ${reason} (total ${points})`);
  }

  function updateUI() {
    const pts = document.getElementById("points");
    const lvl = document.getElementById("level");
    if (pts) pts.textContent = points;
    if (lvl) lvl.textContent = level;
  }

  function listHistory() { return history.slice().reverse(); }

  // generar misión simple por IA
  function createMission(zone) {
    if (!zone) return null;
    const advice = window.AI_ADVISOR ? AI_ADVISOR.recommend(zone) : "Analizar zona.";
    const id = "M" + (history.length + 1);
    const mission = { id, zone: zone.id, text: advice, done: false, reward: 150 };
    history.push({ ts: new Date().toISOString(), missionCreated: mission });
    return mission;
  }

  return { addPoints, getPoints: () => points, getLevel: () => level, listHistory, createMission };
})();
