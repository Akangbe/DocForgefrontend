import { http } from "@/lib/http";
import type {
  ExportedDocumentResponse,
  GenerateSopRequest,
  PageResponse,
  SopResponse,
  SopSummaryResponse,
  UpdateSopRequest,
} from "@/types";

export const sopsService = {
  list: (page = 0, size = 20) =>
    http
      .get<PageResponse<SopSummaryResponse>>("/api/v1/sops", {
        params: { page, size },
      })
      .then((r) => r.data),

  get: (id: string) => http.get<SopResponse>(`/api/v1/sops/${id}`).then((r) => r.data),

  generate: (payload: GenerateSopRequest) =>
    http.post<SopResponse>("/api/v1/sops/generate", payload).then((r) => r.data),

  update: (id: string, payload: UpdateSopRequest) =>
    http.put<SopResponse>(`/api/v1/sops/${id}`, payload).then((r) => r.data),

  delete: (id: string) => http.delete<void>(`/api/v1/sops/${id}`).then((r) => r.data),

  exportPdf: (id: string) =>
    http
      .post<ExportedDocumentResponse>(`/api/v1/sops/${id}/export-pdf`)
      .then((r) => r.data),
};
