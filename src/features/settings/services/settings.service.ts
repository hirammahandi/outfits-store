import Storage from "expo-sqlite/kv-store";
import { persistLocalImage, deleteFolder } from "@/lib/files/garment-files.service";
import { resetWardrobeDatabase } from "@/lib/db/wardrobe-db.service";
import { THEME_PREFERENCE_KEY, TRY_ON_PHOTO_KEY, type ThemePreference } from "../constants/settings.constants";

export const getSettings = async () => {
  const theme = ((await Storage.getItem(THEME_PREFERENCE_KEY)) as ThemePreference | null) ?? "system";
  const tryOnPhotoUri = await Storage.getItem(TRY_ON_PHOTO_KEY);
  return { theme, tryOnPhotoUri };
};

export const saveThemePreference = async (theme: ThemePreference) => {
  await Storage.setItem(THEME_PREFERENCE_KEY, theme);
  return theme;
};

export const saveTryOnPhoto = async (uri: string) => {
  const persisted = await persistLocalImage(uri, "profile", "try-on.jpg");
  await Storage.setItem(TRY_ON_PHOTO_KEY, persisted);
  return persisted;
};

export const clearLocalWardrobe = async () => {
  await resetWardrobeDatabase();
  await deleteFolder("garments");
  await deleteFolder("outfits");
  await deleteFolder("exports");
  await deleteFolder("scan");
};
