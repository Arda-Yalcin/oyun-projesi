import { GAME_CONFIG } from "../../../shared/constants.js";

export class LevelSystem {
  addXP(save, amount) {
    const player = save.player;
    player.xp += amount;

    while (player.xp >= player.xpToNext) {
      player.xp -= player.xpToNext;
      player.level += 1;
      player.statPoints += 1;
      player.xpToNext = Math.floor(player.xpToNext * 1.25);
      player.maxHp += 10;
      player.hp = player.maxHp;
    }
  }

  upgradeStat(save, statName) {
    const value = save.player.stats[statName];
    if (value >= GAME_CONFIG.MAX_STAT) return false;

    const required = value >= GAME_CONFIG.STAT_UPGRADE_THRESHOLD ? 2 : 1;
    if (save.player.statPoints < required) return false;

    save.player.statPoints -= required;
    save.player.stats[statName] += 1;
    return true;
  }
}