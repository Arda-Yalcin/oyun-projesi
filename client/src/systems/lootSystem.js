import * as BABYLON from "babylonjs";
import items from "../data/items.json";

export class LootSystem {
  constructor(save, profile) {
    this.save = save;
    this.profile = profile;

    if (!Array.isArray(this.profile.sharedSellables)) {
      this.profile.sharedSellables = [];
    }
  }

  tryOpenChest(playerMesh, chests) {
    if (!Array.isArray(chests)) return null;

    for (const chest of chests) {
      if (!chest || chest.isDisposed?.()) continue;

      const chestPos = chest.position || chest.getAbsolutePosition?.();
      if (!chestPos) continue;

      const distance = BABYLON.Vector3.Distance(playerMesh.position, chestPos);

      if (distance < 3) {
        const item = this.rollLoot();

        if (item.type === "sellable") {
          const finalItem = this.applyIntelligenceBonus(item);
          this.profile.sharedSellables.push(finalItem);
          chest.dispose();
          return finalItem;
        }

        this.save.player.inventory.push(item);
        chest.dispose();
        return item;
      }
    }

    return null;
  }

  applyIntelligenceBonus(item) {
    const zeka = this.save?.player?.stats?.zeka ?? 0;
    const bonusMultiplier = 1 + zeka * 0.02;
    const value = Math.max(1, Math.round((item.value || 0) * bonusMultiplier));
    return { ...item, value };
  }

  rollLoot() {
    const roll = Math.random();
    if (roll < 0.65) return { ...items[0] };
    if (roll < 0.9) return { ...items[2] };
    return { ...items[1] };
  }

  sellAllSharedSellables(profile) {
    if (!Array.isArray(profile.sharedSellables)) {
      profile.sharedSellables = [];
    }

    let gained = 0;

    for (const item of profile.sharedSellables) {
      gained += item.value || 0;
    }

    profile.sharedSellables = [];
    profile.coins += gained;
    return gained;
  }

  getSharedSellableSummary(profile) {
    if (!Array.isArray(profile.sharedSellables)) {
      profile.sharedSellables = [];
    }

    const totalCount = profile.sharedSellables.length;
    const totalValue = profile.sharedSellables.reduce(
      (sum, item) => sum + (item.value || 0),
      0
    );

    return {
      totalCount,
      totalValue
    };
  }
}
