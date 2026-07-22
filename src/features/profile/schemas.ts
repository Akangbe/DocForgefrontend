import { z } from "zod";

const optionalUrl = z
  .string()
  .max(255)
  .optional()
  .or(z.literal(""))
  .refine((v) => !v || /^https?:\/\/.+/i.test(v), {
    message: "Enter a valid URL starting with http:// or https://",
  });

export const updateProfileSchema = z.object({
  headline: z.string().max(150, "Headline must be 150 characters or fewer").optional(),
  summary: z.string().max(2000, "Summary must be 2000 characters or fewer").optional(),
  phone: z.string().max(30, "Phone must be 30 characters or fewer").optional(),
  location: z.string().max(150, "Location must be 150 characters or fewer").optional(),
  websiteUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  githubUrl: optionalUrl,
});
export type UpdateProfileFormValues = z.infer<typeof updateProfileSchema>;

export const workExperienceSchema = z
  .object({
    company: z.string().min(1, "Company is required").max(150),
    title: z.string().min(1, "Job title is required").max(150),
    location: z.string().max(150).optional().or(z.literal("")),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().optional().or(z.literal("")),
    description: z.string().max(2000).optional().or(z.literal("")),
  })
  .refine((data) => !data.endDate || data.endDate >= data.startDate, {
    message: "End date must be after start date",
    path: ["endDate"],
  });
export type WorkExperienceFormValues = z.infer<typeof workExperienceSchema>;

export const educationSchema = z
  .object({
    institution: z.string().min(1, "Institution is required").max(200),
    degree: z.string().min(1, "Degree is required").max(150),
    fieldOfStudy: z.string().max(150).optional().or(z.literal("")),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().optional().or(z.literal("")),
    grade: z.string().max(50).optional().or(z.literal("")),
    description: z.string().max(2000).optional().or(z.literal("")),
  })
  .refine((data) => !data.endDate || data.endDate >= data.startDate, {
    message: "End date must be after start date",
    path: ["endDate"],
  });
export type EducationFormValues = z.infer<typeof educationSchema>;

export const skillSchema = z.object({
  name: z.string().min(1, "Skill name is required").max(80),
});
export type SkillFormValues = z.infer<typeof skillSchema>;
