import * as BABYLON from "babylonjs";
import { SceneManager } from "./sceneManager.js";
import { SaveManager } from "./saveManager.js";
import { ShopSystem } from "../systems/shopSystem.js";
import { LevelSystem } from "../systems/levelSystem.js";
import { LootSystem } from "../systems/lootSystem.js";
import { SCENES } from "../../../shared/constants.js";

export class Game {
  constructor(canvas, uiRoot) {
    this.canvas = canvas;
    this.uiRoot = uiRoot;

    this.engine = new BABYLON.Engine(canvas, true);
    this.scene = null;

    this.saveManager = new SaveManager();
    this.shopSystem = new ShopSystem();
    this.levelSystem = new LevelSystem();
    this.sceneManager = new SceneManager(this);

    this.profile = this.saveManager.getProfile();
    this.save = null;
    this.lootSystem = new LootSystem({ player: { inventory: [] } }, this.profile);
    this.onlineMode = false;
    this.wsUrl = this.resolveWsUrl();

    window.addEventListener("resize", () => this.engine.resize());
  }

  async start() {
    await this.sceneManager.goTo(SCENES.MAIN_MENU);

    this.engine.runRenderLoop(() => {
      if (this.scene) {
        this.scene.render();
      }
      this.sceneManager.update();
    });
  }

  setScene(scene) {
    if (this.scene) {
      this.scene.dispose();
    }
    this.scene = scene;
  }

  setSave(save) {
    this.save = save;
    this.lootSystem = new LootSystem(save, this.profile);
  }

  clearActiveSave() {
    this.save = null;
    this.lootSystem = new LootSystem({ player: { inventory: [] } }, this.profile);
    this.onlineMode = false;
  }

  resolveWsUrl() {
    const isLocalhost =
      window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
    if (isLocalhost) {
      return "ws://localhost:3001/ws";
    }

    const protocol = window.location.protocol === "https:" ? "wss" : "ws";
    return `${protocol}://${window.location.host}/ws`;
  }

  saveProfileOnly() {
    this.saveManager.saveProfile(this.profile);
  }

  saveCurrentIfNamed() {
    if (!this.save || !this.save.saved) return false;
    return this.saveManager.updateExistingSave(this.save);
  }

  persistEverything() {
    this.saveManager.saveProfile(this.profile);
    if (this.save?.saved) {
      this.saveManager.updateExistingSave(this.save);
    }
  }
}
