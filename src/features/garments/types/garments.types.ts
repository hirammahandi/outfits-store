export const GARMENT_CATEGORIES = [
  "tops",
  "bottoms",
  "outerwear",
  "one-pieces",
  "shoes",
  "accessories",
  "sportswear",
] as const;

export type GarmentCategory = (typeof GARMENT_CATEGORIES)[number];

export type GarmentColor = {
  name: string;
  hex: string;
};

export type Garment = {
  id: string;
  name: string;
  category: GarmentCategory;
  subcategory: string;
  colors: GarmentColor[];
  pattern: string | null;
  material: string | null;
  brand: string | null;
  styles: string[];
  seasons: string[];
  occasions: string[];
  fit: string | null;
  formality: number | null;
  favorite: boolean;
  wearCount: number;
  notes: string | null;
  originalImageUri: string | null;
  catalogImageUri: string | null;
  createdAt: string;
  updatedAt: string;
};

export type GarmentImage = {
  id: string;
  garmentId: string;
  kind: "original" | "catalog" | "enhanced";
  uri: string;
  createdAt: string;
};

export type WearEvent = {
  id: string;
  garmentId: string;
  wornAt: string;
};

export type CreateGarmentInput = {
  name: string;
  category: GarmentCategory;
  subcategory: string;
  colors: GarmentColor[];
  pattern?: string | null;
  material?: string | null;
  brand?: string | null;
  styles?: string[];
  seasons?: string[];
  occasions?: string[];
  fit?: string | null;
  formality?: number | null;
  notes?: string | null;
  originalImageUri?: string | null;
  catalogImageUri?: string | null;
};

export type UpdateGarmentInput = Partial<CreateGarmentInput> & {
  favorite?: boolean;
};

export type GarmentRow = {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  colors: string;
  pattern: string | null;
  material: string | null;
  brand: string | null;
  styles: string;
  seasons: string;
  occasions: string;
  fit: string | null;
  formality: number | null;
  favorite: number;
  wear_count: number;
  notes: string | null;
  original_image_uri: string | null;
  catalog_image_uri: string | null;
  created_at: string;
  updated_at: string;
};
