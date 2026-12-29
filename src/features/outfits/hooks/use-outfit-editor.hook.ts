import { useEffect, useMemo, useRef } from "react";
import { useRouter } from "expo-router";
import { captureRef } from "react-native-view-shot";
import { useShallow } from "zustand/react/shallow";
import { GARMENTS_QUERY_KEY } from "@/features/garments/constants/garments.constants";
import { listGarments } from "@/features/garments/services/garments.service";
import { OUTFIT_QUERY_KEY, OUTFITS_QUERY_KEY } from "@/features/outfits/constants/outfits.constants";
import { getOutfitById, saveOutfit } from "@/features/outfits/services/outfits.service";
import { persistLocalImage } from "@/lib/files/garment-files.service";
import { prependToCacheList, setCacheData, updateInCacheList } from "@/lib/query/cache";
import { useMutation, useQuery, useQueryClient } from "@/lib/query/hooks";
import { createEditorItem, useOutfitEditorStore } from "../stores/outfit-editor.store";
import { getGarmentImageUri } from "@/features/wardrobe/utils/wardrobe.utils";

type UseOutfitEditorParams = {
  outfitId?: string;
};

export const useOutfitEditor = ({ outfitId }: UseOutfitEditorParams) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const canvasRef = useRef(null);

  const editor = useOutfitEditorStore(
    useShallow((state) => ({
      name: state.name,
      items: state.items,
      selectedLocalId: state.selectedLocalId,
      past: state.past,
      future: state.future,
      setName: state.setName,
      hydrate: state.hydrate,
      addItem: state.addItem,
      updateItem: state.updateItem,
      selectItem: state.selectItem,
      removeSelected: state.removeSelected,
      replaceSelectedGarment: state.replaceSelectedGarment,
      bringForward: state.bringForward,
      sendBackward: state.sendBackward,
      bringToFront: state.bringToFront,
      undo: state.undo,
      redo: state.redo,
      resetEditor: state.resetEditor,
    })),
  );

  const garmentsQuery = useQuery({
    queryKey: [GARMENTS_QUERY_KEY],
    queryFn: listGarments,
  });

  const outfitQuery = useQuery({
    queryKey: [OUTFIT_QUERY_KEY, outfitId],
    queryFn: () => getOutfitById(outfitId ?? ""),
    enabled: Boolean(outfitId),
  });

  useEffect(
    function hydrateOutfitEditorEffect() {
      if (outfitQuery.data) {
        editor.hydrate(
          outfitQuery.data.name,
          outfitQuery.data.items.map((item) => ({
            localId: item.id,
            garmentId: item.garmentId,
            x: item.x,
            y: item.y,
            scale: item.scale,
            rotation: item.rotation,
            zIndex: item.zIndex,
          })),
        );
        return;
      }
      if (!outfitId) {
        editor.resetEditor();
      }
    },
    [outfitId, outfitQuery.data],
  );

  const garmentsById = useMemo(() => {
    return new Map((garmentsQuery.data?.data ?? []).map((garment) => [garment.id, garment]));
  }, [garmentsQuery.data?.data]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      let previewUri: string | null = null;
      if (canvasRef.current) {
        const captured = await captureRef(canvasRef, { format: "png", quality: 1, result: "tmpfile" });
        previewUri = await persistLocalImage(captured, "outfits", `preview-${Date.now()}.png`);
      }

      return saveOutfit({
        id: outfitId,
        name: editor.name.trim() || "Outfit",
        previewUri,
        items: editor.items.map((item) => ({
          garmentId: item.garmentId,
          x: item.x,
          y: item.y,
          scale: item.scale,
          rotation: item.rotation,
          zIndex: item.zIndex,
        })),
      });
    },
    onSuccess: (outfit) => {
      if (outfitId) {
        updateInCacheList(queryClient, [OUTFITS_QUERY_KEY], outfit);
      } else {
        prependToCacheList(queryClient, [OUTFITS_QUERY_KEY], outfit);
      }
      setCacheData(queryClient, [OUTFIT_QUERY_KEY, outfit.id], outfit);
      router.replace(`/outfits/${outfit.id}`);
    },
  });

  const selectedItem = editor.items.find((item) => item.localId === editor.selectedLocalId) ?? null;
  const selectedGarment = selectedItem ? garmentsById.get(selectedItem.garmentId) : undefined;
  const replacementOptions = (garmentsQuery.data?.data ?? []).filter(
    (garment) => selectedGarment && garment.category === selectedGarment.category && garment.id !== selectedGarment.id,
  );

  return {
    states: {
      canvasRef,
      name: editor.name,
      items: editor.items,
      selectedLocalId: editor.selectedLocalId,
      garments: garmentsQuery.data?.data ?? [],
      garmentsById,
      replacementOptions,
      canUndo: editor.past.length > 0,
      canRedo: editor.future.length > 0,
      isLoading: garmentsQuery.isLoading || (Boolean(outfitId) && outfitQuery.isLoading),
      isSaving: saveMutation.isPending,
    },
    actions: {
      handleNameChange: editor.setName,
      handleAddGarment: (garmentId: string) => editor.addItem(createEditorItem(garmentId, editor.items.length)),
      handleSelectItem: editor.selectItem,
      handleTransformItem: (localId: string, patch: { x?: number; y?: number; scale?: number; rotation?: number }) =>
        editor.updateItem(localId, patch),
      handleRemoveSelected: editor.removeSelected,
      handleReplaceSelected: editor.replaceSelectedGarment,
      handleBringForward: editor.bringForward,
      handleSendBackward: editor.sendBackward,
      handleBringToFront: editor.bringToFront,
      handleUndo: editor.undo,
      handleRedo: editor.redo,
      handleSaveOutfit: () => saveMutation.mutate(),
      getGarmentImageUri,
    },
  };
};
