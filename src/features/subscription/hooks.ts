import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { subscriptionService } from "@/services/subscription.service";
import type { CheckoutRequest, ConfirmPaymentRequest } from "@/types";

export const subscriptionKeys = {
  all: ["subscription"] as const,
};

export function useSubscription() {
  return useQuery({
    queryKey: subscriptionKeys.all,
    queryFn: () => subscriptionService.get(),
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
    },
  });
}
