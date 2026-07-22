import { http } from "@/lib/http";
import type {
  CoverLetterResponse,
  CoverLetterSummaryResponse,
  ExportedDocumentResponse,
  GenerateCoverLetterRequest,
  PageResponse,
  UpdateCoverLetterRequest,
} from "@/types";

export const coverLettersService = {
  list: (page = 0, size = 20) =>
    http
      .get<PageResponse<CoverLetterSummaryResponse>>("/api/v1/cover-letters", {
        params: { page, size },
      })
      .then((r) => r.data),

  get: (id: string) =>
    http.get<CoverLetterResponse>(`/api/v1/cover-letters/${id}`).then((r) => r.data),

  generate: (payload: GenerateCoverLetterRequest) =>
    http
      .post<CoverLetterResponse>("/api/v1/cover-letters/generate", payload)
      .then((r) => r.data),

  update: (id: string, payload: UpdateCoverLetterRequest) =>
    http
      .put<CoverLetterResponse>(`/api/v1/cover-letters/${id}`, payload)
      .then((r) => r.data),

  delete: (id: string) =>
    http.delete<void>(`/api/v1/cover-letters/${id}`).then((r) => r.data),

  exportPdf: (id: string) =>
    http
      .post<ExportedDocumentResponse>(`/api/v1/cover-letters/${id}/export-pdf`)
      .then((r) => r.data),
};
