import { z } from "zod";
import { GARMENT_CATEGORIES } from "../types/garments.types";

export const garmentColorSchema = z.object({
  name: z.string().min(1, "Enter the color name"),
  hex: z.string().min(1, "Enter the color"),
});

export const garmentFormSchema = z.object({
  name: z.string().trim().min(1, "Enter the garment name"),
  category: z.enum(GARMENT_CATEGORIES, { message: "Select a category" }),
  subcategory: z.string().min(1, "Select a subcategory"),
  colorName: z.string().trim().min(1, "Enter the color"),
  brand: z.string().optional(),
  seasons: z.array(z.string()),
  styles: z.array(z.string()),
  notes: z.string().optional(),
});

export type GarmentFormSchema = z.infer<typeof garmentFormSchema>;

export const classifyResultSchema = z.object({
  name: z.string(),
  category: z.enum(GARMENT_CATEGORIES),
  subcategory: z.string(),
  colors: z.array(garmentColorSchema),
  pattern: z.string().nullable(),
  material: z.string().nullable(),
  styles: z.array(z.string()),
  seasons: z.array(z.string()),
  occasions: z.array(z.string()),
  fit: z.string().nullable(),
  formality: z.number().nullable(),
});

export type ClassifyResult = z.infer<typeof classifyResultSchema>;
