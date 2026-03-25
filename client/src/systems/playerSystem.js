import * as BABYLON from "babylonjs";
import { GAME_CONFIG } from "../../../shared/constants.js";

export class PlayerSystem {
  constructor(scene, camera, save) {
    this.scene = scene;
    this.camera = camera;
    this.save = save;
    this.input = {};
    this.attackCooldown = 0;
    this.attackPressedLastFrame = false;

    this.mesh = BABYLON.MeshBuilder.CreateCapsule(
      "player",
      { height: 2, radius: 0.5 },
      scene
    );
    this.mesh.position = new BABYLON.Vector3(0, 1, 0);

    const mat = new BABYLON.StandardMaterial("playerMat", scene);
    mat.diffuseColor = new BABYLON.Color3(0.2, 0.6, 1);
    this.mesh.material = mat;

    this.bindInput();
    this.applyStatBonuses();
  }

  bindInput() {
    window.addEventListener("keydown", (e) => {
      this.input[e.key.toLowerCase()] = true;
    });

    window.addEventListener("keyup", (e) => {
      this.input[e.key.toLowerCase()] = false;
    });
  }

  applyStatBonuses() {
    const guc = this.save.player.stats.guc;
    this.save.player.maxHp = 100 + guc * 12;

    if (this.save.player.hp > this.save.player.maxHp) {
      this.save.player.hp = this.save.player.maxHp;
    }
  }

  update() {
    this.applyStatBonuses();

    const ceviklik = this.save.player.stats.ceviklik;
    const speed = GAME_CONFIG.PLAYER_SPEED + ceviklik * 0.02;

    let inputX = 0;
    let inputZ = 0;

    if (this.input["w"]) inputZ += 1;
    if (this.input["s"]) inputZ -= 1;
    if (this.input["a"]) inputX -= 1;
    if (this.input["d"]) inputX += 1;

    let forward = this.camera.target.subtract(this.camera.position);
    forward.y = 0;

    if (forward.lengthSquared() < 0.0001) {
      forward = new BABYLON.Vector3(0, 0, 1);
    } else {
      forward.normalize();
    }

    let right = BABYLON.Vector3.Cross(BABYLON.Axis.Y, forward);
    if (right.lengthSquared() < 0.0001) {
      right = new BABYLON.Vector3(1, 0, 0);
    } else {
      right.normalize();
    }

    let move = BABYLON.Vector3.Zero();
    move.addInPlace(forward.scale(inputZ));
    move.addInPlace(right.scale(inputX));

    if (move.lengthSquared() > 0.0001) {
      move.normalize();
      this.mesh.position.addInPlace(move.scale(speed));
      this.mesh.rotation.y = Math.atan2(move.x, move.z);
    }

    const desiredTarget = this.mesh.position.clone();
    desiredTarget.y += 1.6;
    this.camera.target = BABYLON.Vector3.Lerp(this.camera.target, desiredTarget, 0.12);

    this.save.player.position = {
      x: this.mesh.position.x,
      y: this.mesh.position.y,
      z: this.mesh.position.z
    };

    if (this.attackCooldown > 0) {
      this.attackCooldown -= 1;
    }
  }

  canAttack() {
    const currentPressed = !!this.input["f"];
    const justPressed = currentPressed && !this.attackPressedLastFrame;
    this.attackPressedLastFrame = currentPressed;
    return justPressed && this.attackCooldown <= 0;
  }

  triggerAttack() {
    this.attackCooldown = 18;
  }

  getDamage() {
    const guc = this.save.player.stats.guc;
    return 6 + guc * 3;
  }
}