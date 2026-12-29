import type { GarmentCategory } from "../types/garments.types";

export const GARMENTS_QUERY_KEY = "garments" as const;
export const GARMENT_QUERY_KEY = "garment" as const;
export const WEAR_EVENTS_QUERY_KEY = "wear-events" as const;

export const CATEGORY_LABELS: Record<GarmentCategory, string> = {
  tops: "Tops",
  bottoms: "Bottoms",
  outerwear: "Outerwear",
  "one-pieces": "One-pieces",
  shoes: "Shoes",
  accessories: "Accessories",
  sportswear: "Sportswear",
};

export const SUBCATEGORIES: Record<GarmentCategory, string[]> = {
  tops: ["t-shirts", "shirts", "polos", "sweaters"],
  bottoms: ["jeans", "trousers", "shorts", "skirts"],
  outerwear: ["jackets", "blazers", "coats"],
  "one-pieces": ["dresses", "jumpsuits"],
  shoes: ["sneakers", "boots", "dress-shoes", "sandals"],
  accessories: ["watches", "belts", "glasses", "bags"],
  sportswear: ["technical-tees", "leggings", "tracksuits"],
};

export const SUBCATEGORY_LABELS: Record<string, string> = {
  "t-shirts": "T-shirts",
  shirts: "Shirts",
  polos: "Polos",
  sweaters: "Sweaters",
  jeans: "Jeans",
  trousers: "Trousers",
  shorts: "Shorts",
  skirts: "Skirts",
  jackets: "Jackets",
  blazers: "Blazers",
  coats: "Coats",
  dresses: "Dresses",
  jumpsuits: "Jumpsuits",
  sneakers: "Sneakers",
  boots: "Boots",
  "dress-shoes": "Dress shoes",
  sandals: "Sandals",
  watches: "Watches",
  belts: "Belts",
  glasses: "Glasses",
  bags: "Bags",
  "technical-tees": "Technical tees",
  leggings: "Leggings",
  tracksuits: "Tracksuits",
};

export const SEASON_OPTIONS = ["spring", "summer", "autumn", "winter"] as const;
export const SEASON_LABELS: Record<(typeof SEASON_OPTIONS)[number], string> = {
  spring: "Spring",
  summer: "Summer",
  autumn: "Autumn",
  winter: "Winter",
};

export const STYLE_OPTIONS = ["casual", "smart-casual", "formal", "streetwear", "sport"] as const;
export const STYLE_LABELS: Record<(typeof STYLE_OPTIONS)[number], string> = {
  casual: "Casual",
  "smart-casual": "Smart casual",
  formal: "Formal",
  streetwear: "Streetwear",
  sport: "Sport",
};
