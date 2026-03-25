import * as BABYLON from "babylonjs";
import { GAME_CONFIG } from "../../../shared/constants.js";

export class WorldGenSystem {
  constructor(scene) {
    this.scene = scene;
    this.chests = [];
    this.enemySpawns = [];
  }

  generate(seed = 1) {
    const size = GAME_CONFIG.WORLD_SIZE;
    const tile = GAME_CONFIG.TILE_SIZE;

    const ground = BABYLON.MeshBuilder.CreateGround(
      "ground",
      { width: size * tile, height: size * tile, subdivisions: 20 },
      this.scene
    );

    const groundMat = new BABYLON.StandardMaterial("groundMat", this.scene);
    groundMat.diffuseColor = new BABYLON.Color3(0.2, 0.45, 0.2);
    ground.material = groundMat;

    this.createStructures(seed);
    this.createChests(seed);
    this.createEnemySpawns(seed);

    return {
      ground,
      chests: this.chests,
      enemySpawns: this.enemySpawns
    };
  }

  randomFromSeed(seed, index) {
    const x = Math.sin(seed * 999 + index * 777) * 10000;
    return x - Math.floor(x);
  }

  createStructures(seed) {
    for (let i = 0; i < 8; i++) {
      const x = (this.randomFromSeed(seed, i) - 0.5) * 250;
      const z = (this.randomFromSeed(seed, i + 100) - 0.5) * 250;
      const typeRoll = this.randomFromSeed(seed, i + 200);

      let height = 6;
      let color = new BABYLON.Color3(0.4, 0.4, 0.4);

      if (typeRoll < 0.33) {
        height = 8;
        color = new BABYLON.Color3(0.5, 0.3, 0.2);
      } else if (typeRoll < 0.66) {
        height = 14;
        color = new BABYLON.Color3(0.3, 0.3, 0.5);
      }

      const mesh = BABYLON.MeshBuilder.CreateBox(
        `structure_${i}`,
        { size: 6, height },
        this.scene
      );
      mesh.position = new BABYLON.Vector3(x, height / 2, z);

      const mat = new BABYLON.StandardMaterial(`mat_${i}`, this.scene);
      mat.diffuseColor = color;
      mesh.material = mat;
    }
  }

  createChests(seed) {
    this.chests = [];

    for (let i = 0; i < GAME_CONFIG.CHEST_COUNT; i++) {
      const x = (this.randomFromSeed(seed, i + 300) - 0.5) * 260;
      const z = (this.randomFromSeed(seed, i + 400) - 0.5) * 260;

      this.chests.push(this.createChestMesh(i, x, z));
    }
  }

  createChestMesh(index, x, z) {
    const chest = BABYLON.MeshBuilder.CreateBox(
      `chest_${index}`,
      { size: 2 },
      this.scene
    );
    chest.position = new BABYLON.Vector3(x, 1, z);

    const mat = new BABYLON.StandardMaterial(`chest_mat_${index}`, this.scene);
    mat.diffuseColor = new BABYLON.Color3(0.65, 0.45, 0.1);
    chest.material = mat;

    chest.metadata = {
      isChest: true,
      chestIndex: index
    };

    return chest;
  }

  createEnemySpawns(seed) {
    this.enemySpawns = [];
    for (let i = 0; i < GAME_CONFIG.ENEMY_COUNT; i++) {
      const x = (this.randomFromSeed(seed, i + 500) - 0.5) * 260;
      const z = (this.randomFromSeed(seed, i + 600) - 0.5) * 260;
      this.enemySpawns.push({ x, z });
    }
  }
}
