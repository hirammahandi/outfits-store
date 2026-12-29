export const ClientRoutes = {
  Home: "/",
  Wardrobe: "/wardrobe",
  Outfits: "/outfits",
  Stylist: "/stylist",
  Settings: "/settings",
  Scan: "/scan",
  GarmentNew: "/garments/new",
  GarmentDetail: "/garments/[garmentId]",
  GarmentEdit: "/garments/[garmentId]/edit",
  OutfitNew: "/outfits/new",
  OutfitDetail: "/outfits/[outfitId]",
  OutfitEdit: "/outfits/[outfitId]/edit",
  TryOn: "/try-on/[outfitId]",
} as const;

export type ClientRoute = (typeof ClientRoutes)[keyof typeof ClientRoutes];
