import { http } from "@/lib/http";
import type {
  EducationRequest,
  EducationResponse,
  ProfileImportApplyRequest,
  ProfileImportPreviewResponse,
  ProfileResponse,
  SkillRequest,
  SkillResponse,
  UpdateCareerTargetRequest,
  UpdateProfileRequest,
  WorkExperienceRequest,
  WorkExperienceResponse,
} from "@/types";

export const profileService = {
  get: () => http.get<ProfileResponse>("/api/v1/profile").then((r) => r.data),

  updateBasics: (payload: UpdateProfileRequest) =>
    http.put<ProfileResponse>("/api/v1/profile", payload).then((r) => r.data),

  /* Replaces all four target fields at once; null clears a field. */
  updateTarget: (payload: UpdateCareerTargetRequest) =>
    http.put<ProfileResponse>("/api/v1/profile/target", payload).then((r) => r.data),

  addExperience: (payload: WorkExperienceRequest) =>
    http
      .post<WorkExperienceResponse>("/api/v1/profile/experiences", payload)
      .then((r) => r.data),

  updateExperience: (id: string, payload: WorkExperienceRequest) =>
    http
      .put<WorkExperienceResponse>(`/api/v1/profile/experiences/${id}`, payload)
      .then((r) => r.data),

  deleteExperience: (id: string) =>
    http.delete<void>(`/api/v1/profile/experiences/${id}`).then((r) => r.data),

  addEducation: (payload: EducationRequest) =>
    http
      .post<EducationResponse>("/api/v1/profile/educations", payload)
      .then((r) => r.data),

  updateEducation: (id: string, payload: EducationRequest) =>
    http
      .put<EducationResponse>(`/api/v1/profile/educations/${id}`, payload)
      .then((r) => r.data),

  deleteEducation: (id: string) =>
    http.delete<void>(`/api/v1/profile/educations/${id}`).then((r) => r.data),

  addSkill: (payload: SkillRequest) =>
    http.post<SkillResponse>("/api/v1/profile/skills", payload).then((r) => r.data),

  deleteSkill: (id: string) =>
    http.delete<void>(`/api/v1/profile/skills/${id}`).then((r) => r.data),

  /* CV import: the backend extracts a structured profile with AI and runs the
     red-flag checks. Preview persists nothing; apply saves the reviewed
     result in one transaction. */
  importPreviewFile: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return http
      .post<ProfileImportPreviewResponse>("/api/v1/profile/import/preview/file", form, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((r) => r.data);
  },

  importPreviewText: (text: string) =>
    http
      .post<ProfileImportPreviewResponse>("/api/v1/profile/import/preview/text", { text })
      .then((r) => r.data),

  importApply: (payload: ProfileImportApplyRequest) =>
    http.post<ProfileResponse>("/api/v1/profile/import/apply", payload).then((r) => r.data),
};
