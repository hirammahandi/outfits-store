import type { Garment, GarmentRow } from "../types/garments.types";

const parseJsonArray = <T,>(value: string, fallback: T[]): T[] => {
  try {
    const parsed = JSON.parse(value) as T[];
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

export const mapGarmentRow = (row: GarmentRow): Garment => ({
  id: row.id,
  name: row.name,
  category: row.category as Garment["category"],
  subcategory: row.subcategory,
  colors: parseJsonArray(row.colors, []),
  pattern: row.pattern,
  material: row.material,
  brand: row.brand,
  styles: parseJsonArray(row.styles, []),
  seasons: parseJsonArray(row.seasons, []),
  occasions: parseJsonArray(row.occasions, []),
  fit: row.fit,
  formality: row.formality,
  favorite: row.favorite === 1,
  wearCount: row.wear_count,
  notes: row.notes,
  originalImageUri: row.original_image_uri,
  catalogImageUri: row.catalog_image_uri,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});
