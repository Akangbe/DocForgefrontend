"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { extractApiError } from "@/lib/http";
import { clearTokens } from "@/lib/tokens";
import { authService } from "@/services/auth.service";
import {
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from "@/features/auth/schemas";

export function ResetPasswordForm() {
  const token = useSearchParams().get("token");
  const [linkRejected, setLinkRejected] = React.useState(false);

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });
  const { isSubmitting } = form.formState;

  async function onSubmit(values: ResetPasswordFormValues) {
    if (!token) return;
    try {
      await authService.confirmPasswordReset({
        token,
        newPassword: values.newPassword,
      });
    } catch (error) {
      const apiError = extractApiError(error);
      if (apiError.code === "INVALID_RESET_TOKEN") {
        setLinkRejected(true);
        return;
      }
      if (apiError.details?.newPassword) {
        form.setError("newPassword", { message: apiError.details.newPassword });
      }
      toast.error(apiError.message);
      return;
    }

    /* The server has just revoked every session. Drop this browser's tokens
       too, or the middleware would bounce /login to the dashboard, and load
       /login afresh so no signed-in state survives in memory. */
    clearTokens();
    window.location.replace("/login?reset=1");
  }

  if (!token || linkRejected) {
    return (
      <div role="alert">
        <h1 className="font-display text-display-xs text-fg sm:text-display-sm">
          This link doesn&apos;t work
        </h1>
        <p className="mt-2 text-[0.875rem] text-fg-muted">
          It may have expired, been used already, or been replaced by a newer
          one. Request a new link to continue.
        </p>
        <Button asChild size="xl" className="mt-8 w-full">
          <Link href="/forgot-password">Request a new link</Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-display-xs text-fg sm:text-display-sm">
        Choose a new password
      </h1>
      <p className="mt-2 text-[0.875rem] text-fg-muted">
        You&apos;ll be signed out on every device and can log in with the new
        password.
      </p>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="mt-8 space-y-4"
          noValidate
        >
          <FormField
            control={form.control}
            name="newPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>New password</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Repeat new password</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    autoComplete="new-password"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button
            type="submit"
            size="xl"
            className="w-full"
            disabled={isSubmitting}
          >
            {isSubmitting && <Loader2 className="size-4 animate-spin" />}
            Save new password
          </Button>
        </form>
      </Form>
    </div>
  );
}
