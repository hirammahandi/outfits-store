import { create } from "zustand";
import type { ClassifyResult } from "@/features/garments/schemas/garments.schema";

type ScanStep = "capture" | "analyze" | "confirm";

type ScanState = {
  step: ScanStep;
  originalUri: string | null;
  catalogUri: string | null;
  classification: ClassifyResult | null;
  pipelineError: string | null;
};

type ScanAction = {
  setStep: (step: ScanStep) => void;
  setOriginalUri: (originalUri: string | null) => void;
  setCatalogUri: (catalogUri: string | null) => void;
  setClassification: (classification: ClassifyResult | null) => void;
  setPipelineError: (pipelineError: string | null) => void;
  resetScan: () => void;
};

type ScanStore = ScanState & ScanAction;

const initialState: ScanState = {
  step: "capture",
  originalUri: null,
  catalogUri: null,
  classification: null,
  pipelineError: null,
};

export const useScanStore = create<ScanStore>((set) => ({
  ...initialState,
  setStep: (step) => set({ step }),
  setOriginalUri: (originalUri) => set({ originalUri }),
  setCatalogUri: (catalogUri) => set({ catalogUri }),
  setClassification: (classification) => set({ classification }),
  setPipelineError: (pipelineError) => set({ pipelineError }),
  resetScan: () => set(initialState),
}));
