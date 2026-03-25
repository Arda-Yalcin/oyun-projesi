import * as BABYLON from "babylonjs";
import enemiesData from "../data/enemies.json";

export class EnemySystem {
  constructor(scene, save, levelSystem) {
    this.scene = scene;
    this.save = save;
    this.levelSystem = levelSystem;
    this.enemies = [];
  }

  spawnEnemies(spawns) {
    this.enemies = spawns.map((spawn, index) => {
      const base = enemiesData[index % enemiesData.length];
      const hp = Number.isFinite(base?.hp) ? base.hp : 40;
      const damage = Number.isFinite(base?.damage) ? base.damage : 8;
      const xp = Number.isFinite(base?.xp) ? base.xp : 10;
      const speed = Number.isFinite(base?.speed) ? Math.max(0.02, base.speed) : 0.04;

      const mesh = BABYLON.MeshBuilder.CreateBox(
        `enemy_${index}`,
        { width: 2, depth: 2, height: 2.4 },
        this.scene
      );
      mesh.position = new BABYLON.Vector3(spawn.x, 1.2, spawn.z);

      const mat = new BABYLON.StandardMaterial(`enemy_mat_${index}`, this.scene);

      if (base.id === "wolf") {
        mat.diffuseColor = new BABYLON.Color3(0.72, 0.72, 0.72);
      } else if (base.id === "tower_guard") {
        mat.diffuseColor = new BABYLON.Color3(0.58, 0.28, 0.82);
      } else {
        mat.diffuseColor = new BABYLON.Color3(0.9, 0.25, 0.25);
      }

      mat.emissiveColor = mat.diffuseColor.scale(0.15);
      mesh.material = mat;

      return {
        id: `enemy_${index}`,
        mesh,
        hp,
        damage,
        xp,
        speed,
        dead: false,
        detectRange: 20,
        keepDistance: 8.0,
        attackDistance: 9.0
      };
    });
  }

  update(playerMesh, save) {
    for (const enemy of this.enemies) {
      if (enemy.dead || !enemy.mesh || enemy.mesh.isDisposed()) continue;

      const dx = playerMesh.position.x - enemy.mesh.position.x;
      const dz = playerMesh.position.z - enemy.mesh.position.z;
      const distance = Math.sqrt(dx * dx + dz * dz);

      // Sadece belli uzaklığa kadar yaklaş
      if (distance < enemy.detectRange && distance > enemy.keepDistance) {
        const len = Math.max(distance, 0.0001);
        const nx = dx / len;
        const nz = dz / len;

        enemy.mesh.position.x += nx * enemy.speed;
        enemy.mesh.position.z += nz * enemy.speed;
      }

      // Fazla yakınlaşırsa geri açıl
      if (distance < enemy.keepDistance && distance > 0.0001) {
        const len = Math.max(distance, 0.0001);
        const nx = dx / len;
        const nz = dz / len;

        enemy.mesh.position.x -= nx * 0.08;
        enemy.mesh.position.z -= nz * 0.08;
      }

      // Uzaktan saldır
      if (distance <= enemy.attackDistance) {
        save.player.hp -= 0.08 + enemy.damage * 0.002;
        if (save.player.hp < 0) save.player.hp = 0;
      }

      enemy.mesh.position.y = 1.2;

      if (Math.abs(dx) + Math.abs(dz) > 0.0001) {
        enemy.mesh.rotation.y = Math.atan2(dx, dz);
      }
    }
  }

  attackNearest(playerMesh, damage) {
    let nearest = null;
    let minDistance = Infinity;

    for (const enemy of this.enemies) {
      if (enemy.dead || !enemy.mesh || enemy.mesh.isDisposed()) continue;

      const distance = BABYLON.Vector3.Distance(
        playerMesh.position,
        enemy.mesh.position
      );

      if (distance < minDistance) {
        minDistance = distance;
        nearest = enemy;
      }
    }

    if (!nearest || minDistance > 10) return false;

    nearest.hp -= damage;

    if (nearest.hp <= 0) {
      nearest.dead = true;
      nearest.mesh.dispose();
      this.levelSystem.addXP(this.save, nearest.xp);
      this.save.player.coins += 10;
    }

    return true;
  }
}
