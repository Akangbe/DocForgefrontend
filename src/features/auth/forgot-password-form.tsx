"use client";

import * as React from "react";
import Link from "next/link";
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
import { authService } from "@/services/auth.service";
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from "@/features/auth/schemas";

export function ForgotPasswordForm() {
  const [sentTo, setSentTo] = React.useState<string | null>(null);

  const form = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });
  const { isSubmitting } = form.formState;

  async function onSubmit(values: ForgotPasswordFormValues) {
    try {
      await authService.requestPasswordReset(values);
      setSentTo(values.email);
    } catch (error) {
      toast.error(extractApiError(error).message);
    }
  }

  /* The API answers the same way whether or not the account exists, so the
     confirmation must not claim that an email was definitely sent. */
  if (sentTo) {
    return (
      <div role="status">
        <h1 className="font-display text-display-xs text-fg sm:text-display-sm">
          Check your email
        </h1>
        <p className="mt-2 text-[0.875rem] text-fg-muted">
          If <span className="font-medium break-words text-fg">{sentTo}</span>{" "}
          has an account, we&apos;ve sent a link to choose a new password. It
          works for 30 minutes. Check your spam folder if you can&apos;t see it.
        </p>
        <Button
          type="button"
          variant="outline"
          size="xl"
          className="mt-8 w-full"
          onClick={() => setSentTo(null)}
        >
          Use a different email
        </Button>
        <BackToLogin />
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-display text-display-xs text-fg sm:text-display-sm">
        Forgot your password?
      </h1>
      <p className="mt-2 text-[0.875rem] text-fg-muted">
        Enter your email and we&apos;ll send you a link to choose a new one.
      </p>

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="mt-8 space-y-4"
          noValidate
        >
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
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
            Send reset link
          </Button>
        </form>
      </Form>

      <BackToLogin />
    </div>
  );
}

function BackToLogin() {
  return (
    <p className="mt-8 border-t border-line pt-6 text-[0.8125rem] text-fg-muted">
      Remembered it?{" "}
      <Link
        href="/login"
        className="font-medium text-brand underline decoration-brand/30 underline-offset-4 hover:decoration-brand"
      >
        Log in
      </Link>
    </p>
  );
}
