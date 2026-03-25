export function createDefaultProfile() {
  return {
    coins: 0,
    purchasedBonuses: {
      ceviklik: false,
      guc: false,
      zeka: false,
      gizlilik: false
    },
    sharedSellables: []
  };
}

export function createNewSave(name = "Yeni Kayit") {
  return {
    id: null,
    name,
    saved: false,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    ownedSkins: ["basic"],
    ownedWeapons: ["rusty_sword"],
    equippedSkin: "basic",
    equippedWeapon: "rusty_sword",
    seed: Math.floor(Math.random() * 999999),
    player: {
      level: 1,
      xp: 0,
      xpToNext: 100,
      statPoints: 0,
      stats: {
        ceviklik: 1,
        guc: 1,
        zeka: 1,
        gizlilik: 1
      },
      hp: 100,
      maxHp: 100,
      coins: 0,
      position: { x: 0, y: 1, z: 0 },
      inventory: []
    },
    world: {
      discoveredLoots: [],
      openedChests: [],
      defeatedEnemies: []
    }
  };
}