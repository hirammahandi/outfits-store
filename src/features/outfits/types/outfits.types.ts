export type OutfitItem = {
  id: string;
  outfitId: string;
  garmentId: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  zIndex: number;
};

export type Outfit = {
  id: string;
  name: string;
  previewUri: string | null;
  createdAt: string;
  updatedAt: string;
  items: OutfitItem[];
};

export type OutfitItemDraft = {
  garmentId: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  zIndex: number;
};

export type SaveOutfitInput = {
  id?: string;
  name: string;
  previewUri?: string | null;
  items: OutfitItemDraft[];
};
