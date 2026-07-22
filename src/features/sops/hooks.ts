import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { sopsService } from "@/services/sops.service";
import type { GenerateSopRequest, UpdateSopRequest } from "@/types";

export const sopKeys = {
  all: ["sops"] as const,
  lists: () => [...sopKeys.all, "list"] as const,
  list: (page: number, size: number) => [...sopKeys.lists(), page, size] as const,
  detail: (id: string) => [...sopKeys.all, "detail", id] as const,
};

export function useSops(page: number, size = 20) {
  return useQuery({
    queryKey: sopKeys.list(page, size),
    queryFn: () => sopsService.list(page, size),
    placeholderData: (previous) => previous,
  });
}

export function useSop(id: string | undefined) {
  return useQuery({
    queryKey: sopKeys.detail(id ?? ""),
    queryFn: () => sopsService.get(id!),
    enabled: !!id,
  });
}

export function useGenerateSop() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: GenerateSopRequest) => sopsService.generate(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sopKeys.lists() });
    },
  });
}

export function useUpdateSop(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateSopRequest) => sopsService.update(id, payload),
    onSuccess: (data) => {
      queryClient.setQueryData(sopKeys.detail(id), data);
      queryClient.invalidateQueries({ queryKey: sopKeys.lists() });
    },
  });
}

export function useDeleteSop() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => sopsService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sopKeys.lists() });
    },
  });
}

export function useExportSopPdf() {
  return useMutation({
    mutationFn: (id: string) => sopsService.exportPdf(id),
  });
}
