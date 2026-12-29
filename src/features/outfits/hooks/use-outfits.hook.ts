import { useRouter } from "expo-router";
import { OUTFITS_QUERY_KEY } from "@/features/outfits/constants/outfits.constants";
import { deleteOutfit, duplicateOutfit, listOutfits } from "@/features/outfits/services/outfits.service";
import { prependToCacheList, removeFromCacheList } from "@/lib/query/cache";
import { useMutation, useQuery, useQueryClient } from "@/lib/query/hooks";

export const useOutfits = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const outfitsQuery = useQuery({
    queryKey: [OUTFITS_QUERY_KEY],
    queryFn: listOutfits,
  });

  const duplicateMutation = useMutation({
    mutationFn: duplicateOutfit,
    onSuccess: (outfit) => {
      prependToCacheList(queryClient, [OUTFITS_QUERY_KEY], outfit);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteOutfit,
    onSuccess: (_result, outfitId) => {
      removeFromCacheList(queryClient, [OUTFITS_QUERY_KEY], outfitId);
    },
  });

  return {
    states: {
      outfits: outfitsQuery.data?.data ?? [],
      isLoading: outfitsQuery.isLoading,
      error: outfitsQuery.error,
      isDuplicating: duplicateMutation.isPending,
      isDeleting: deleteMutation.isPending,
    },
    actions: {
      handleCreateOutfit: () => router.push("/outfits/new"),
      handleOpenOutfit: (outfitId: string) => router.push(`/outfits/${outfitId}`),
      handleDuplicateOutfit: (outfitId: string) => duplicateMutation.mutate(outfitId),
      handleDeleteOutfit: (outfitId: string) => deleteMutation.mutate(outfitId),
    },
  };
};
