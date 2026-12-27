import { http } from "@/lib/http";
import type {
  CheckoutRequest,
  CheckoutResponse,
  GenerationUsageResponse,
  ConfirmPaymentRequest,
  SubscriptionResponse,
} from "@/types";

export const subscriptionService = {
  get: () =>
    http.get<SubscriptionResponse>("/api/v1/subscription").then((r) => r.data),

  checkout: (payload: CheckoutRequest) =>
    http
      .post<CheckoutResponse>("/api/v1/subscription/checkout", payload)
      .then((r) => r.data),

  confirm: (payload: ConfirmPaymentRequest) =>
    http
      .post<SubscriptionResponse>("/api/v1/subscription/confirm", payload)
      .then((r) => r.data),

  /* AI generations used this calendar month. limit/remaining are null when
     the plan is unlimited (PRO, or any plan while limits are switched off). */
  usage: () =>
    http.get<GenerationUsageResponse>("/api/v1/subscription/usage").then((r) => r.data),
};
