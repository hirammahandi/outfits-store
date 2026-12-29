import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import type { SubmitHandler } from "react-hook-form";
import { useForm } from "react-hook-form";
import { useRouter } from "expo-router";
import { GARMENTS_QUERY_KEY } from "@/features/garments/constants/garments.constants";
import { listGarments } from "@/features/garments/services/garments.service";
import { generateStylistOutfits } from "@/lib/ai/ai.service";
import { getIsOnline } from "@/lib/network/network.utils";
import { useMutation, useQuery } from "@/lib/query/hooks";
import { stylistFormSchema, type StylistFormSchema } from "../schemas/stylist.schema";

export const useStylist = () => {
  const router = useRouter();
  const [proposals, setProposals] = useState<{ name: string; garmentIds: string[] }[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const garmentsQuery = useQuery({
    queryKey: [GARMENTS_QUERY_KEY],
    queryFn: listGarments,
  });

  const form = useForm<StylistFormSchema>({
    resolver: zodResolver(stylistFormSchema),
    defaultValues: {
      occasion: "casual",
      season: "spring",
      style: "casual",
      anchorGarmentId: "",
    },
  });

  const garments = garmentsQuery.data?.data ?? [];
  const hasTop = garments.some((garment) => garment.category === "tops" || garment.category === "one-pieces");
  const hasBottom = garments.some((garment) => garment.category === "bottoms" || garment.category === "one-pieces");
  const wardrobeReady = hasTop && hasBottom;

  const stylistMutation = useMutation({
    mutationFn: async (formValues: StylistFormSchema) => {
      const online = await getIsOnline();
      if (!online) {
        throw new Error("offline");
      }
      return generateStylistOutfits({
        occasion: formValues.occasion,
        season: formValues.season,
        style: formValues.style,
        anchorGarmentId: formValues.anchorGarmentId || undefined,
        inventory: garments.map((garment) => ({
          id: garment.id,
          name: garment.name,
          category: garment.category,
          subcategory: garment.subcategory,
          colors: garment.colors,
          styles: garment.styles,
          seasons: garment.seasons,
        })),
      });
    },
  });

  const handleGenerateOutfits: SubmitHandler<StylistFormSchema> = async (formValues) => {
    setStatusMessage(null);
    if (!wardrobeReady) {
      setStatusMessage("Add at least one top and one bottom.");
      return;
    }

    try {
      const response = await stylistMutation.mutateAsync(formValues);
      if (!response.success) {
        setStatusMessage(response.errors[0] ?? "Could not generate outfits.");
        return;
      }
      const localIds = new Set(garments.map((garment) => garment.id));
      const nextProposals = (response.data?.outfits ?? [])
        .map((outfit) => ({
          ...outfit,
          garmentIds: outfit.garmentIds.filter((id) => localIds.has(id)),
        }))
        .filter((outfit) => outfit.garmentIds.length > 0);
      setProposals(nextProposals);
      if (nextProposals.length === 0) {
        setStatusMessage("No combinations were found with the garments in your wardrobe.");
      }
    } catch (error) {
      if (error instanceof Error && error.message === "offline") {
        setStatusMessage("The stylist needs a connection. Wardrobe and outfits remain available.");
        return;
      }
      setStatusMessage("Could not generate outfits. Try again.");
    }
  };

  return {
    states: {
      form,
      garments,
      proposals,
      wardrobeReady,
      statusMessage,
      isLoading: garmentsQuery.isLoading,
      isPending: stylistMutation.isPending,
    },
    actions: {
      handleGenerateOutfits: form.handleSubmit(handleGenerateOutfits),
      handleOpenProposal: (garmentIds: string[]) =>
        router.push({
          pathname: "/outfits/new",
          params: { garmentIds: garmentIds.join(",") },
        }),
    },
  };
};
