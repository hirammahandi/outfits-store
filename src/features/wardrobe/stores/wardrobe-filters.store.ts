import { create } from "zustand";
import type { GarmentCategory } from "@/features/garments/types/garments.types";

type WardrobeFiltersState = {
  query: string;
  category: GarmentCategory | "all";
  color: string;
  brand: string;
  season: string;
  style: string;
  favoritesOnly: boolean;
  sortByWear: boolean;
};

type WardrobeFiltersAction = {
  setQuery: (query: string) => void;
  setCategory: (category: GarmentCategory | "all") => void;
  setColor: (color: string) => void;
  setBrand: (brand: string) => void;
  setSeason: (season: string) => void;
  setStyle: (style: string) => void;
  setFavoritesOnly: (favoritesOnly: boolean) => void;
  setSortByWear: (sortByWear: boolean) => void;
  resetFilters: () => void;
};

type WardrobeFiltersStore = WardrobeFiltersState & WardrobeFiltersAction;

const initialState: WardrobeFiltersState = {
  query: "",
  category: "all",
  color: "",
  brand: "",
  season: "",
  style: "",
  favoritesOnly: false,
  sortByWear: false,
};

export const useWardrobeFiltersStore = create<WardrobeFiltersStore>((set) => ({
  ...initialState,
  setQuery: (query) => set({ query }),
  setCategory: (category) => set({ category }),
  setColor: (color) => set({ color }),
  setBrand: (brand) => set({ brand }),
  setSeason: (season) => set({ season }),
  setStyle: (style) => set({ style }),
  setFavoritesOnly: (favoritesOnly) => set({ favoritesOnly }),
  setSortByWear: (sortByWear) => set({ sortByWear }),
  resetFilters: () => set(initialState),
}));
