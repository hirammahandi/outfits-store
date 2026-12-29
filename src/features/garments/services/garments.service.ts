import { mapGarmentRow } from "@/features/garments/adapters/garments.adapter";
import type {
  CreateGarmentInput,
  Garment,
  GarmentRow,
  UpdateGarmentInput,
  WearEvent,
} from "@/features/garments/types/garments.types";
import { getWardrobeDatabase } from "@/lib/db/wardrobe-db.service";
import { deleteFolder, persistLocalImage } from "@/lib/files/garment-files.service";
import { createId } from "@/shared/utils/id.utils";

const toJson = (value: unknown) => JSON.stringify(value ?? []);

export const listGarments = async (): Promise<{ data: Garment[] }> => {
  const db = await getWardrobeDatabase();
  const rows = await db.getAllAsync<GarmentRow>("SELECT * FROM garments ORDER BY created_at DESC");
  return { data: rows.map(mapGarmentRow) };
};

export const getGarmentById = async (garmentId: string): Promise<Garment | null> => {
  const db = await getWardrobeDatabase();
  const row = await db.getFirstAsync<GarmentRow>("SELECT * FROM garments WHERE id = ?", garmentId);
  return row ? mapGarmentRow(row) : null;
};

export const createGarment = async (input: CreateGarmentInput): Promise<Garment> => {
  const db = await getWardrobeDatabase();
  const id = createId();
  const now = new Date().toISOString();

  let originalImageUri = input.originalImageUri ?? null;
  let catalogImageUri = input.catalogImageUri ?? null;

  if (originalImageUri) {
    originalImageUri = await persistLocalImage(originalImageUri, `garments/${id}`, "original.jpg");
  }
  if (catalogImageUri) {
    catalogImageUri = await persistLocalImage(catalogImageUri, `garments/${id}`, "catalog.png");
  }

  await db.runAsync(
    `INSERT INTO garments (
      id, name, category, subcategory, colors, pattern, material, brand, styles, seasons, occasions,
      fit, formality, favorite, wear_count, notes, original_image_uri, catalog_image_uri, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, ?, ?, ?, ?, ?)`,
    id,
    input.name,
    input.category,
    input.subcategory,
    toJson(input.colors),
    input.pattern ?? null,
    input.material ?? null,
    input.brand ?? null,
    toJson(input.styles ?? []),
    toJson(input.seasons ?? []),
    toJson(input.occasions ?? []),
    input.fit ?? null,
    input.formality ?? null,
    input.notes ?? null,
    originalImageUri,
    catalogImageUri,
    now,
    now,
  );

  if (originalImageUri) {
    await db.runAsync(
      "INSERT INTO garment_images (id, garment_id, kind, uri, created_at) VALUES (?, ?, ?, ?, ?)",
      createId(),
      id,
      "original",
      originalImageUri,
      now,
    );
  }

  const garment = await getGarmentById(id);
  if (!garment) {
    throw new Error("Garment was not persisted");
  }
  return garment;
};

export const updateGarment = async (garmentId: string, input: UpdateGarmentInput): Promise<Garment> => {
  const current = await getGarmentById(garmentId);
  if (!current) {
    throw new Error("Garment not found");
  }

  const db = await getWardrobeDatabase();
  const now = new Date().toISOString();

  let originalImageUri = input.originalImageUri ?? current.originalImageUri;
  let catalogImageUri = input.catalogImageUri ?? current.catalogImageUri;

  if (input.originalImageUri && input.originalImageUri !== current.originalImageUri) {
    originalImageUri = await persistLocalImage(input.originalImageUri, `garments/${garmentId}`, `original-${Date.now()}.jpg`);
  }
  if (input.catalogImageUri && input.catalogImageUri !== current.catalogImageUri) {
    catalogImageUri = await persistLocalImage(input.catalogImageUri, `garments/${garmentId}`, `catalog-${Date.now()}.png`);
  }

  await db.runAsync(
    `UPDATE garments SET
      name = ?, category = ?, subcategory = ?, colors = ?, pattern = ?, material = ?, brand = ?,
      styles = ?, seasons = ?, occasions = ?, fit = ?, formality = ?, favorite = ?, notes = ?,
      original_image_uri = ?, catalog_image_uri = ?, updated_at = ?
    WHERE id = ?`,
    input.name ?? current.name,
    input.category ?? current.category,
    input.subcategory ?? current.subcategory,
    toJson(input.colors ?? current.colors),
    input.pattern === undefined ? current.pattern : input.pattern,
    input.material === undefined ? current.material : input.material,
    input.brand === undefined ? current.brand : input.brand,
    toJson(input.styles ?? current.styles),
    toJson(input.seasons ?? current.seasons),
    toJson(input.occasions ?? current.occasions),
    input.fit === undefined ? current.fit : input.fit,
    input.formality === undefined ? current.formality : input.formality,
    (input.favorite ?? current.favorite) ? 1 : 0,
    input.notes === undefined ? current.notes : input.notes,
    originalImageUri,
    catalogImageUri,
    now,
    garmentId,
  );

  const garment = await getGarmentById(garmentId);
  if (!garment) {
    throw new Error("Garment not found after update");
  }
  return garment;
};

export const deleteGarment = async (garmentId: string) => {
  const db = await getWardrobeDatabase();
  await db.runAsync("DELETE FROM garments WHERE id = ?", garmentId);
  await deleteFolder(`garments/${garmentId}`);
};

export const toggleGarmentFavorite = async (garmentId: string) => {
  const garment = await getGarmentById(garmentId);
  if (!garment) {
    throw new Error("Garment not found");
  }
  return updateGarment(garmentId, { favorite: !garment.favorite });
};

export const registerGarmentWear = async (garmentId: string): Promise<Garment> => {
  const db = await getWardrobeDatabase();
  const now = new Date().toISOString();
  await db.runAsync("INSERT INTO wear_events (id, garment_id, worn_at) VALUES (?, ?, ?)", createId(), garmentId, now);
  await db.runAsync("UPDATE garments SET wear_count = wear_count + 1, updated_at = ? WHERE id = ?", now, garmentId);
  const garment = await getGarmentById(garmentId);
  if (!garment) {
    throw new Error("Garment not found");
  }
  return garment;
};

export const listWearEvents = async (garmentId: string): Promise<WearEvent[]> => {
  const db = await getWardrobeDatabase();
  const rows = await db.getAllAsync<{ id: string; garment_id: string; worn_at: string }>(
    "SELECT * FROM wear_events WHERE garment_id = ? ORDER BY worn_at DESC LIMIT 10",
    garmentId,
  );
  return rows.map((row) => ({
    id: row.id,
    garmentId: row.garment_id,
    wornAt: row.worn_at,
  }));
};

export const seedDevGarments = async () => {
  if (!__DEV__) {
    return;
  }

  const existing = await listGarments();
  if (existing.data.length > 0) {
    return;
  }

  await createGarment({
    name: "White t-shirt",
    category: "tops",
    subcategory: "t-shirts",
    colors: [{ name: "White", hex: "#FFFFFF" }],
    styles: ["casual"],
    seasons: ["spring", "summer"],
  });
  await createGarment({
    name: "Jeans",
    category: "bottoms",
    subcategory: "jeans",
    colors: [{ name: "Blue", hex: "#1D4E89" }],
    styles: ["casual"],
    seasons: ["autumn", "winter", "spring"],
  });
};
