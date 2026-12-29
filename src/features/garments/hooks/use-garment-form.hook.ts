import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import type { SubmitHandler } from "react-hook-form";
import { useForm } from "react-hook-form";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import {
  GARMENT_QUERY_KEY,
  GARMENTS_QUERY_KEY,
} from "@/features/garments/constants/garments.constants";
import { garmentFormSchema, type GarmentFormSchema } from "@/features/garments/schemas/garments.schema";
import { createGarment, getGarmentById, updateGarment } from "@/features/garments/services/garments.service";
import type { Garment } from "@/features/garments/types/garments.types";
import { prependToCacheList, setCacheData, updateInCacheList } from "@/lib/query/cache";
import { useMutation, useQuery, useQueryClient } from "@/lib/query/hooks";

type UseGarmentFormParams = {
  garmentId?: string;
  initialImageUri?: string | null;
  initialValues?: Partial<GarmentFormSchema>;
};

const emptyValues: GarmentFormSchema = {
  name: "",
  category: "tops",
  subcategory: "t-shirts",
  colorName: "",
  brand: "",
  seasons: [],
  styles: [],
  notes: "",
};

const mapGarmentToForm = (garment: Garment): GarmentFormSchema => ({
  name: garment.name,
  category: garment.category,
  subcategory: garment.subcategory,
  colorName: garment.colors[0]?.name ?? "",
  brand: garment.brand ?? "",
  seasons: garment.seasons,
  styles: garment.styles,
  notes: garment.notes ?? "",
});

export const useGarmentForm = ({ garmentId, initialImageUri, initialValues }: UseGarmentFormParams) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [imageUri, setImageUri] = useState<string | null>(initialImageUri ?? null);
  const [rootError, setRootError] = useState<string | null>(null);

  const garmentQuery = useQuery({
    queryKey: [GARMENT_QUERY_KEY, garmentId],
    queryFn: () => getGarmentById(garmentId ?? ""),
    enabled: Boolean(garmentId),
  });

  const form = useForm<GarmentFormSchema>({
    resolver: zodResolver(garmentFormSchema),
    defaultValues: { ...emptyValues, ...initialValues },
  });

  useEffect(
    function hydrateGarmentFormEffect() {
      if (garmentQuery.data) {
        form.reset(mapGarmentToForm(garmentQuery.data));
        setImageUri(garmentQuery.data.catalogImageUri ?? garmentQuery.data.originalImageUri);
      }
    },
    [form, garmentQuery.data],
  );

  const createGarmentMutation = useMutation({
    mutationFn: createGarment,
    onSuccess: (garment) => {
      prependToCacheList(queryClient, [GARMENTS_QUERY_KEY], garment);
      setCacheData(queryClient, [GARMENT_QUERY_KEY, garment.id], garment);
      router.replace(`/garments/${garment.id}`);
    },
  });

  const updateGarmentMutation = useMutation({
    mutationFn: (values: Parameters<typeof updateGarment>[1]) => updateGarment(garmentId ?? "", values),
    onSuccess: (garment) => {
      updateInCacheList(queryClient, [GARMENTS_QUERY_KEY], garment);
      setCacheData(queryClient, [GARMENT_QUERY_KEY, garment.id], garment);
      router.back();
    },
  });

  const handlePickFromLibrary = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setRootError("Allow photo library access to choose a photo.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
    });
    if (!result.canceled) {
      setImageUri(result.assets[0]?.uri ?? null);
    }
  };

  const handlePickFromCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      setRootError("Allow camera access to photograph the garment.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"],
      quality: 0.8,
    });
    if (!result.canceled) {
      setImageUri(result.assets[0]?.uri ?? null);
    }
  };

  const handleSaveGarment: SubmitHandler<GarmentFormSchema> = async (formValues) => {
    setRootError(null);
    const payload = {
      name: formValues.name,
      category: formValues.category,
      subcategory: formValues.subcategory,
      colors: [{ name: formValues.colorName, hex: garmentQuery.data?.colors[0]?.hex ?? "#CCCCCC" }],
      brand: formValues.brand || null,
      seasons: formValues.seasons,
      styles: formValues.styles,
      notes: formValues.notes || null,
      originalImageUri: imageUri,
      catalogImageUri: garmentId ? garmentQuery.data?.catalogImageUri : imageUri,
    };

    try {
      if (garmentId) {
        await updateGarmentMutation.mutateAsync(payload);
        return;
      }
      await createGarmentMutation.mutateAsync(payload);
    } catch {
      setRootError("Could not save the garment. Try again.");
    }
  };

  return {
    states: {
      form,
      imageUri,
      isPending: createGarmentMutation.isPending || updateGarmentMutation.isPending,
      isLoading: Boolean(garmentId) && garmentQuery.isLoading,
      rootError,
    },
    actions: {
      handleSaveGarment: form.handleSubmit(handleSaveGarment),
      handlePickFromLibrary,
      handlePickFromCamera,
    },
  };
};
