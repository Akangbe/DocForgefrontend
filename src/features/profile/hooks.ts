import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { profileService } from "@/services/profile.service";
import type {
  EducationRequest,
  ProfileImportApplyRequest,
  SkillRequest,
  UpdateCareerTargetRequest,
  UpdateProfileRequest,
  WorkExperienceRequest,
} from "@/types";

export const profileKeys = {
  all: ["profile"] as const,
};

export function useProfile() {
  return useQuery({
    queryKey: profileKeys.all,
    queryFn: () => profileService.get(),
  });
}

function useInvalidateProfile() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: profileKeys.all });
}

export function useUpdateProfileBasics() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: (payload: UpdateProfileRequest) => profileService.updateBasics(payload),
    onSuccess: invalidate,
  });
}

export function useUpdateCareerTarget() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: (payload: UpdateCareerTargetRequest) => profileService.updateTarget(payload),
    onSuccess: invalidate,
  });
}

export function useAddExperience() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: (payload: WorkExperienceRequest) => profileService.addExperience(payload),
    onSuccess: invalidate,
  });
}

export function useUpdateExperience() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: WorkExperienceRequest }) =>
      profileService.updateExperience(id, payload),
    onSuccess: invalidate,
  });
}

export function useDeleteExperience() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: (id: string) => profileService.deleteExperience(id),
    onSuccess: invalidate,
  });
}

export function useAddEducation() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: (payload: EducationRequest) => profileService.addEducation(payload),
    onSuccess: invalidate,
  });
}

export function useUpdateEducation() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: EducationRequest }) =>
      profileService.updateEducation(id, payload),
    onSuccess: invalidate,
  });
}

export function useDeleteEducation() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: (id: string) => profileService.deleteEducation(id),
    onSuccess: invalidate,
  });
}

export function useAddSkill() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: (payload: SkillRequest) => profileService.addSkill(payload),
    onSuccess: invalidate,
  });
}

export function useDeleteSkill() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: (id: string) => profileService.deleteSkill(id),
    onSuccess: invalidate,
  });
}

/* CV import. Previews are mutations (not queries): each one is an AI call
   that the user triggers explicitly and that must never re-run on refocus. */
export function useImportPreviewFile() {
  return useMutation({
    mutationFn: (file: File) => profileService.importPreviewFile(file),
  });
}

export function useImportPreviewText() {
  return useMutation({
    mutationFn: (text: string) => profileService.importPreviewText(text),
  });
}

export function useImportApply() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: (payload: ProfileImportApplyRequest) => profileService.importApply(payload),
    onSuccess: invalidate,
  });
}
