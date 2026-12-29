"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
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
import { isSafeInternalPath } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";
import { loginSchema, type LoginFormValues } from "@/features/auth/schemas";

export function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginFormValues) {
    setIsSubmitting(true);
    try {
      await login(values);
      toast.success("Welcome back");
      const next = searchParams.get("next");
      router.push(isSafeInternalPath(next) ? next : "/dashboard");
    } catch (error) {
      const apiError = extractApiError(error);
      toast.error(apiError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <h1 className="font-display text-display-xs text-fg sm:text-display-sm">
        Welcome back
      </h1>
      <p className="mt-2 text-[0.875rem] text-fg-muted">
        Log in to continue building your applications.
      </p>
      {searchParams.get("reset") === "1" && (
        <p
          role="status"
          className="mt-4 rounded-md border border-line bg-surface-hover px-3 py-2 text-[0.8125rem] text-fg"
        >
          Your password was changed. Log in with the new one.
        </p>
      )}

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
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center justify-between">
                  <FormLabel>Password</FormLabel>
                  <Link
                    href="/forgot-password"
                    className="text-[0.8125rem] font-medium text-brand underline decoration-brand/30 underline-offset-4 hover:decoration-brand"
                  >
                    Forgot password?
                  </Link>
                </div>
                <FormControl>
                  <Input
                    type="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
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
            Log in
          </Button>
        </form>
      </Form>

      <p className="mt-8 border-t border-line pt-6 text-[0.8125rem] text-fg-muted">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="font-medium text-brand underline decoration-brand/30 underline-offset-4 hover:decoration-brand"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
