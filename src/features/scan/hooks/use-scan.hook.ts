import { useRef, useState } from "react";
import { CameraView } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useShallow } from "zustand/react/shallow";
import { GARMENTS_QUERY_KEY } from "@/features/garments/constants/garments.constants";
import { garmentFormSchema, type GarmentFormSchema } from "@/features/garments/schemas/garments.schema";
import { createGarment } from "@/features/garments/services/garments.service";
import { classifyGarmentImage, removeGarmentBackground } from "@/lib/ai/ai.service";
import { readFileAsBase64, writeBase64Image } from "@/lib/files/garment-files.service";
import { getIsOnline } from "@/lib/network/network.utils";
import { prependToCacheList } from "@/lib/query/cache";
import { useMutation, useQueryClient } from "@/lib/query/hooks";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useScanStore } from "../stores/scan.store";

export const useScan = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const cameraRef = useRef<CameraView>(null);
  const [cameraReady, setCameraReady] = useState(false);

  const scan = useScanStore(
    useShallow((state) => ({
      step: state.step,
      originalUri: state.originalUri,
      catalogUri: state.catalogUri,
      classification: state.classification,
      pipelineError: state.pipelineError,
      setStep: state.setStep,
      setOriginalUri: state.setOriginalUri,
      setCatalogUri: state.setCatalogUri,
      setClassification: state.setClassification,
      setPipelineError: state.setPipelineError,
      resetScan: state.resetScan,
    })),
  );

  const form = useForm<GarmentFormSchema>({
    resolver: zodResolver(garmentFormSchema),
    defaultValues: {
      name: "",
      category: "tops",
      subcategory: "t-shirts",
      colorName: "",
      brand: "",
      seasons: [],
      styles: [],
      notes: "",
    },
  });

  const analyzeMutation = useMutation({
    mutationFn: async (uri: string) => {
      const online = await getIsOnline();
      if (!online) {
        throw new Error("offline");
      }
      const imageBase64 = await readFileAsBase64(uri);
      const [classification, background] = await Promise.all([
        classifyGarmentImage(imageBase64),
        removeGarmentBackground(imageBase64),
      ]);
      return { classification, background };
    },
  });

  const saveMutation = useMutation({
    mutationFn: createGarment,
    onSuccess: (garment) => {
      prependToCacheList(queryClient, [GARMENTS_QUERY_KEY], garment);
      scan.resetScan();
      router.replace(`/garments/${garment.id}`);
    },
  });

  const applyClassification = (classification: NonNullable<typeof scan.classification>) => {
    form.reset({
      name: classification.name,
      category: classification.category,
      subcategory: classification.subcategory,
      colorName: classification.colors[0]?.name ?? "",
      brand: "",
      seasons: classification.seasons,
      styles: classification.styles,
      notes: classification.material ? `Material: ${classification.material}` : "",
    });
  };

  const handleAnalyzeImage = async (uri: string) => {
    scan.setOriginalUri(uri);
    scan.setStep("analyze");
    scan.setPipelineError(null);

    try {
      const result = await analyzeMutation.mutateAsync(uri);
      if (result.classification.success && result.classification.data) {
        scan.setClassification(result.classification.data);
        applyClassification(result.classification.data);
      } else {
        scan.setPipelineError(result.classification.errors[0] ?? "Could not classify the garment.");
      }

      if (result.background.success && result.background.data?.imageBase64) {
        const catalogUri = await writeBase64Image(result.background.data.imageBase64, "scan", `catalog-${Date.now()}.png`);
        scan.setCatalogUri(catalogUri);
      }

      scan.setStep("confirm");
    } catch (error) {
      const message = error instanceof Error && error.message === "offline"
        ? "A connection is required to analyze the garment. You can continue with manual entry."
        : "Could not analyze the image. Retry or continue with manual entry.";
      scan.setPipelineError(message);
      scan.setStep("confirm");
    }
  };

  const handleCapturePhoto = async () => {
    if (!cameraRef.current || !cameraReady) {
      return;
    }
    const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });
    if (photo?.uri) {
      await handleAnalyzeImage(photo.uri);
    }
  };

  const handlePickFromLibrary = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      scan.setPipelineError("Allow photo library access to choose a photo.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 0.8 });
    if (!result.canceled && result.assets[0]?.uri) {
      await handleAnalyzeImage(result.assets[0].uri);
    }
  };

  const handleSaveGarment: SubmitHandler<GarmentFormSchema> = async (formValues) => {
    await saveMutation.mutateAsync({
      name: formValues.name,
      category: formValues.category,
      subcategory: formValues.subcategory,
      colors: [
        {
          name: formValues.colorName,
          hex: scan.classification?.colors[0]?.hex ?? "#CCCCCC",
        },
      ],
      brand: formValues.brand || null,
      seasons: formValues.seasons,
      styles: formValues.styles,
      notes: formValues.notes || null,
      pattern: scan.classification?.pattern ?? null,
      material: scan.classification?.material ?? null,
      occasions: scan.classification?.occasions ?? [],
      fit: scan.classification?.fit ?? null,
      formality: scan.classification?.formality ?? null,
      originalImageUri: scan.originalUri,
      catalogImageUri: scan.catalogUri ?? scan.originalUri,
    });
  };

  return {
    states: {
      cameraRef,
      cameraReady,
      step: scan.step,
      originalUri: scan.originalUri,
      catalogUri: scan.catalogUri,
      classification: scan.classification,
      pipelineError: scan.pipelineError,
      form,
      isAnalyzing: analyzeMutation.isPending,
      isSaving: saveMutation.isPending,
    },
    actions: {
      handleCameraReady: () => setCameraReady(true),
      handleCapturePhoto,
      handlePickFromLibrary,
      handleRetryAnalyze: () => {
        if (scan.originalUri) {
          void handleAnalyzeImage(scan.originalUri);
        }
      },
      handleContinueManual: () => scan.setStep("confirm"),
      handleSaveGarment: form.handleSubmit(handleSaveGarment),
      handleResetScan: () => scan.resetScan(),
    },
  };
};
