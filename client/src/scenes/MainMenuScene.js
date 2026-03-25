import * as BABYLON from "babylonjs";
import { SCENES } from "../../../shared/constants.js";
import {
  createModernMenuLayout,
  addModernButton,
  addSectionCard,
  addTextBlock,
  createListGrid,
  clearUI
} from "../ui/menuUI.js";

export class MainMenuScene {
  constructor(game) {
    this.game = game;
    this.scene = null;
  }

  async init() {
    const scene = new BABYLON.Scene(this.game.engine);
    this.scene = scene;
    this.game.setScene(scene);

    const camera = new BABYLON.ArcRotateCamera(
      "cam",
      Math.PI / 2,
      Math.PI / 3,
      26,
      new BABYLON.Vector3(0, 0, 0),
      scene
    );
    camera.attachControl(this.game.canvas, true);

    const light = new BABYLON.HemisphericLight("light", new BABYLON.Vector3(0, 1, 0), scene);
    light.intensity = 1;

    const ground = BABYLON.MeshBuilder.CreateGround("menuGround", { width: 30, height: 30 }, scene);
    const groundMat = new BABYLON.StandardMaterial("menuGroundMat", scene);
    groundMat.diffuseColor = new BABYLON.Color3(0.08, 0.12, 0.2);
    ground.material = groundMat;

    const tower = BABYLON.MeshBuilder.CreateCylinder("tower", { height: 8, diameter: 4 }, scene);
    tower.position.y = 4;

    const towerMat = new BABYLON.StandardMaterial("towerMat", scene);
    towerMat.diffuseColor = new BABYLON.Color3(0.2, 0.35, 0.55);
    tower.material = towerMat;

    const saves = this.game.saveManager.getAllSaves();
    const profile = this.game.profile;

    const layout = createModernMenuLayout(this.game.uiRoot, {
      eyebrow: "Tek Oyunculu Baslangic Surumu",
      title: "Hayatta<br>Kal",
      description: "Rastgele olusan dunyalarda kesif yap, loot topla, seviye atla ve kayitlarini yonet.",
      stats: [
        { label: "Hesap Parasi", value: profile.coins },
        { label: "Toplam Kayit", value: saves.length },
        { label: "Sahip Olunan Silah", value: profile.ownedWeapons.length }
      ],
      menuTitle: "Ana Menu",
      menuSubtitle: "Oyuna baslamak veya kayitlarini yonetmek icin secim yap."
    });

    const buttons = createListGrid(layout.right);

    addModernButton(
      buttons,
      "Yeni Dunya Baslat",
      "Kaydedilmemis yeni bir dunya olustur.",
      () => {
        const save = this.game.saveManager.createUnsavedWorld();
        this.game.onlineMode = false;
        this.game.setSave(save);
        this.game.sceneManager.goTo(SCENES.WORLD);
      },
      { primary: true }
    );

    addModernButton(
      buttons,
      "Cevrimici Dunya (Beta)",
      "Ayni dunyada diger oyuncularla oyna.",
      () => {
        const save = this.game.saveManager.createUnsavedWorld();
        this.game.onlineMode = true;
        this.game.setSave(save);
        this.game.sceneManager.goTo(SCENES.WORLD);
      }
    );

    addModernButton(
      buttons,
      "Kayit Yukle",
      saves.length > 0 ? "Isimli kayitlari goruntule." : "Henuz kayit yok.",
      () => {
        this.game.onlineMode = false;
        this.game.sceneManager.goTo(SCENES.LOAD_GAME);
      }
    );

    addModernButton(
      buttons,
      "Karakter",
      "Istatistiklerini goruntule ve puan dagit.",
      () => {
        this.game.onlineMode = false;
        this.game.sceneManager.goTo(SCENES.CHARACTER);
      }
    );

    addModernButton(
      buttons,
      "Magaza",
      "Skin, silah ve kalici baslangic bonuslari satin al.",
      () => {
        this.game.onlineMode = false;
        this.game.sceneManager.goTo(SCENES.SHOP);
      }
    );

    addModernButton(
      buttons,
      "VS",
      "Ileride arkadaslarinla ozel maclar icin kullanilacak.",
      () => {
        this.game.onlineMode = false;
        this.game.sceneManager.goTo(SCENES.VS);
      }
    );

    addSectionCard(layout.right, "Kayit Sistemi", [
      { label: "Yeni Dunya", value: "Kaydedilmemis baslar" },
      { label: "Kaydetme", value: "ESC menusunden isimle" },
      { label: "Silme", value: "Kayit Yukle ekraninda" }
    ]);

    addTextBlock(
      layout.right,
      "Not",
      "Bir dunyadan cikmadan once kayit alinmasi zorunludur. Boylece ilerleme kaybi olmaz."
    );
  }

  update() {}

  dispose() {
    clearUI(this.game.uiRoot);
  }
}
