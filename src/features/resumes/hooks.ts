import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  resumesService,
  type AssistResumeRequest,
} from "@/services/resumes.service";
import type {
  AtsReviewRequest,
  GenerateResumeRequest,
  JobMatchRequest,
  TailorResumeRequest,
  UpdateResumeRequest,
} from "@/types";

export const resumeKeys = {
  all: ["resumes"] as const,
  lists: () => [...resumeKeys.all, "list"] as const,
  list: (page: number, size: number) => [...resumeKeys.lists(), page, size] as const,
  detail: (id: string) => [...resumeKeys.all, "detail", id] as const,
};

export function useResumes(page: number, size = 20) {
  return useQuery({
    queryKey: resumeKeys.list(page, size),
    queryFn: () => resumesService.list(page, size),
    placeholderData: (previous) => previous,
  });
}

export function useResume(id: string | undefined) {
  return useQuery({
    queryKey: resumeKeys.detail(id ?? ""),
    queryFn: () => resumesService.get(id!),
    enabled: !!id,
  });
}

export function useGenerateResume() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: GenerateResumeRequest) => resumesService.generate(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: resumeKeys.lists() });
    },
  });
}

export function useUpdateResume(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateResumeRequest) => resumesService.update(id, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(resumeKeys.detail(id), data);
      queryClient.invalidateQueries({ queryKey: resumeKeys.lists() });
    },
  });
}

export function useDeleteResume() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => resumesService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: resumeKeys.lists() });
    },
  });
}

export function useTailorResume(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: TailorResumeRequest) => resumesService.tailor(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: resumeKeys.lists() });
    },
  });
}

export function useAtsReview(id: string) {
  return useMutation({
    mutationFn: (payload: AtsReviewRequest) => resumesService.atsReview(id, payload),
  });
}

export function useJobMatch(id: string) {
  return useMutation({
    mutationFn: (payload: JobMatchRequest) => resumesService.jobMatch(id, payload),
  });
}

export function useAssistResume(id: string) {
  return useMutation({
    mutationFn: (payload: AssistResumeRequest) => resumesService.assist(id, payload),
  });
}

export function useAcceptAssistExchange(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (exchangeId: string) => resumesService.acceptAssistExchange(id, exchangeId),
    onSuccess: (data) => {
      queryClient.setQueryData(resumeKeys.detail(id), data);
      queryClient.invalidateQueries({ queryKey: resumeKeys.lists() });
    },
  });
}

export function useExportResumePdf() {
  return useMutation({
    mutationFn: (id: string) => resumesService.exportPdf(id),
  });
}
