import { z } from "zod";

export const generateCoverLetterSchema = z.object({
  title: z.string().min(1, "Title is required").max(150),
  company: z.string().min(1, "Company is required").max(150),
  jobTitle: z.string().min(1, "Job title is required").max(150),
  jobDescription: z.string().max(8000).optional().or(z.literal("")),
});
export type GenerateCoverLetterFormValues = z.infer<typeof generateCoverLetterSchema>;

export const updateCoverLetterSchema = z.object({
  title: z.string().min(1, "Title is required").max(150),
  content: z.string().min(1, "Content is required").max(50000),
});
export type UpdateCoverLetterFormValues = z.infer<typeof updateCoverLetterSchema>;
