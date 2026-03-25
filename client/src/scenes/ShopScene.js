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

export class ShopScene {
  constructor(game) {
    this.game = game;
  }

  pickTargetSave() {
    const allSaves = this.game.saveManager.getAllSaves().filter((s) => s.saved);

    if (allSaves.length === 0) {
      alert("Önce en az bir kayıtlı dünya oluşturmalısın.");
      return null;
    }

    if (allSaves.length === 1) {
      return allSaves[0];
    }

    const optionsText = allSaves
      .map((save, index) => `${index + 1}. ${save.name}`)
      .join("\n");

    const selected = prompt(
      `Hangi kayda eklensin?\n\n${optionsText}\n\nNumara gir:`,
      "1"
    );

    if (!selected) return null;

    const index = Number(selected) - 1;
    if (Number.isNaN(index) || index < 0 || index >= allSaves.length) {
      alert("Geçersiz seçim.");
      return null;
    }

    return allSaves[index];
  }

  async init() {
    const scene = new BABYLON.Scene(this.game.engine);
    this.game.setScene(scene);

    new BABYLON.HemisphericLight("light", new BABYLON.Vector3(0, 1, 0), scene);

    const camera = new BABYLON.ArcRotateCamera(
      "cam",
      Math.PI / 2,
      1.1,
      24,
      BABYLON.Vector3.Zero(),
      scene
    );
    camera.attachControl(this.game.canvas, true);

    const shopMesh = BABYLON.MeshBuilder.CreateCylinder(
      "shop",
      { height: 5, diameter: 4 },
      scene
    );
    const shopMat = new BABYLON.StandardMaterial("shopMat", scene);
    shopMat.diffuseColor = new BABYLON.Color3(0.35, 0.4, 0.9);
    shopMesh.material = shopMat;

    const profile = this.game.profile;
    const sharedSellables = this.game.lootSystem.getSharedSellableSummary(profile);
    const allSaves = this.game.saveManager.getAllSaves().filter((s) => s.saved);

    const layout = createModernMenuLayout(this.game.uiRoot, {
      eyebrow: "Ticaret ve Gelişim",
      title: "Mağaza<br>Merkezi",
      description:
        "Skin ve silahlar artık dünya özeldir. Satın alırken hangi kayda ekleneceği seçilir.",
      stats: [
        { label: "Hesap Parası", value: profile.coins },
        { label: "Ortak Loot", value: sharedSellables.totalCount },
        { label: "Kayıtlı Dünya", value: allSaves.length }
      ],
      menuTitle: "Mağaza",
      menuSubtitle: "Sağ taraftaki içerik kaydırılabilir."
    });

    addSectionCard(layout.right, "Ortak Satılabilir Havuz", [
      { label: "Eşya Sayısı", value: sharedSellables.totalCount },
      { label: "Toplam Değer", value: sharedSellables.totalValue },
      { label: "Hesap Parası", value: profile.coins }
    ]);

    addModernButton(
      layout.right,
      "Tüm Satılabilir Eşyaları Sat",
      "Bütün dünyalardaki ortak lootları paraya çevir.",
      () => {
        const gained = this.game.lootSystem.sellAllSharedSellables(profile);
        this.game.persistEverything();
        alert(`${gained} para kazanıldı`);
        this.game.sceneManager.goTo(SCENES.SHOP);
      },
      { primary: true }
    );

    addTextBlock(
      layout.right,
      "Skinler",
      "Skinler artık hesap geneli değil, seçtiğin kayda eklenir."
    );
    const skinGrid = createListGrid(layout.right);

    this.game.shopSystem.getSkins().forEach((skin) => {
      addModernButton(
        skinGrid,
        `${skin.name} • ${skin.price}`,
        "Satın alınca hangi kayda ekleneceği sorulur.",
        () => {
          const targetSave = this.pickTargetSave();
          if (!targetSave) return;

          const result = this.game.shopSystem.buySkin(profile, targetSave, skin.id);
          if (result.success) {
            this.game.saveManager.updateExistingSave(targetSave);

            if (this.game.save?.id === targetSave.id) {
              this.game.setSave(targetSave);
            }
          }

          this.game.persistEverything();
          alert(result.message);
          this.game.sceneManager.goTo(SCENES.SHOP);
        },
        { small: true }
      );
    });

    addTextBlock(
      layout.right,
      "Silahlar",
      "Silahlar artık hesap geneli değil, seçtiğin kayda eklenir."
    );
    const weaponGrid = createListGrid(layout.right);

    this.game.shopSystem.getWeapons().forEach((weapon) => {
      addModernButton(
        weaponGrid,
        `${weapon.name} • ${weapon.price}`,
        `Hasar: ${weapon.damage} • Satın alınca hedef kayıt seçilir.`,
        () => {
          const targetSave = this.pickTargetSave();
          if (!targetSave) return;

          const result = this.game.shopSystem.buyWeapon(profile, targetSave, weapon.id);
          if (result.success) {
            this.game.saveManager.updateExistingSave(targetSave);

            if (this.game.save?.id === targetSave.id) {
              this.game.setSave(targetSave);
            }
          }

          this.game.persistEverything();
          alert(result.message);
          this.game.sceneManager.goTo(SCENES.SHOP);
        },
        { small: true }
      );
    });

    addTextBlock(
      layout.right,
      "Kalıcı +1 Bonusları",
      "Bunlar hâlâ hesap geneli kalır ve yeni açılan her kayıtta başlangıç bonusu sağlar."
    );
    const bonusGrid = createListGrid(layout.right);

    STAT_NAMES.forEach((stat) => {
      addModernButton(
        bonusGrid,
        `${stat.toUpperCase()} +1 • 300`,
        profile.purchasedBonuses[stat]
          ? "Satın alındı."
          : "Kalıcı hesap geliştirmesi.",
        () => {
          const result = this.game.shopSystem.buyPermanentBonus(profile, stat);
          this.game.persistEverything();
          alert(result.message);
          this.game.sceneManager.goTo(SCENES.SHOP);
        },
        { small: true }
      );
    });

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