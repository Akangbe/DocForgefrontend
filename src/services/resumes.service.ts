import { http } from "@/lib/http";
import type {
  AtsReviewRequest,
  AtsReviewResponse,
  ExportedDocumentResponse,
  GenerateResumeRequest,
  JobMatchRequest,
  JobMatchResponse,
  PageResponse,
  ResumeResponse,
  ResumeSummaryResponse,
  TailorResumeRequest,
  UpdateResumeRequest,
} from "@/types";

export const resumesService = {
  list: (page = 0, size = 20) =>
    http
      .get<PageResponse<ResumeSummaryResponse>>("/api/v1/resumes", {
        params: { page, size },
      })
      .then((r) => r.data),

  get: (id: string) =>
    http.get<ResumeResponse>(`/api/v1/resumes/${id}`).then((r) => r.data),

  generate: (payload: GenerateResumeRequest) =>
    http.post<ResumeResponse>("/api/v1/resumes/generate", payload).then((r) => r.data),

  update: (id: string, payload: UpdateResumeRequest) =>
    http.put<ResumeResponse>(`/api/v1/resumes/${id}`, payload).then((r) => r.data),

  delete: (id: string) => http.delete<void>(`/api/v1/resumes/${id}`).then((r) => r.data),

  tailor: (id: string, payload: TailorResumeRequest) =>
    http
      .post<ResumeResponse>(`/api/v1/resumes/${id}/tailor`, payload)
      .then((r) => r.data),

  atsReview: (id: string, payload: AtsReviewRequest) =>
    http
      .post<AtsReviewResponse>(`/api/v1/resumes/${id}/ats-review`, payload)
      .then((r) => r.data),

  jobMatch: (id: string, payload: JobMatchRequest) =>
    http
      .post<JobMatchResponse>(`/api/v1/resumes/${id}/job-match`, payload)
      .then((r) => r.data),

  exportPdf: (id: string) =>
    http
      .post<ExportedDocumentResponse>(`/api/v1/resumes/${id}/export-pdf`)
      .then((r) => r.data),
};
