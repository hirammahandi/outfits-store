import { useMemo } from "react";
import { useRouter } from "expo-router";
import { useShallow } from "zustand/react/shallow";
import { GARMENTS_QUERY_KEY } from "@/features/garments/constants/garments.constants";
import { listGarments, seedDevGarments } from "@/features/garments/services/garments.service";
import { getWardrobeDatabase } from "@/lib/db/wardrobe-db.service";
import { useQuery } from "@/lib/query/hooks";
import { ClientRoutes } from "@/shared/routes";
import { useWardrobeFiltersStore } from "../stores/wardrobe-filters.store";
import { filterGarments } from "../utils/wardrobe.utils";

export const WARDROBE_BOOTSTRAP_QUERY_KEY = "wardrobe-bootstrap" as const;

export const useWardrobe = () => {
  const router = useRouter();
  const filters = useWardrobeFiltersStore(
    useShallow((state) => ({
      query: state.query,
      category: state.category,
      color: state.color,
      brand: state.brand,
      season: state.season,
      style: state.style,
      favoritesOnly: state.favoritesOnly,
      sortByWear: state.sortByWear,
      setQuery: state.setQuery,
      setCategory: state.setCategory,
      setColor: state.setColor,
      setBrand: state.setBrand,
      setSeason: state.setSeason,
      setStyle: state.setStyle,
      setFavoritesOnly: state.setFavoritesOnly,
      setSortByWear: state.setSortByWear,
    })),
  );

  const bootstrapQuery = useQuery({
    queryKey: [WARDROBE_BOOTSTRAP_QUERY_KEY],
    queryFn: async () => {
      await getWardrobeDatabase();
      await seedDevGarments();
      return true;
    },
  });

  const garmentsQuery = useQuery({
    queryKey: [GARMENTS_QUERY_KEY],
    queryFn: listGarments,
    enabled: bootstrapQuery.isSuccess,
  });

  const garments = useMemo(
    () => filterGarments(garmentsQuery.data?.data ?? [], filters),
    [garmentsQuery.data?.data, filters],
  );

  return {
    states: {
      garments,
      totalCount: garmentsQuery.data?.data.length ?? 0,
      isLoading: bootstrapQuery.isLoading || garmentsQuery.isLoading,
      error: garmentsQuery.error ?? bootstrapQuery.error,
      filters,
    },
    actions: {
      handleQueryChange: filters.setQuery,
      handleCategoryChange: filters.setCategory,
      handleColorChange: filters.setColor,
      handleBrandChange: filters.setBrand,
      handleSeasonChange: filters.setSeason,
      handleStyleChange: filters.setStyle,
      handleFavoritesOnlyChange: filters.setFavoritesOnly,
      handleSortByWearChange: filters.setSortByWear,
      handleOpenGarment: (garmentId: string) => router.push(`/garments/${garmentId}`),
      handleAddGarment: () => router.push(ClientRoutes.GarmentNew),
      handleScanGarment: () => router.push(ClientRoutes.Scan),
    },
  };
};
