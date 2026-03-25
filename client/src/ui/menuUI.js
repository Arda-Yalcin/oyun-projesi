export function clearUI(root) {
  root.innerHTML = "";
}

export function createModernMenuLayout(root, options = {}) {
  clearUI(root);

  const shell = document.createElement("div");
  shell.className = "menu-shell";

  const bg = document.createElement("div");
  bg.className = "ui-bg";

  const panel = document.createElement("div");
  panel.className = "panel panel-main";

  const left = document.createElement("div");
  left.className = "panel-left";

  const right = document.createElement("div");
  right.className = "panel-right";

  const eyebrow = document.createElement("div");
  eyebrow.className = "eyebrow";
  eyebrow.textContent = options.eyebrow || "3D Hayatta Kalma";

  const title = document.createElement("h1");
  title.className = "hero-title";
  title.innerHTML = options.title || "Hayatta<br>Kal";

  const desc = document.createElement("p");
  desc.className = "hero-desc";
  desc.textContent =
    options.description ||
    "Rastgele oluşan dünyalarda loot topla, düşmanlarla savaş ve hayatta kal.";

  const heroTop = document.createElement("div");
  heroTop.appendChild(eyebrow);
  heroTop.appendChild(title);
  heroTop.appendChild(desc);

  const heroBottom = document.createElement("div");
  const stats = options.stats || [];

  if (stats.length > 0) {
    const heroStats = document.createElement("div");
    heroStats.className = "hero-stats";

    stats.forEach((stat) => {
      const card = document.createElement("div");
      card.className = "stat-card";
      card.innerHTML = `
        <div class="stat-label">${stat.label}</div>
        <div class="stat-value">${stat.value}</div>
      `;
      heroStats.appendChild(card);
    });

    heroBottom.appendChild(heroStats);
  }

  left.appendChild(heroTop);
  left.appendChild(heroBottom);

  const menuTitle = document.createElement("h2");
  menuTitle.className = "menu-title";
  menuTitle.textContent = options.menuTitle || "Menü";

  const menuSubtitle = document.createElement("p");
  menuSubtitle.className = "menu-subtitle";
  menuSubtitle.textContent =
    options.menuSubtitle || "Devam etmek için bir seçenek seç.";

  right.appendChild(menuTitle);
  right.appendChild(menuSubtitle);

  panel.appendChild(left);
  panel.appendChild(right);

  shell.appendChild(bg);
  shell.appendChild(panel);
  root.appendChild(shell);

  return { shell, panel, left, right };
}

export function addModernButton(container, title, description, onClick, opts = {}) {
  const button = document.createElement("button");
  button.className = `menu-button ${opts.primary ? "primary" : ""} ${opts.small ? "small" : ""}`;
  button.onclick = onClick;

  const left = document.createElement("div");
  left.innerHTML = `
    <div class="button-title">${title}</div>
    <div class="button-desc">${description || ""}</div>
  `;

  const arrow = document.createElement("div");
  arrow.className = "button-arrow";
  arrow.textContent = opts.arrowText || "›";

  button.appendChild(left);
  button.appendChild(arrow);
  container.appendChild(button);

  return button;
}

export function addSectionCard(container, title, lines = []) {
  const card = document.createElement("div");
  card.className = "section-card";

  const heading = document.createElement("h3");
  heading.textContent = title;
  card.appendChild(heading);

  lines.forEach((line) => {
    const row = document.createElement("div");
    row.className = "info-line";
    row.innerHTML = `
      <span class="info-key">${line.label}</span>
      <span>${line.value}</span>
    `;
    card.appendChild(row);
  });

  container.appendChild(card);
  return card;
}

export function addTextBlock(container, title, text) {
  const card = document.createElement("div");
  card.className = "section-card";
  card.innerHTML = `
    <h3>${title}</h3>
    <div style="color: var(--muted); font-size: 14px; line-height: 1.7;">${text}</div>
  `;
  container.appendChild(card);
  return card;
}

export function createListGrid(container) {
  const grid = document.createElement("div");
  grid.className = "list-grid";
  container.appendChild(grid);
  return grid;
}