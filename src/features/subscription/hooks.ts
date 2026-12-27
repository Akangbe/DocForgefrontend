import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { subscriptionService } from "@/services/subscription.service";
import type { CheckoutRequest, ConfirmPaymentRequest } from "@/types";

export const subscriptionKeys = {
  all: ["subscription"] as const,
  usage: ["subscription", "usage"] as const,
};

export function useSubscription() {
  return useQuery({
    queryKey: subscriptionKeys.all,
    queryFn: () => subscriptionService.get(),
  });
}

/* Kept fresh by the QueryProvider, which re-fetches it after every mutation
   (any generation, tailor, import or review may have used a unit). */
export function useGenerationUsage() {
  return useQuery({
    queryKey: subscriptionKeys.usage,
    queryFn: () => subscriptionService.usage(),
  });
}

export function useCheckout() {
  return useMutation({
    mutationFn: (payload: CheckoutRequest) => subscriptionService.checkout(payload),
  });
}

export function useConfirmPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ConfirmPaymentRequest) => subscriptionService.confirm(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(subscriptionKeys.all, data);
      queryClient.invalidateQueries({ queryKey: subscriptionKeys.usage });
    },
  });
}
