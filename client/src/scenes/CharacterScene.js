import * as BABYLON from "babylonjs";
import { SCENES, STAT_NAMES } from "../../../shared/constants.js";
import {
  createModernMenuLayout,
  addModernButton,
  addSectionCard,
  addTextBlock,
  createListGrid,
  clearUI
} from "../ui/menuUI.js";

export class CharacterScene {
  constructor(game) {
    this.game = game;
    this.scene = null;
  }

  async init() {
    const scene = new BABYLON.Scene(this.game.engine);
    this.scene = scene;
    this.game.setScene(scene);

    new BABYLON.HemisphericLight("light", new BABYLON.Vector3(0, 1, 0), scene);

    const camera = new BABYLON.ArcRotateCamera(
      "cam",
      Math.PI / 2,
      1.1,
      18,
      BABYLON.Vector3.Zero(),
      scene
    );
    camera.attachControl(this.game.canvas, true);

    const hero = BABYLON.MeshBuilder.CreateBox("hero", { size: 3 }, scene);
    const heroMat = new BABYLON.StandardMaterial("heroMat", scene);
    heroMat.diffuseColor = new BABYLON.Color3(0.25, 0.55, 0.95);
    hero.material = heroMat;

    const profile = this.game.profile;
    const save = this.game.save;

    const layout = createModernMenuLayout(this.game.uiRoot, {
      eyebrow: "Karakter Yönetimi",
      title: "Karakter<br>Durumu",
      description:
        "Hesap bonuslarını ve aktif dünyadaki ekipmanlarını burada görebilirsin.",
      stats: [
        { label: "Hesap Parası", value: profile.coins },
        { label: "Kalıcı Bonus", value: Object.values(profile.purchasedBonuses).filter(Boolean).length },
        { label: "Aktif Dünya", value: save ? "Var" : "Yok" }
      ],
      menuTitle: "Karakter Paneli",
      menuSubtitle: "Karakter ve kayıt bilgilerini buradan görebilirsin."
    });

    addSectionCard(layout.right, "Hesap Bilgileri", [
      { label: "Ortak Para", value: profile.coins },
      { label: "Kalıcı Bonus", value: Object.values(profile.purchasedBonuses).filter(Boolean).length }
    ]);

    if (save) {
      addSectionCard(layout.right, "Aktif Dünya", [
        { label: "Kayıt Adı", value: save.name || "İsimsiz Dünya" },
        { label: "Seviye", value: save.player.level },
        { label: "XP", value: `${save.player.xp}/${save.player.xpToNext}` },
        { label: "Stat Puanı", value: save.player.statPoints }
      ]);

      const statButtons = createListGrid(layout.right);

      STAT_NAMES.forEach((stat) => {
        addModernButton(
          statButtons,
          `${stat.toUpperCase()} • ${save.player.stats[stat]}`,
          "Bu dünya için stat artır.",
          () => {
            const ok = this.game.levelSystem.upgradeStat(save, stat);
            if (!ok) {
              alert("Yetersiz puan veya stat sınırda.");
              return;
            }

            if (save.saved) {
              this.game.saveManager.updateExistingSave(save);
            }

            this.game.sceneManager.goTo(SCENES.CHARACTER);
          },
          { small: true }
        );
      });

      addTextBlock(
        layout.right,
        "Bu Dünyadaki Ekipmanlar",
        `Skinler: ${save.ownedSkins.join(", ")}<br><br>Silahlar: ${save.ownedWeapons.join(", ")}`
      );
    } else {
      addTextBlock(
        layout.right,
        "Aktif Dünya Yok",
        "Şu anda açık bir dünya olmadığı için dünya özel skin ve silahlar görünmüyor."
      );
    }

    addModernButton(
      layout.right,
      "Ana Menü",
      "Başlangıç ekranına geri dön.",
      () => {
        this.game.sceneManager.goTo(SCENES.MAIN_MENU);
      }
    );
  }

  update() {}

  dispose() {
    clearUI(this.game.uiRoot);
  }
}