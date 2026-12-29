import type { components } from "./api.generated";

export type Schemas = components["schemas"];

export type ErrorResponse = Schemas["ErrorResponse"];

export type UserRole = "USER" | "ADMIN" | "SUPER_ADMIN";
export type UserResponse = Schemas["UserResponse"];

export type AuthResponse = Schemas["AuthResponse"];
export type RegisterRequest = Schemas["RegisterRequest"];
export type LoginRequest = Schemas["LoginRequest"];
export type RefreshTokenRequest = Schemas["RefreshTokenRequest"];
export type PasswordResetRequest = Schemas["PasswordResetRequest"];
export type PasswordResetConfirmRequest = Schemas["PasswordResetConfirmRequest"];

export type ProfileResponse = Schemas["ProfileResponse"];
export type UpdateProfileRequest = Schemas["UpdateProfileRequest"];
export type UpdateCareerTargetRequest = Schemas["UpdateCareerTargetRequest"];
export type CareerStage = NonNullable<UpdateCareerTargetRequest["careerStage"]>;
export type TargetMarket = NonNullable<UpdateCareerTargetRequest["targetMarket"]>;
export type Industry = NonNullable<UpdateCareerTargetRequest["industry"]>;
export type NyscStatus = NonNullable<UpdateCareerTargetRequest["nyscStatus"]>;

export type WorkExperienceResponse = Schemas["WorkExperienceResponse"];
export type WorkExperienceRequest = Schemas["WorkExperienceRequest"];

export type EducationResponse = Schemas["EducationResponse"];
export type EducationRequest = Schemas["EducationRequest"];

export type SkillResponse = Schemas["SkillResponse"];
export type SkillRequest = Schemas["SkillRequest"];

export type RedFlagResponse = Schemas["RedFlagResponse"];
export type ProfileImportPreviewResponse = Schemas["ProfileImportPreviewResponse"];
export type ProfileImportApplyRequest = Schemas["ProfileImportApplyRequest"];

export type ResumeResponse = Schemas["ResumeResponse"];
export type ResumeSummaryResponse = Schemas["ResumeSummaryResponse"];
export type UpdateResumeRequest = Schemas["UpdateResumeRequest"];
export type GenerateResumeRequest = Schemas["GenerateResumeRequest"];
export type TailorResumeRequest = Schemas["TailorResumeRequest"];
export type AtsReviewRequest = Schemas["AtsReviewRequest"];
export type AtsReviewResponse = Schemas["AtsReviewResponse"];
export type JobMatchRequest = Schemas["JobMatchRequest"];
export type JobMatchResponse = Schemas["JobMatchResponse"];
export type SalaryEstimateResponse = Schemas["SalaryEstimateResponse"];
export type ExportedDocumentResponse = Schemas["ExportedDocumentResponse"];

export type CoverLetterResponse = Schemas["CoverLetterResponse"];
export type CoverLetterSummaryResponse = Schemas["CoverLetterSummaryResponse"];
export type UpdateCoverLetterRequest = Schemas["UpdateCoverLetterRequest"];
export type GenerateCoverLetterRequest = Schemas["GenerateCoverLetterRequest"];

export type SopResponse = Schemas["SopResponse"];
export type SopSummaryResponse = Schemas["SopSummaryResponse"];
export type UpdateSopRequest = Schemas["UpdateSopRequest"];
export type GenerateSopRequest = Schemas["GenerateSopRequest"];

export type SubscriptionPlan = "FREE" | "PRO";
export type SubscriptionStatus = "ACTIVE" | "CANCELED" | "EXPIRED";
export type SubscriptionResponse = Schemas["SubscriptionResponse"];
export type CheckoutRequest = Schemas["CheckoutRequest"];
export type CheckoutResponse = Schemas["CheckoutResponse"];
export type ConfirmPaymentRequest = Schemas["ConfirmPaymentRequest"];

export type AdminUserSummaryResponse = Schemas["AdminUserSummaryResponse"];
export type AdminUserDetailResponse = Schemas["AdminUserDetailResponse"];
export type GenerationUsageResponse = Schemas["GenerationUsageResponse"];
export type ChangeRoleRequest = Schemas["ChangeRoleRequest"];

export type TenantStatus = "ACTIVE" | "SUSPENDED";
export type TenantResponse = Schemas["TenantResponse"];
export type TenantThemeResponse = Schemas["TenantThemeResponse"];
export type CreateTenantRequest = Schemas["CreateTenantRequest"];
export type UpdateTenantStatusRequest = Schemas["UpdateTenantStatusRequest"];

export type PlatformOverviewResponse = Schemas["PlatformOverviewResponse"];
export type AuditEventResponse = Schemas["AuditEventResponse"];

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface ApiErrorShape {
  code: string;
  message: string;
  details?: Record<string, string>;
}
