import { useRef, useState } from "react";
import { useRouter } from "expo-router";
import { captureRef } from "react-native-view-shot";
import * as Sharing from "expo-sharing";
import { Asset, requestPermissionsAsync } from "expo-media-library";
import { GARMENTS_QUERY_KEY } from "@/features/garments/constants/garments.constants";
import { listGarments } from "@/features/garments/services/garments.service";
import { OUTFIT_QUERY_KEY, OUTFITS_QUERY_KEY } from "@/features/outfits/constants/outfits.constants";
import { deleteOutfit, duplicateOutfit, getOutfitById, markOutfitWorn } from "@/features/outfits/services/outfits.service";
import { improveOutfit } from "@/lib/ai/ai.service";
import { persistLocalImage } from "@/lib/files/garment-files.service";
import { getIsOnline } from "@/lib/network/network.utils";
import { prependToCacheList, removeFromCacheList } from "@/lib/query/cache";
import { useMutation, useQuery, useQueryClient } from "@/lib/query/hooks";
import { getGarmentImageUri } from "@/features/wardrobe/utils/wardrobe.utils";

export const useOutfitDetail = (outfitId: string) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const canvasRef = useRef(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<
    { action: "replace" | "add" | "remove"; garmentId: string; replacementId?: string; reason: string }[]
  >([]);

  const outfitQuery = useQuery({
    queryKey: [OUTFIT_QUERY_KEY, outfitId],
    queryFn: () => getOutfitById(outfitId),
    enabled: Boolean(outfitId),
  });

  const garmentsQuery = useQuery({
    queryKey: [GARMENTS_QUERY_KEY],
    queryFn: listGarments,
  });

  const garmentsById = new Map((garmentsQuery.data?.data ?? []).map((garment) => [garment.id, garment]));

  const exportCanvas = async () => {
    if (!canvasRef.current) {
      throw new Error("missing-canvas");
    }
    const captured = await captureRef(canvasRef, { format: "png", quality: 1, result: "tmpfile" });
    return persistLocalImage(captured, "exports", `outfit-${outfitId}-${Date.now()}.png`);
  };

  const duplicateMutation = useMutation({
    mutationFn: () => duplicateOutfit(outfitId),
    onSuccess: (outfit) => {
      prependToCacheList(queryClient, [OUTFITS_QUERY_KEY], outfit);
      router.push(`/outfits/${outfit.id}`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteOutfit(outfitId),
    onSuccess: () => {
      removeFromCacheList(queryClient, [OUTFITS_QUERY_KEY], outfitId);
      router.replace("/outfits");
    },
  });

  const wearMutation = useMutation({
    mutationFn: () => markOutfitWorn(outfitId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [GARMENTS_QUERY_KEY] });
      setStatusMessage("Wear logged for the garments in this outfit.");
    },
  });

  const improveMutation = useMutation({
    mutationFn: async () => {
      const online = await getIsOnline();
      if (!online) {
        throw new Error("offline");
      }
      const outfit = outfitQuery.data;
      const inventory = (garmentsQuery.data?.data ?? []).map((garment) => ({
        id: garment.id,
        name: garment.name,
        category: garment.category,
        subcategory: garment.subcategory,
        colors: garment.colors,
        styles: garment.styles,
        seasons: garment.seasons,
      }));
      return improveOutfit({
        garmentIds: outfit?.items.map((item) => item.garmentId) ?? [],
        inventory,
      });
    },
    onSuccess: (response) => {
      if (!response.success) {
        setStatusMessage(response.errors[0] ?? "Could not get improvements.");
        return;
      }
      const localIds = new Set((garmentsQuery.data?.data ?? []).map((garment) => garment.id));
      setSuggestions(
        (response.data?.suggestions ?? []).filter((suggestion) => {
          if (suggestion.action === "replace") {
            return Boolean(suggestion.replacementId && localIds.has(suggestion.replacementId));
          }
          return localIds.has(suggestion.garmentId) || suggestion.action === "remove";
        }),
      );
    },
    onError: (error) => {
      if (error instanceof Error && error.message === "offline") {
        setStatusMessage("A connection is required to request improvements.");
        return;
      }
      setStatusMessage("Could not get improvements.");
    },
  });

  const handleShareOutfit = async () => {
    try {
      const uri = await exportCanvas();
      const available = await Sharing.isAvailableAsync();
      if (!available) {
        setStatusMessage("Sharing is not available on this device.");
        return;
      }
      await Sharing.shareAsync(uri);
    } catch {
      setStatusMessage("Could not share the outfit.");
    }
  };

  const handleSaveToGallery = async () => {
    try {
      const permission = await requestPermissionsAsync();
      if (permission.status !== "granted") {
        setStatusMessage("Allow photo library access to save the image.");
        return;
      }
      const uri = await exportCanvas();
      await Asset.create(uri);
      setStatusMessage("Image saved to the gallery.");
    } catch {
      setStatusMessage("Could not save the image.");
    }
  };

  return {
    states: {
      canvasRef,
      outfit: outfitQuery.data,
      garmentsById,
      isLoading: outfitQuery.isLoading || garmentsQuery.isLoading,
      statusMessage,
      suggestions,
      isImproving: improveMutation.isPending,
      getGarmentImageUri,
    },
    actions: {
      handleEditOutfit: () => router.push(`/outfits/${outfitId}/edit`),
      handleTryOn: () => router.push(`/try-on/${outfitId}`),
      handleDuplicateOutfit: () => duplicateMutation.mutate(),
      handleDeleteOutfit: () => deleteMutation.mutate(),
      handleMarkWorn: () => wearMutation.mutate(),
      handleShareOutfit,
      handleSaveToGallery,
      handleImproveOutfit: () => improveMutation.mutate(),
      handleApplySuggestion: (suggestion: (typeof suggestions)[number]) => {
        router.push({
          pathname: "/outfits/[outfitId]/edit",
          params: {
            outfitId,
            suggestionAction: suggestion.action,
            suggestionGarmentId: suggestion.garmentId,
            suggestionReplacementId: suggestion.replacementId ?? "",
          },
        });
      },
    },
  };
};
