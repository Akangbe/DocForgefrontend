"use client";

import { Check, Loader2, Sparkles } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { showApiErrorToast } from "@/lib/error-toast";
import { cn } from "@/lib/utils";
import { useCheckout } from "@/features/subscription/hooks";
import type { SubscriptionPlan } from "@/types";

const freeFeatures = [
  "AI resume, cover letter, and SOP generation",
  "Resume tailoring and ATS review",
  "Full profile with experience, education, and skills",
];

const proFeatures = [
  "Everything in Free",
  "A higher monthly allowance of AI generations",
  "Priority access to new AI document types",
];

export function PlanCards({ currentPlan }: { currentPlan?: SubscriptionPlan }) {
  const checkout = useCheckout();

  async function handleUpgrade() {
    try {
      const { authorizationUrl } = await checkout.mutateAsync({ plan: "PRO" });
      if (authorizationUrl) {
        window.location.href = authorizationUrl;
      } else {
        toast.error("Checkout could not be started. Please try again.");
      }
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <PlanCard
        name="Free"
        features={freeFeatures}
        isCurrent={currentPlan === "FREE" || !currentPlan}
      />
      <PlanCard
        name="Pro"
        features={proFeatures}
        highlighted
        isCurrent={currentPlan === "PRO"}
        action={
          currentPlan !== "PRO" && (
            <Button className="mt-6 w-full" onClick={handleUpgrade} disabled={checkout.isPending}>
              {checkout.isPending && <Loader2 className="size-4 animate-spin" />}
              Upgrade to Pro
            </Button>
          )
        }
      />
    </div>
  );
}

function PlanCard({
  name,
  features,
  highlighted = false,
  isCurrent = false,
  action,
}: {
  name: string;
  features: string[];
  highlighted?: boolean;
  isCurrent?: boolean;
  action?: React.ReactNode;
}) {
  return (
    <Card
      className={cn(
        "relative h-full",
        highlighted && "border-primary/30 ring-1 ring-primary/20"
      )}
    >
      {highlighted && (
        <span className="absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground">
          <Sparkles className="size-3" />
          Recommended
        </span>
      )}
      <CardContent>
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-foreground">{name}</h3>
          {isCurrent && (
            <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">
              Current plan
            </span>
          )}
        </div>
        <ul className="mt-5 space-y-3">
          {features.map((feature) => (
            <li key={feature} className="flex items-start gap-2 text-sm">
              <Check className="mt-0.5 size-4 shrink-0 text-success" />
              <span className="text-foreground">{feature}</span>
            </li>
          ))}
        </ul>
        {action}
      </CardContent>
    </Card>
  );
}
