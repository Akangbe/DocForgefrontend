import { z } from "zod";

export const generateResumeSchema = z.object({
  title: z.string().min(1, "Title is required").max(150),
  targetRole: z.string().max(150).optional().or(z.literal("")),
  jobDescription: z.string().max(8000).optional().or(z.literal("")),
});
export type GenerateResumeFormValues = z.infer<typeof generateResumeSchema>;

export const updateResumeSchema = z.object({
  title: z.string().min(1, "Title is required").max(150),
  content: z.string().min(1, "Content is required").max(50000),
});
export type UpdateResumeFormValues = z.infer<typeof updateResumeSchema>;

export const tailorResumeSchema = z.object({
  title: z.string().max(150).optional().or(z.literal("")),
  jobDescription: z.string().min(1, "Job description is required").max(8000),
});
export type TailorResumeFormValues = z.infer<typeof tailorResumeSchema>;

export const atsReviewSchema = z.object({
  jobDescription: z.string().min(1, "Job description is required").max(8000),
});
export type AtsReviewFormValues = z.infer<typeof atsReviewSchema>;

export const jobMatchSchema = z.object({
  jobDescription: z.string().min(1, "Job description is required").max(8000),
});
export type JobMatchFormValues = z.infer<typeof jobMatchSchema>;
