export const ApiRoutes = {
  AiClassify: "/api/ai/classify",
  AiRemoveBackground: "/api/ai/remove-background",
  AiEnhance: "/api/ai/enhance",
  AiStylist: "/api/ai/stylist",
  AiImproveOutfit: "/api/ai/improve-outfit",
  AiTryOn: "/api/ai/try-on",
} as const;

export type ApiRoute = (typeof ApiRoutes)[keyof typeof ApiRoutes];
