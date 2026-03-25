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

export class LoadGameScene {
  constructor(game) {
    this.game = game;
  }

  async init() {
    const scene = new BABYLON.Scene(this.game.engine);
    this.game.setScene(scene);

    new BABYLON.HemisphericLight("light", new BABYLON.Vector3(0, 1, 0), scene);

    const camera = new BABYLON.ArcRotateCamera(
      "cam",
      Math.PI / 2,
      1.1,
      22,
      BABYLON.Vector3.Zero(),
      scene
    );
    camera.attachControl(this.game.canvas, true);

    const mesh = BABYLON.MeshBuilder.CreateBox("saveBox", { size: 4 }, scene);
    const mat = new BABYLON.StandardMaterial("saveMat", scene);
    mat.diffuseColor = new BABYLON.Color3(0.3, 0.8, 0.8);
    mesh.material = mat;

    const saves = this.game.saveManager.getAllSaves();

    const layout = createModernMenuLayout(this.game.uiRoot, {
      eyebrow: "Kayıt Yönetimi",
      title: "Kayıt<br>Yükle",
      description:
        "Kaydettiğin dünyaları buradan devam ettirebilir veya silebilirsin.",
      stats: [
        { label: "Toplam Kayıt", value: saves.length },
        { label: "Hazır Dünya", value: saves.filter((s) => s.saved).length },
        { label: "Hesap Parası", value: this.game.profile.coins }
      ],
      menuTitle: "Kayıt Listesi",
      menuSubtitle: "Bir kayıt seçerek devam et veya istemediğin kayıtları sil."
    });

    if (saves.length === 0) {
      addTextBlock(
        layout.right,
        "Kayıt Yok",
        "Henüz kayıtlı bir dünya bulunmuyor. Önce yeni bir dünya açıp ESC menüsünden kaydet."
      );
    } else {
      const grid = createListGrid(layout.right);

      saves.forEach((save) => {
        const wrapper = document.createElement("div");
        wrapper.className = "section-card";

        const date = new Date(save.updatedAt || Date.now()).toLocaleString("tr-TR");

        wrapper.innerHTML = `
          <h3 style="margin: 0 0 10px;">${save.name}</h3>
          <div class="info-line"><span class="info-key">Seviye</span><span>${save.player.level}</span></div>
          <div class="info-line"><span class="info-key">Para</span><span>${save.player.coins}</span></div>
          <div class="info-line"><span class="info-key">Son Güncelleme</span><span>${date}</span></div>
        `;

        const btnRow = document.createElement("div");
        btnRow.style.display = "grid";
        btnRow.style.gap = "10px";
        btnRow.style.marginTop = "12px";

        const loadBtn = document.createElement("button");
        loadBtn.className = "menu-button small primary";
        loadBtn.innerHTML = `
          <div>
            <div class="button-title">Kaydı Yükle</div>
            <div class="button-desc">Bu dünyadan devam et.</div>
          </div>
          <div class="button-arrow">›</div>
        `;
        loadBtn.onclick = () => {
          const loaded = this.game.saveManager.getSaveById(save.id);
          this.game.onlineMode = false;
          this.game.setSave(loaded);
          this.game.sceneManager.goTo(SCENES.WORLD);
        };

        const deleteBtn = document.createElement("button");
        deleteBtn.className = "menu-button small";
        deleteBtn.innerHTML = `
          <div>
            <div class="button-title">Kaydı Sil</div>
            <div class="button-desc">Bu kayıt kalıcı olarak silinir.</div>
          </div>
          <div class="button-arrow">×</div>
        `;
        deleteBtn.onclick = () => {
          const ok = confirm(`"${save.name}" kaydını silmek istiyor musun?`);
          if (!ok) return;
          this.game.saveManager.deleteSave(save.id);
          this.game.sceneManager.goTo(SCENES.LOAD_GAME);
        };

        btnRow.appendChild(loadBtn);
        btnRow.appendChild(deleteBtn);
        wrapper.appendChild(btnRow);
        grid.appendChild(wrapper);
      });
    }

    addSectionCard(layout.right, "Bilgi", [
      { label: "Kayıt Şekli", value: "İsimli kayıtlar" },
      { label: "Silme", value: "Destekleniyor" },
      { label: "Yeni Dünya", value: "ESC > Kaydet" }
    ]);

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
