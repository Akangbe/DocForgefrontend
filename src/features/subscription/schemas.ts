import { z } from "zod";

export const checkoutSchema = z.object({
  plan: z.enum(["FREE", "PRO"]),
});
export type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export const confirmPaymentSchema = z.object({
  reference: z.string().min(1, "Payment reference is required"),
});
export type ConfirmPaymentFormValues = z.infer<typeof confirmPaymentSchema>;
