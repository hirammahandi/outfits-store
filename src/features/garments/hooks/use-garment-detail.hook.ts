import { useState } from "react";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import {
  GARMENT_QUERY_KEY,
  GARMENTS_QUERY_KEY,
  WEAR_EVENTS_QUERY_KEY,
} from "@/features/garments/constants/garments.constants";
import {
  deleteGarment,
  getGarmentById,
  listWearEvents,
  registerGarmentWear,
  toggleGarmentFavorite,
  updateGarment,
} from "@/features/garments/services/garments.service";
import { enhanceGarmentImage, removeGarmentBackground } from "@/lib/ai/ai.service";
import { readFileAsBase64, writeBase64Image } from "@/lib/files/garment-files.service";
import { getIsOnline } from "@/lib/network/network.utils";
import { removeFromCacheList, setCacheData, updateInCacheList } from "@/lib/query/cache";
import { useMutation, useQuery, useQueryClient } from "@/lib/query/hooks";

export const useGarmentDetail = (garmentId: string) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [enhancePreviewUri, setEnhancePreviewUri] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const garmentQuery = useQuery({
    queryKey: [GARMENT_QUERY_KEY, garmentId],
    queryFn: () => getGarmentById(garmentId),
    enabled: Boolean(garmentId),
  });

  const wearEventsQuery = useQuery({
    queryKey: [WEAR_EVENTS_QUERY_KEY, garmentId],
    queryFn: () => listWearEvents(garmentId),
    enabled: Boolean(garmentId),
  });

  const syncGarment = (garment: NonNullable<typeof garmentQuery.data>) => {
    setCacheData(queryClient, [GARMENT_QUERY_KEY, garmentId], garment);
    updateInCacheList(queryClient, [GARMENTS_QUERY_KEY], garment);
  };

  const favoriteMutation = useMutation({
    mutationFn: () => toggleGarmentFavorite(garmentId),
    onSuccess: syncGarment,
  });

  const wearMutation = useMutation({
    mutationFn: () => registerGarmentWear(garmentId),
    onSuccess: (garment) => {
      syncGarment(garment);
      void queryClient.invalidateQueries({ queryKey: [WEAR_EVENTS_QUERY_KEY, garmentId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteGarment(garmentId),
    onSuccess: () => {
      removeFromCacheList(queryClient, [GARMENTS_QUERY_KEY], garmentId);
      router.replace("/wardrobe");
    },
  });

  const replaceImageMutation = useMutation({
    mutationFn: async (uri: string) => {
      const online = await getIsOnline();
      let catalogImageUri = uri;
      if (online) {
        const imageBase64 = await readFileAsBase64(uri);
        const removed = await removeGarmentBackground(imageBase64);
        if (removed.success && removed.data?.imageBase64) {
          catalogImageUri = await writeBase64Image(removed.data.imageBase64, `garments/${garmentId}`, `catalog-${Date.now()}.png`);
        }
      }
      return updateGarment(garmentId, { originalImageUri: uri, catalogImageUri });
    },
    onSuccess: syncGarment,
  });

  const enhanceMutation = useMutation({
    mutationFn: async () => {
      const garment = garmentQuery.data;
      const sourceUri = garment?.catalogImageUri ?? garment?.originalImageUri;
      if (!sourceUri) {
        throw new Error("missing-image");
      }
      const online = await getIsOnline();
      if (!online) {
        throw new Error("offline");
      }
      const imageBase64 = await readFileAsBase64(sourceUri);
      const response = await enhanceGarmentImage(imageBase64);
      if (!response.success || !response.data?.imageBase64) {
        throw new Error(response.errors[0] ?? "enhance");
      }
      return writeBase64Image(response.data.imageBase64, `garments/${garmentId}`, `enhance-preview-${Date.now()}.png`);
    },
    onSuccess: (uri) => {
      setEnhancePreviewUri(uri);
      setStatusMessage(null);
    },
    onError: (error) => {
      const message = error instanceof Error ? error.message : "";
      if (message === "offline") {
        setStatusMessage("A connection is required to enhance the image. The rest of the wardrobe remains available.");
        return;
      }
      setStatusMessage("Could not enhance the image. Try again.");
    },
  });

  const acceptEnhanceMutation = useMutation({
    mutationFn: async () => {
      if (!enhancePreviewUri) {
        throw new Error("missing-preview");
      }
      return updateGarment(garmentId, { catalogImageUri: enhancePreviewUri });
    },
    onSuccess: (garment) => {
      syncGarment(garment);
      setEnhancePreviewUri(null);
    },
  });

  const handleReplaceFromLibrary = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setStatusMessage("Allow photo library access to replace the image.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.8 });
    if (!result.canceled && result.assets[0]?.uri) {
      await replaceImageMutation.mutateAsync(result.assets[0].uri);
    }
  };

  const handleReplaceFromCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      setStatusMessage("Allow camera access to replace the image.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 0.8 });
    if (!result.canceled && result.assets[0]?.uri) {
      await replaceImageMutation.mutateAsync(result.assets[0].uri);
    }
  };

  return {
    states: {
      garment: garmentQuery.data,
      wearEvents: wearEventsQuery.data ?? [],
      isLoading: garmentQuery.isLoading,
      error: garmentQuery.error,
      enhancePreviewUri,
      statusMessage,
      isFavoritePending: favoriteMutation.isPending,
      isWearPending: wearMutation.isPending,
      isDeletePending: deleteMutation.isPending,
      isReplacePending: replaceImageMutation.isPending,
      isEnhancePending: enhanceMutation.isPending,
      isAcceptEnhancePending: acceptEnhanceMutation.isPending,
    },
    actions: {
      handleToggleFavorite: () => favoriteMutation.mutate(),
      handleRegisterWear: () => wearMutation.mutate(),
      handleDeleteGarment: () => deleteMutation.mutate(),
      handleEditGarment: () => router.push(`/garments/${garmentId}/edit`),
      handleReplaceFromLibrary,
      handleReplaceFromCamera,
      handleEnhanceImage: () => enhanceMutation.mutate(),
      handleAcceptEnhance: () => acceptEnhanceMutation.mutate(),
      handleDiscardEnhance: () => setEnhancePreviewUri(null),
    },
  };
};
