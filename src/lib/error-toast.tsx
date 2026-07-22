import Link from "next/link";
import toast from "react-hot-toast";
import { Sparkles, UserRound } from "lucide-react";

import { extractApiError } from "@/lib/http";

const UNCONFIGURED_CODES = new Set([
  "AI_NOT_CONFIGURED",
  "PAYMENTS_NOT_CONFIGURED",
  "FILE_STORAGE_NOT_CONFIGURED",
]);

/**
 * Shows a toast for an API error, with special-cased, actionable toasts for
 * codes the user can actually do something about (upgrade, complete profile)
 * instead of just surfacing the raw backend message.
 */
export function showApiErrorToast(error: unknown) {
  const apiError = extractApiError(error);

  if (apiError.code === "GENERATION_LIMIT_EXCEEDED") {
    toast.custom((t) => (
      <div
        className={`flex items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-lg transition-opacity ${
          t.visible ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Sparkles className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground">Monthly limit reached</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{apiError.message}</p>
          <Link
            href="/subscription"
            onClick={() => toast.dismiss(t.id)}
            className="mt-2 inline-block text-sm font-medium text-primary hover:underline"
          >
            Upgrade to Pro →
          </Link>
        </div>
      </div>
    ));
    return;
  }

  if (apiError.code === "PROFILE_INCOMPLETE") {
    toast.custom((t) => (
      <div
        className={`flex items-start gap-3 rounded-xl border border-border bg-card p-4 shadow-lg transition-opacity ${
          t.visible ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <UserRound className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-medium text-foreground">Profile incomplete</p>
          <p className="mt-0.5 text-sm text-muted-foreground">{apiError.message}</p>
          <Link
            href="/profile"
            onClick={() => toast.dismiss(t.id)}
            className="mt-2 inline-block text-sm font-medium text-primary hover:underline"
          >
            Complete your profile →
          </Link>
        </div>
      </div>
    ));
    return;
  }

  if (UNCONFIGURED_CODES.has(apiError.code)) {
    toast.error("This feature isn't available on this deployment yet. Please try again later.");
    return;
  }

  toast.error(apiError.message);
}
