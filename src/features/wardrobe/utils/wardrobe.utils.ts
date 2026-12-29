import type { Garment, GarmentCategory } from "@/features/garments/types/garments.types";

type WardrobeFilterValues = {
  query: string;
  category: GarmentCategory | "all";
  color: string;
  brand: string;
  season: string;
  style: string;
  favoritesOnly: boolean;
  sortByWear: boolean;
};

export const filterGarments = (garments: Garment[], filters: WardrobeFilterValues) => {
  const query = filters.query.trim().toLowerCase();

  const filtered = garments.filter((garment) => {
    if (filters.category !== "all" && garment.category !== filters.category) {
      return false;
    }
    if (query && !garment.name.toLowerCase().includes(query)) {
      return false;
    }
    if (filters.color && !garment.colors.some((color) => color.name.toLowerCase().includes(filters.color.toLowerCase()))) {
      return false;
    }
    if (filters.brand && !(garment.brand ?? "").toLowerCase().includes(filters.brand.toLowerCase())) {
      return false;
    }
    if (filters.season && !garment.seasons.includes(filters.season)) {
      return false;
    }
    if (filters.style && !garment.styles.includes(filters.style)) {
      return false;
    }
    if (filters.favoritesOnly && !garment.favorite) {
      return false;
    }
    return true;
  });

  if (filters.sortByWear) {
    return [...filtered].sort((left, right) => right.wearCount - left.wearCount);
  }

  return filtered;
};

export const getGarmentImageUri = (garment: Garment) => garment.catalogImageUri ?? garment.originalImageUri;
