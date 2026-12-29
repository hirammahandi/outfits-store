import { registerGarmentWear } from "@/features/garments/services/garments.service";
import type { Outfit, OutfitItem, SaveOutfitInput } from "@/features/outfits/types/outfits.types";
import { getWardrobeDatabase } from "@/lib/db/wardrobe-db.service";
import { createId } from "@/shared/utils/id.utils";

type OutfitRow = {
  id: string;
  name: string;
  preview_uri: string | null;
  created_at: string;
  updated_at: string;
};

type OutfitItemRow = {
  id: string;
  outfit_id: string;
  garment_id: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  z_index: number;
};

const mapItem = (row: OutfitItemRow): OutfitItem => ({
  id: row.id,
  outfitId: row.outfit_id,
  garmentId: row.garment_id,
  x: row.x,
  y: row.y,
  scale: row.scale,
  rotation: row.rotation,
  zIndex: row.z_index,
});

const loadItems = async (outfitId: string) => {
  const db = await getWardrobeDatabase();
  const rows = await db.getAllAsync<OutfitItemRow>(
    "SELECT * FROM outfit_items WHERE outfit_id = ? ORDER BY z_index ASC",
    outfitId,
  );
  return rows.map(mapItem);
};

export const listOutfits = async (): Promise<{ data: Outfit[] }> => {
  const db = await getWardrobeDatabase();
  const rows = await db.getAllAsync<OutfitRow>("SELECT * FROM outfits ORDER BY updated_at DESC");
  const data = await Promise.all(
    rows.map(async (row) => ({
      id: row.id,
      name: row.name,
      previewUri: row.preview_uri,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      items: await loadItems(row.id),
    })),
  );
  return { data };
};

export const getOutfitById = async (outfitId: string): Promise<Outfit | null> => {
  const db = await getWardrobeDatabase();
  const row = await db.getFirstAsync<OutfitRow>("SELECT * FROM outfits WHERE id = ?", outfitId);
  if (!row) {
    return null;
  }
  return {
    id: row.id,
    name: row.name,
    previewUri: row.preview_uri,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    items: await loadItems(row.id),
  };
};

export const saveOutfit = async (input: SaveOutfitInput): Promise<Outfit> => {
  const db = await getWardrobeDatabase();
  const now = new Date().toISOString();
  const outfitId = input.id ?? createId();
  const existing = input.id ? await getOutfitById(input.id) : null;

  await db.withTransactionAsync(async () => {
    if (existing) {
      await db.runAsync(
        "UPDATE outfits SET name = ?, preview_uri = ?, updated_at = ? WHERE id = ?",
        input.name,
        input.previewUri ?? existing.previewUri,
        now,
        outfitId,
      );
      await db.runAsync("DELETE FROM outfit_items WHERE outfit_id = ?", outfitId);
    } else {
      await db.runAsync(
        "INSERT INTO outfits (id, name, preview_uri, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
        outfitId,
        input.name,
        input.previewUri ?? null,
        now,
        now,
      );
    }

    for (const item of input.items) {
      await db.runAsync(
        `INSERT INTO outfit_items (id, outfit_id, garment_id, x, y, scale, rotation, z_index)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        createId(),
        outfitId,
        item.garmentId,
        item.x,
        item.y,
        item.scale,
        item.rotation,
        item.zIndex,
      );
    }
  });

  const outfit = await getOutfitById(outfitId);
  if (!outfit) {
    throw new Error("Outfit was not persisted");
  }
  return outfit;
};

export const duplicateOutfit = async (outfitId: string): Promise<Outfit> => {
  const outfit = await getOutfitById(outfitId);
  if (!outfit) {
    throw new Error("Outfit not found");
  }

  return saveOutfit({
    name: `${outfit.name} (copy)`,
    previewUri: outfit.previewUri,
    items: outfit.items.map((item) => ({
      garmentId: item.garmentId,
      x: item.x,
      y: item.y,
      scale: item.scale,
      rotation: item.rotation,
      zIndex: item.zIndex,
    })),
  });
};

export const deleteOutfit = async (outfitId: string) => {
  const db = await getWardrobeDatabase();
  await db.runAsync("DELETE FROM outfits WHERE id = ?", outfitId);
};

export const markOutfitWorn = async (outfitId: string) => {
  const outfit = await getOutfitById(outfitId);
  if (!outfit) {
    throw new Error("Outfit not found");
  }
  await Promise.all(outfit.items.map((item) => registerGarmentWear(item.garmentId)));
};
