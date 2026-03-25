import skins from "../data/skins.json";
import weapons from "../data/weapons.json";

export class ShopSystem {
  getSkins() {
    return skins;
  }

  getWeapons() {
    return weapons;
  }

  buySkin(profile, save, skinId) {
    const skin = skins.find((s) => s.id === skinId);
    if (!skin) return { success: false, message: "Skin bulunamadı" };
    if (!save) return { success: false, message: "Kayıt bulunamadı" };
    if (save.ownedSkins.includes(skinId)) {
      return { success: false, message: "Bu kayıtta zaten sahipsin" };
    }
    if (profile.coins < skin.price) {
      return { success: false, message: "Yetersiz para" };
    }

    profile.coins -= skin.price;
    save.ownedSkins.push(skinId);
    return { success: true, message: `"${save.name}" kaydına skin eklendi` };
  }

  buyWeapon(profile, save, weaponId) {
    const weapon = weapons.find((w) => w.id === weaponId);
    if (!weapon) return { success: false, message: "Silah bulunamadı" };
    if (!save) return { success: false, message: "Kayıt bulunamadı" };
    if (save.ownedWeapons.includes(weaponId)) {
      return { success: false, message: "Bu kayıtta zaten sahipsin" };
    }
    if (profile.coins < weapon.price) {
      return { success: false, message: "Yetersiz para" };
    }

    profile.coins -= weapon.price;
    save.ownedWeapons.push(weaponId);
    return { success: true, message: `"${save.name}" kaydına silah eklendi` };
  }

  buyPermanentBonus(profile, statName) {
    const price = 300;
    if (profile.purchasedBonuses[statName]) {
      return { success: false, message: "Bu bonus zaten alınmış" };
    }
    if (profile.coins < price) {
      return { success: false, message: "Yetersiz para" };
    }

    profile.coins -= price;
    profile.purchasedBonuses[statName] = true;
    return { success: true, message: `${statName} için kalıcı +1 alındı` };
  }
}