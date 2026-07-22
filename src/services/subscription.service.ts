import { http } from "@/lib/http";
import type {
  CheckoutRequest,
  CheckoutResponse,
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
};
