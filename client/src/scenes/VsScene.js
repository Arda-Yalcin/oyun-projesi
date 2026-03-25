import * as BABYLON from "babylonjs";
import { SCENES } from "../../../shared/constants.js";
import {
  createModernMenuLayout,
  addModernButton,
  addSectionCard,
  addTextBlock,
  clearUI
} from "../ui/menuUI.js";

export class VsScene {
  constructor(game) {
    this.game = game;
  }

  async init() {
    const scene = new BABYLON.Scene(this.game.engine);
    this.game.setScene(scene);

    new BABYLON.HemisphericLight("light", new BABYLON.Vector3(0, 1, 0), scene);
    const camera = new BABYLON.ArcRotateCamera("cam", Math.PI / 2, 1.1, 24, BABYLON.Vector3.Zero(), scene);
    camera.attachControl(this.game.canvas, true);

    const arena = BABYLON.MeshBuilder.CreateTorus("arena", { diameter: 8, thickness: 1 }, scene);
    const arenaMat = new BABYLON.StandardMaterial("arenaMat", scene);
    arenaMat.diffuseColor = new BABYLON.Color3(0.65, 0.25, 0.4);
    arena.material = arenaMat;

    const layout = createModernMenuLayout(this.game.uiRoot, {
      eyebrow: "Yakında Çevrim İçi",
      title: "VS<br>Modu",
      description:
        "Bu bölüm ileride arkadaş daveti, özel oda kurma ve 1v1 veya takım savaşları için kullanılacak.",
      stats: [
        { label: "Planlanan Mod", value: "1v1" },
        { label: "Planlanan Oda", value: "Özel" },
        { label: "Durum", value: "Geliştirme" }
      ],
      menuTitle: "VS Planları",
      menuSubtitle: "Bu alanı şimdiden hazırlıyoruz."
    });

    addSectionCard(layout.right, "Planlanan Özellikler", [
      { label: "Oda Kurma", value: "Eklenecek" },
      { label: "Arkadaş Daveti", value: "Eklenecek" },
      { label: "Takım Savaşı", value: "Eklenecek" }
    ]);

    addTextBlock(
      layout.right,
      "Nasıl Çalışacak?",
      "Sonraki aşamada oyuncular menüden odaya katılabilecek, özel arena haritalarında VS atabilecek ve gerçek zamanlı eşleşme sistemi kullanılacak."
    );

    addModernButton(
      layout.right,
      "Ana Menü",
      "Başlangıç ekranına dön.",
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