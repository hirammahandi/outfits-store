import { create } from "zustand";
import type { OutfitItemDraft } from "@/features/outfits/types/outfits.types";

type EditorItem = OutfitItemDraft & { localId: string };

type OutfitEditorState = {
  name: string;
  items: EditorItem[];
  selectedLocalId: string | null;
  past: EditorItem[][];
  future: EditorItem[][];
};

type OutfitEditorAction = {
  setName: (name: string) => void;
  hydrate: (name: string, items: EditorItem[]) => void;
  addItem: (item: EditorItem) => void;
  updateItem: (localId: string, patch: Partial<EditorItem>) => void;
  selectItem: (localId: string | null) => void;
  removeSelected: () => void;
  replaceSelectedGarment: (garmentId: string) => void;
  bringForward: () => void;
  sendBackward: () => void;
  bringToFront: () => void;
  undo: () => void;
  redo: () => void;
  resetEditor: () => void;
};

type OutfitEditorStore = OutfitEditorState & OutfitEditorAction;

const initialState: OutfitEditorState = {
  name: "New outfit",
  items: [],
  selectedLocalId: null,
  past: [],
  future: [],
};

const withHistory = (state: OutfitEditorState, items: EditorItem[]): Partial<OutfitEditorState> => ({
  past: [...state.past, state.items],
  future: [],
  items,
});

export const useOutfitEditorStore = create<OutfitEditorStore>((set, get) => ({
  ...initialState,
  setName: (name) => set({ name }),
  hydrate: (name, items) => set({ ...initialState, name, items }),
  addItem: (item) => set((state) => withHistory(state, [...state.items, item])),
  updateItem: (localId, patch) =>
    set((state) => ({
      items: state.items.map((item) => (item.localId === localId ? { ...item, ...patch } : item)),
    })),
  selectItem: (selectedLocalId) => set({ selectedLocalId }),
  removeSelected: () =>
    set((state) => {
      if (!state.selectedLocalId) {
        return state;
      }
      return {
        ...withHistory(
          state,
          state.items.filter((item) => item.localId !== state.selectedLocalId),
        ),
        selectedLocalId: null,
      };
    }),
  replaceSelectedGarment: (garmentId) =>
    set((state) => {
      if (!state.selectedLocalId) {
        return state;
      }
      return withHistory(
        state,
        state.items.map((item) => (item.localId === state.selectedLocalId ? { ...item, garmentId } : item)),
      );
    }),
  bringForward: () =>
    set((state) => {
      const selected = state.items.find((item) => item.localId === state.selectedLocalId);
      if (!selected) {
        return state;
      }
      return withHistory(
        state,
        state.items.map((item) => (item.localId === selected.localId ? { ...item, zIndex: item.zIndex + 1 } : item)),
      );
    }),
  sendBackward: () =>
    set((state) => {
      const selected = state.items.find((item) => item.localId === state.selectedLocalId);
      if (!selected) {
        return state;
      }
      return withHistory(
        state,
        state.items.map((item) =>
          item.localId === selected.localId ? { ...item, zIndex: Math.max(0, item.zIndex - 1) } : item,
        ),
      );
    }),
  bringToFront: () =>
    set((state) => {
      const selected = state.items.find((item) => item.localId === state.selectedLocalId);
      if (!selected) {
        return state;
      }
      const maxZ = Math.max(0, ...state.items.map((item) => item.zIndex));
      return withHistory(
        state,
        state.items.map((item) => (item.localId === selected.localId ? { ...item, zIndex: maxZ + 1 } : item)),
      );
    }),
  undo: () =>
    set((state) => {
      const previous = state.past.at(-1);
      if (!previous) {
        return state;
      }
      return {
        items: previous,
        past: state.past.slice(0, -1),
        future: [state.items, ...state.future],
      };
    }),
  redo: () =>
    set((state) => {
      const next = state.future[0];
      if (!next) {
        return state;
      }
      return {
        items: next,
        past: [...state.past, state.items],
        future: state.future.slice(1),
      };
    }),
  resetEditor: () => set(initialState),
}));

export const createEditorItem = (garmentId: string, index: number): EditorItem => ({
  localId: `${garmentId}-${Date.now()}-${index}`,
  garmentId,
  x: 40 + (index % 3) * 24,
  y: 40 + (index % 4) * 28,
  scale: 1,
  rotation: 0,
  zIndex: index + 1,
});

export const getOutfitEditorSnapshot = () => getItems();

const getItems = () => useOutfitEditorStore.getState().items;
