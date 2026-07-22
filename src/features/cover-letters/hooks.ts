import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { coverLettersService } from "@/services/cover-letters.service";
import type { GenerateCoverLetterRequest, UpdateCoverLetterRequest } from "@/types";

export const coverLetterKeys = {
  all: ["cover-letters"] as const,
  lists: () => [...coverLetterKeys.all, "list"] as const,
  list: (page: number, size: number) =>
    [...coverLetterKeys.lists(), page, size] as const,
  detail: (id: string) => [...coverLetterKeys.all, "detail", id] as const,
};

export function useCoverLetters(page: number, size = 20) {
  return useQuery({
    queryKey: coverLetterKeys.list(page, size),
    queryFn: () => coverLettersService.list(page, size),
    placeholderData: (previous) => previous,
  });
}

export function useCoverLetter(id: string | undefined) {
  return useQuery({
    queryKey: coverLetterKeys.detail(id ?? ""),
    queryFn: () => coverLettersService.get(id!),
    enabled: !!id,
  });
}

export function useGenerateCoverLetter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: GenerateCoverLetterRequest) =>
      coverLettersService.generate(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: coverLetterKeys.lists() });
    },
  });
}

export function useUpdateCoverLetter(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateCoverLetterRequest) =>
      coverLettersService.update(id, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(coverLetterKeys.detail(id), data);
      queryClient.invalidateQueries({ queryKey: coverLetterKeys.lists() });
    },
  });
}

export function useDeleteCoverLetter() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => coverLettersService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: coverLetterKeys.lists() });
    },
  });
}

export function useExportCoverLetterPdf() {
  return useMutation({
    mutationFn: (id: string) => coverLettersService.exportPdf(id),
  });
}
