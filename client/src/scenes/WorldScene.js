import * as BABYLON from "babylonjs";
import { SCENES, STAT_NAMES } from "../../../shared/constants.js";
import { WorldGenSystem } from "../systems/worldGenSystem.js";
import { PlayerSystem } from "../systems/playerSystem.js";
import { EnemySystem } from "../systems/enemySystem.js";
import { MultiplayerClient } from "../core/multiplayerClient.js";
import { renderHUD } from "../ui/hudUI.js";
import { renderInventory } from "../ui/inventoryUI.js";
import { clearUI } from "../ui/menuUI.js";

export class WorldScene {
  constructor(game) {
    this.game = game;
    this.scene = null;
    this.playerSystem = null;
    this.enemySystem = null;
    this.worldData = null;
    this.multiplayer = null;
    this.remoteMeshes = new Map();
    this.lastNetworkTick = 0;
    this.escPressed = false;
    this.ePressed = false;
    this.menuOpen = false;
  }

  async init() {
    const save = this.game.save;
    const scene = new BABYLON.Scene(this.game.engine);
    this.scene = scene;
    this.game.setScene(scene);

    const light = new BABYLON.HemisphericLight(
      "light",
      new BABYLON.Vector3(0, 1, 0),
      scene
    );
    light.intensity = 1;

    const camera = new BABYLON.ArcRotateCamera(
      "cam",
      Math.PI / 4,
      1.1,
      20,
      new BABYLON.Vector3(0, 1, 0),
      scene
    );

    camera.attachControl(this.game.canvas, true);
    camera.lowerRadiusLimit = 12;
    camera.upperRadiusLimit = 28;
    camera.wheelDeltaPercentage = 0.01;
    camera.panningSensibility = 0;
    camera.inertia = 0.85;
    camera.lowerBetaLimit = 0.6;
    camera.upperBetaLimit = 1.35;

    const worldGen = new WorldGenSystem(scene);
    this.worldData = worldGen.generate(save.seed);

    this.playerSystem = new PlayerSystem(scene, camera, save);
    this.enemySystem = new EnemySystem(scene, save, this.game.levelSystem);
    this.enemySystem.spawnEnemies(this.worldData.enemySpawns);
    await this.initMultiplayer();

    clearUI(this.game.uiRoot);
    renderHUD(this.game.uiRoot, save);
    renderInventory(this.game.uiRoot, save);

    window.addEventListener("keydown", this.onKeyDown);
  }

  openPauseMenu() {
    this.menuOpen = true;

    const existing = document.getElementById("pause-menu");
    if (existing) existing.remove();

    const overlay = document.createElement("div");
    overlay.id = "pause-menu";
    overlay.style.position = "absolute";
    overlay.style.inset = "0";
    overlay.style.display = "flex";
    overlay.style.alignItems = "center";
    overlay.style.justifyContent = "center";
    overlay.style.background = "rgba(0,0,0,0.45)";
    overlay.style.pointerEvents = "auto";
    overlay.style.padding = "20px";

    const panel = document.createElement("div");
    panel.className = "panel";
    panel.style.width = "460px";
    panel.style.maxHeight = "calc(100vh - 40px)";
    panel.style.overflowY = "auto";
    panel.style.padding = "24px";
    panel.style.borderRadius = "22px";

    const title = document.createElement("h2");
    title.textContent = "Dünya Menüsü";
    title.style.marginTop = "0";

    const info = document.createElement("p");
    info.style.color = "var(--muted)";
    info.style.lineHeight = "1.7";
    info.textContent = this.game.save.saved
      ? `Bu dünya kayıtlı. Kayıt adı: ${this.game.save.name}`
      : "Bu dünya henüz kaydedilmedi. Ana menüye dönmeden önce kayıt etmelisin.";

    panel.appendChild(title);
    panel.appendChild(info);

    const saveBtn = document.createElement("button");
    saveBtn.className = "menu-button primary";
    saveBtn.innerHTML = `
      <div>
        <div class="button-title">Kaydet</div>
        <div class="button-desc">Bu dünyayı isim vererek kayıt et.</div>
      </div>
      <div class="button-arrow">💾</div>
    `;
    saveBtn.onclick = () => {
      const currentName =
        this.game.save.saved && this.game.save.name !== "Kaydedilmemis Dunya"
          ? this.game.save.name
          : "";
      const name = prompt("Kayıt adı gir:", currentName);

      if (!name || !name.trim()) {
        alert("Geçerli bir kayıt adı girmelisin.");
        return;
      }

      this.game.saveManager.saveNamedGame(this.game.save, name.trim());
      this.game.saveProfileOnly();
      this.closePauseMenu();
      alert(`Kayıt edildi: ${name.trim()}`);
    };

    panel.appendChild(saveBtn);

    const upgradeTitle = document.createElement("h3");
    upgradeTitle.textContent = "Karakter Geliştirme";
    upgradeTitle.style.marginTop = "18px";
    panel.appendChild(upgradeTitle);

    const upgradeInfo = document.createElement("p");
    upgradeInfo.style.color = "var(--muted)";
    upgradeInfo.style.fontSize = "14px";
    upgradeInfo.style.lineHeight = "1.6";
    upgradeInfo.textContent = `Seviye: ${this.game.save.player.level} • Kullanılabilir puan: ${this.game.save.player.statPoints}`;
    panel.appendChild(upgradeInfo);

    STAT_NAMES.forEach((stat) => {
      const statBtn = document.createElement("button");
      statBtn.className = "menu-button small";
      statBtn.innerHTML = `
        <div>
          <div class="button-title">${stat.toUpperCase()} • ${this.game.save.player.stats[stat]}</div>
          <div class="button-desc">Bu dünya için stat artır.</div>
        </div>
        <div class="button-arrow">+</div>
      `;
      statBtn.onclick = () => {
        const ok = this.game.levelSystem.upgradeStat(this.game.save, stat);
        if (!ok) {
          alert("Yetersiz puan ya da stat en yüksek seviyede.");
          return;
        }

        if (this.game.save.saved) {
          this.game.saveManager.updateExistingSave(this.game.save);
        }

        this.closePauseMenu();
        this.openPauseMenu();
      };
      panel.appendChild(statBtn);
    });

    const menuBtn = document.createElement("button");
    menuBtn.className = "menu-button";
    menuBtn.style.marginTop = "16px";
    menuBtn.innerHTML = `
      <div>
        <div class="button-title">Ana Menüye Dön</div>
        <div class="button-desc">Kayıt edilmemiş dünyadan çıkamazsın.</div>
      </div>
      <div class="button-arrow">⌂</div>
    `;
    menuBtn.onclick = () => {
      if (!this.game.save.saved) {
        alert("Ana menüye dönmeden önce bu dünyayı kaydetmelisin.");
        return;
      }
      this.game.saveManager.updateExistingSave(this.game.save);
      this.game.saveProfileOnly();
      this.closePauseMenu();
      this.game.clearActiveSave();
      this.game.sceneManager.goTo(SCENES.MAIN_MENU);
    };

    const closeBtn = document.createElement("button");
    closeBtn.className = "menu-button small";
    closeBtn.style.marginTop = "12px";
    closeBtn.innerHTML = `
      <div>
        <div class="button-title">Devam Et</div>
        <div class="button-desc">Oyuna geri dön.</div>
      </div>
      <div class="button-arrow">›</div>
    `;
    closeBtn.onclick = () => this.closePauseMenu();

    panel.appendChild(menuBtn);
    panel.appendChild(closeBtn);

    overlay.appendChild(panel);
    this.game.uiRoot.appendChild(overlay);
  }

  closePauseMenu() {
    this.menuOpen = false;
    const existing = document.getElementById("pause-menu");
    if (existing) existing.remove();
  }

  async initMultiplayer() {
    if (!this.game.onlineMode) return;

    this.multiplayer = new MultiplayerClient(this.game.wsUrl);

    try {
      await this.multiplayer.connect({
        roomId: `world_${this.game.save.seed}`,
        name: this.game.save.name || "Oyuncu",
        position: {
          x: this.playerSystem.mesh.position.x,
          y: this.playerSystem.mesh.position.y,
          z: this.playerSystem.mesh.position.z
        },
        rotationY: this.playerSystem.mesh.rotation.y,
        hp: this.game.save.player.hp,
        level: this.game.save.player.level
      });

      this.multiplayer.onSnapshot = (players) => {
        this.syncRemotePlayers(players);
      };
    } catch (error) {
      this.game.onlineMode = false;
      this.multiplayer = null;
      alert("Cevrimici baglanti kurulamadi. Oyun tek oyunculu devam edecek.");
      console.error(error);
    }
  }

  syncRemotePlayers(players) {
    const liveIds = new Set(players.map((p) => p.id));

    for (const [id, mesh] of this.remoteMeshes.entries()) {
      if (!liveIds.has(id)) {
        mesh.dispose();
        this.remoteMeshes.delete(id);
      }
    }

    for (const player of players) {
      let mesh = this.remoteMeshes.get(player.id);

      if (!mesh) {
        mesh = BABYLON.MeshBuilder.CreateCapsule(
          `remote_player_${player.id}`,
          { height: 2, radius: 0.5 },
          this.scene
        );
        const mat = new BABYLON.StandardMaterial(`remote_player_mat_${player.id}`, this.scene);
        mat.diffuseColor = new BABYLON.Color3(0.95, 0.65, 0.2);
        mesh.material = mat;
        this.remoteMeshes.set(player.id, mesh);
      }

      if (player.position) {
        mesh.position.x = player.position.x;
        mesh.position.y = player.position.y;
        mesh.position.z = player.position.z;
      }
      mesh.rotation.y = Number(player.rotationY || 0);
    }
  }

  onKeyDown = (e) => {
    const key = e.key.toLowerCase();

    if (key === "escape" && !this.escPressed) {
      this.escPressed = true;

      if (this.menuOpen) {
        this.closePauseMenu();
      } else {
        this.openPauseMenu();
      }
    }

    if (this.menuOpen) {
      setTimeout(() => {
        if (key === "escape") this.escPressed = false;
      }, 120);
      return;
    }

    if (key === "e" && !this.ePressed) {
      this.ePressed = true;
      const item = this.game.lootSystem.tryOpenChest(
        this.playerSystem.mesh,
        this.worldData.chests
      );

      if (item) {
        this.game.saveProfileOnly();
        if (this.game.save.saved) {
          this.game.saveManager.updateExistingSave(this.game.save);
        }
        alert(`Bulundu: ${item.name}`);
      }
    }

    setTimeout(() => {
      if (key === "escape") this.escPressed = false;
      if (key === "e") this.ePressed = false;
    }, 120);
  };

  update() {
    if (!this.game.save) return;
    if (this.menuOpen) return;

    const now = performance.now();
    this.playerSystem.update();
    this.enemySystem.update(this.playerSystem.mesh, this.game.save);

    if (this.multiplayer && now - this.lastNetworkTick > 100) {
      this.multiplayer.sendState({
        position: {
          x: this.playerSystem.mesh.position.x,
          y: this.playerSystem.mesh.position.y,
          z: this.playerSystem.mesh.position.z
        },
        rotationY: this.playerSystem.mesh.rotation.y,
        hp: this.game.save.player.hp,
        level: this.game.save.player.level
      });
      this.lastNetworkTick = now;
    }

    if (this.playerSystem.canAttack()) {
      this.playerSystem.triggerAttack();
      this.enemySystem.attackNearest(
        this.playerSystem.mesh,
        this.playerSystem.getDamage()
      );

      if (this.game.save.saved) {
        this.game.saveManager.updateExistingSave(this.game.save);
      }
    }

    renderHUD(this.game.uiRoot, this.game.save);
    renderInventory(this.game.uiRoot, this.game.save);

    if (this.game.save.player.hp <= 0) {
      alert("Öldün. Ana menüye dönülüyor.");

      this.game.save.player.hp = this.game.save.player.maxHp;
      this.game.save.player.position = { x: 0, y: 1, z: 0 };

      if (this.game.save.saved) {
        this.game.saveManager.updateExistingSave(this.game.save);
      }

      this.game.clearActiveSave();
      this.game.sceneManager.goTo(SCENES.MAIN_MENU);
    }
  }

  dispose() {
    if (this.multiplayer) {
      this.multiplayer.disconnect();
      this.multiplayer = null;
    }

    for (const mesh of this.remoteMeshes.values()) {
      mesh.dispose();
    }
    this.remoteMeshes.clear();

    window.removeEventListener("keydown", this.onKeyDown);
    this.closePauseMenu();
    clearUI(this.game.uiRoot);
  }
}
