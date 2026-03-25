export function renderInventory(root, save) {
  let inv = document.getElementById("inventory");
  if (!inv) {
    inv = document.createElement("div");
    inv.id = "inventory";
    inv.className = "panel inv-panel";
    root.appendChild(inv);
  }

  const items = save.player.inventory;

  inv.innerHTML = `
    <h3 class="hud-title">Envanter</h3>
    ${
      items.length === 0
        ? `<div style="color: var(--muted); font-size: 14px;">Henüz eşya yok.</div>`
        : `
          <div class="hud-grid">
            ${items
              .map(
                (item, i) => `
              <div class="hud-row">
                <span>${i + 1}. ${item.name}</span>
                <strong>${item.type === "sellable" ? item.value : "Kullanılabilir"}</strong>
              </div>
            `
              )
              .join("")}
          </div>
        `
    }
  `;
}