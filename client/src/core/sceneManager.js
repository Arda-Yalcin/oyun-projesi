import { SCENES } from "../../../shared/constants.js";
import { MainMenuScene } from "../scenes/MainMenuScene.js";
import { CharacterScene } from "../scenes/CharacterScene.js";
import { ShopScene } from "../scenes/ShopScene.js";
import { WorldScene } from "../scenes/WorldScene.js";
import { VsScene } from "../scenes/VsScene.js";
import { LoadGameScene } from "../scenes/LoadGameScene.js";

export class SceneManager {
  constructor(game) {
    this.game = game;
    this.current = null;
  }

  async goTo(sceneName, payload = {}) {
    if (this.current?.dispose) {
      this.current.dispose();
    }

    switch (sceneName) {
      case SCENES.MAIN_MENU:
        this.current = new MainMenuScene(this.game, payload);
        break;
      case SCENES.CHARACTER:
        this.current = new CharacterScene(this.game, payload);
        break;
      case SCENES.SHOP:
        this.current = new ShopScene(this.game, payload);
        break;
      case SCENES.WORLD:
        this.current = new WorldScene(this.game, payload);
        break;
      case SCENES.VS:
        this.current = new VsScene(this.game, payload);
        break;
      case SCENES.LOAD_GAME:
        this.current = new LoadGameScene(this.game, payload);
        break;
      default:
        this.current = new MainMenuScene(this.game, payload);
        break;
    }

    await this.current.init();
  }

  update() {
    if (this.current?.update) {
      this.current.update();
    }
  }
}