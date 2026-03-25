export function renderHUD(root, save) {
  let hud = document.getElementById("hud");
  if (!hud) {
    hud = document.createElement("div");
    hud.id = "hud";
    hud.className = "panel hud-panel";
    root.appendChild(hud);
  }

  const p = save.player;
  hud.innerHTML = `
    <h3 class="hud-title">Karakter Durumu</h3>
    <div class="hud-grid">
      <div class="hud-row"><span>Can</span><strong>${Math.floor(p.hp)}/${p.maxHp}</strong></div>
      <div class="hud-row"><span>Seviye</span><strong>${p.level}</strong></div>
      <div class="hud-row"><span>XP</span><strong>${p.xp}/${p.xpToNext}</strong></div>
      <div class="hud-row"><span>Stat Puanı</span><strong>${p.statPoints}</strong></div>
    </div>
    <div class="divider"></div>
    <div class="hud-grid">
      <div class="hud-row"><span>Çeviklik</span><strong>${p.stats.ceviklik}</strong></div>
      <div class="hud-row"><span>Güç</span><strong>${p.stats.guc}</strong></div>
      <div class="hud-row"><span>Zeka</span><strong>${p.stats.zeka}</strong></div>
      <div class="hud-row"><span>Gizlilik</span><strong>${p.stats.gizlilik}</strong></div>
    </div>
    <div class="divider"></div>
    <div class="hud-row"><span>Para</span><strong>${p.coins}</strong></div>
    <div style="margin-top: 12px; color: var(--muted); font-size: 12px; line-height: 1.6;">
      WASD hareket · E sandık · F saldırı · ESC menü
    </div>
  `;
}