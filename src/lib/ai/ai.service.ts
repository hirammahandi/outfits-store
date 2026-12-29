import { createApiError, type ApiResponse } from "@/lib/query/api-response";
import { ApiRoutes } from "@/shared/routes";
import type { ClassifyResult } from "@/features/garments/schemas/garments.schema";

const appKey = process.env.EXPO_PUBLIC_AI_APP_KEY ?? "dev-app-key";

const postAi = async <TData,>(path: string, body: unknown): Promise<ApiResponse<TData>> => {
  const response = await fetch(path, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-app-key": appKey,
    },
    body: JSON.stringify(body),
  });

  const payload = (await response.json()) as ApiResponse<TData>;
  if (!response.ok || !payload.success) {
    return {
      ...createApiError(payload.errors?.length ? payload.errors : ["Could not complete the AI action"], response.status),
      data: null as TData,
    };
  }
  return payload;
};

export const classifyGarmentImage = (imageBase64: string) =>
  postAi<ClassifyResult>(ApiRoutes.AiClassify, { imageBase64 });

export const removeGarmentBackground = (imageBase64: string) =>
  postAi<{ imageBase64: string }>(ApiRoutes.AiRemoveBackground, { imageBase64 });

export const enhanceGarmentImage = (imageBase64: string) =>
  postAi<{ imageBase64: string }>(ApiRoutes.AiEnhance, { imageBase64 });

export type StylistInventoryItem = {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  colors: { name: string; hex: string }[];
  styles: string[];
  seasons: string[];
};

export const generateStylistOutfits = (input: {
  occasion: string;
  season: string;
  style: string;
  anchorGarmentId?: string;
  inventory: StylistInventoryItem[];
}) => postAi<{ outfits: { name: string; garmentIds: string[] }[] }>(ApiRoutes.AiStylist, input);

export const improveOutfit = (input: {
  garmentIds: string[];
  inventory: StylistInventoryItem[];
}) =>
  postAi<{ suggestions: { action: "replace" | "add" | "remove"; garmentId: string; replacementId?: string; reason: string }[] }>(
    ApiRoutes.AiImproveOutfit,
    input,
  );

export const runVirtualTryOn = (input: { personImageBase64: string; garmentImageBase64List: string[] }) =>
  postAi<{ imageBase64: string }>(ApiRoutes.AiTryOn, input);
