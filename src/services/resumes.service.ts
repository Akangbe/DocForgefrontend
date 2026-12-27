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

/* Matches docs/api-reference.md §9 "Resume Assistant" — not yet in the
   generated OpenAPI types, move into api.generated.ts once codegen picks it
   up. */
export interface AssistResumeRequest {
  conversationId: string | null;
  instruction: string;
}

export interface AssistResumeResponse {
  conversationId: string;
  exchangeId: string;
  reply: string;
  proposedContent: string;
}

export interface AssistConversationExchange {
  id: string;
  instruction: string;
  proposedContent: string;
  reply: string;
  createdAt: string;
}

export interface AssistConversationResponse {
  conversationId: string;
  exchanges: AssistConversationExchange[];
}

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

  assist: (id: string, payload: AssistResumeRequest) =>
    http
      .post<AssistResumeResponse>(`/api/v1/resumes/${id}/assist`, payload)
      .then((r) => r.data),

  getAssistConversation: (id: string, conversationId: string) =>
    http
      .get<AssistConversationResponse>(`/api/v1/resumes/${id}/assist/${conversationId}`)
      .then((r) => r.data),

  acceptAssistExchange: (id: string, exchangeId: string) =>
    http
      .post<ResumeResponse>(`/api/v1/resumes/${id}/assist/exchanges/${exchangeId}/accept`)
      .then((r) => r.data),

  exportPdf: (id: string) =>
    http
      .post<ExportedDocumentResponse>(`/api/v1/resumes/${id}/export-pdf`)
      .then((r) => r.data),
};
