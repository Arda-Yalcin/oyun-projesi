import { createDefaultProfile, createNewSave } from "../../../shared/schemas.js";

const PROFILE_KEY = "survival_profile";
const SAVES_KEY = "survival_saves";

export class SaveManager {
  getProfile() {
    const raw = localStorage.getItem(PROFILE_KEY);

    if (!raw) {
      const profile = createDefaultProfile();
      this.saveProfile(profile);
      return profile;
    }

    const parsed = JSON.parse(raw);
    const defaultProfile = createDefaultProfile();

    const mergedProfile = {
      ...defaultProfile,
      ...parsed,
      purchasedBonuses: {
        ...defaultProfile.purchasedBonuses,
        ...(parsed.purchasedBonuses || {})
      },
      sharedSellables: Array.isArray(parsed.sharedSellables)
        ? parsed.sharedSellables
        : []
    };

    this.saveProfile(mergedProfile);
    return mergedProfile;
  }

  saveProfile(profile) {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  }

  normalizeSave(save) {
    return {
      ...save,
      ownedSkins: Array.isArray(save.ownedSkins) ? save.ownedSkins : ["basic"],
      ownedWeapons: Array.isArray(save.ownedWeapons) ? save.ownedWeapons : ["rusty_sword"],
      equippedSkin: save.equippedSkin || "basic",
      equippedWeapon: save.equippedWeapon || "rusty_sword"
    };
  }

  getAllSaves() {
    const raw = localStorage.getItem(SAVES_KEY);
    const saves = raw ? JSON.parse(raw) : [];
    const normalized = saves.map((save) => this.normalizeSave(save));
    this.saveAllSaves(normalized);
    return normalized;
  }

  saveAllSaves(saves) {
    localStorage.setItem(SAVES_KEY, JSON.stringify(saves));
  }

  createUnsavedWorld() {
    const profile = this.getProfile();
    const save = createNewSave("Kaydedilmemis Dunya");

    for (const stat in profile.purchasedBonuses) {
      if (profile.purchasedBonuses[stat]) {
        save.player.stats[stat] += 1;
      }
    }

    save.id = crypto.randomUUID();
    save.saved = false;
    save.createdAt = Date.now();
    save.updatedAt = Date.now();

    return this.normalizeSave(save);
  }

  saveNamedGame(save, name) {
    const saves = this.getAllSaves();

    save.name = name;
    save.saved = true;
    save.updatedAt = Date.now();

    const normalizedSave = this.normalizeSave(save);
    const existingIndex = saves.findIndex((s) => s.id === normalizedSave.id);

    if (existingIndex >= 0) {
      saves[existingIndex] = normalizedSave;
    } else {
      saves.push(normalizedSave);
    }

    this.saveAllSaves(saves);
    return normalizedSave;
  }

  updateExistingSave(save) {
    const saves = this.getAllSaves();
    const index = saves.findIndex((s) => s.id === save.id);

    if (index === -1) return false;

    save.updatedAt = Date.now();
    saves[index] = this.normalizeSave(save);
    this.saveAllSaves(saves);
    return true;
  }

  getSaveById(id) {
    const found = this.getAllSaves().find((s) => s.id === id) || null;
    return found ? this.normalizeSave(found) : null;
  }

  deleteSave(id) {
    const saves = this.getAllSaves().filter((s) => s.id !== id);
    this.saveAllSaves(saves);
  }
}