import { z } from "zod";
import { SEASON_OPTIONS, STYLE_OPTIONS } from "@/features/garments/constants/garments.constants";

export const OCCASION_OPTIONS = ["casual", "work", "party", "sport", "formal"] as const;

export const stylistFormSchema = z.object({
  occasion: z.enum(OCCASION_OPTIONS, { message: "Select an occasion" }),
  season: z.enum(SEASON_OPTIONS, { message: "Select a season" }),
  style: z.enum(STYLE_OPTIONS, { message: "Select a style" }),
  anchorGarmentId: z.string().optional(),
});

export type StylistFormSchema = z.infer<typeof stylistFormSchema>;
