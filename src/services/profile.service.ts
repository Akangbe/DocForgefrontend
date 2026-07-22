import { http } from "@/lib/http";
import type {
  EducationRequest,
  EducationResponse,
  ProfileResponse,
  SkillRequest,
  SkillResponse,
  UpdateProfileRequest,
  WorkExperienceRequest,
  WorkExperienceResponse,
} from "@/types";

export const profileService = {
  get: () => http.get<ProfileResponse>("/api/v1/profile").then((r) => r.data),

  updateBasics: (payload: UpdateProfileRequest) =>
    http.put<ProfileResponse>("/api/v1/profile", payload).then((r) => r.data),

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
};
