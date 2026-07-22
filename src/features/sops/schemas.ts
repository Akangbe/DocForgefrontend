import { z } from "zod";

export const generateSopSchema = z.object({
  title: z.string().min(1, "Title is required").max(150),
  institution: z.string().min(1, "Institution is required").max(200),
  program: z.string().min(1, "Program is required").max(200),
  guidance: z.string().max(4000).optional().or(z.literal("")),
  motivation: z.string().max(4000).optional().or(z.literal("")),
});
export type GenerateSopFormValues = z.infer<typeof generateSopSchema>;

export const updateSopSchema = z.object({
  title: z.string().min(1, "Title is required").max(150),
  content: z.string().min(1, "Content is required").max(50000),
});
export type UpdateSopFormValues = z.infer<typeof updateSopSchema>;
