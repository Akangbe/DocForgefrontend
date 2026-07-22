"use client";

import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PlanBadge, SubscriptionStatusBadge } from "@/components/shared/status-badge";
import { useConfirmPayment } from "@/features/subscription/hooks";
import { extractApiError } from "@/lib/http";

function SubscriptionSuccessContent() {
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference") ?? searchParams.get("trxref");
  const confirmPayment = useConfirmPayment();
  const hasRun = React.useRef(false);

  React.useEffect(() => {
    if (!reference || hasRun.current) return;
    hasRun.current = true;
    confirmPayment.mutate({ reference });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reference]);

  if (!reference) {
    return (
      <StateCard
        icon={<XCircle className="size-8 text-destructive" />}
        title="Missing payment reference"
        description="We couldn't find a payment reference in the URL. If you completed a payment, check your subscription status."
      />
    );
  }

  if (confirmPayment.isPending || confirmPayment.isIdle) {
    return (
      <StateCard
        icon={<Loader2 className="size-8 animate-spin text-primary" />}
        title="Confirming your payment..."
        description="This will only take a moment."
      />
    );
  }

  if (confirmPayment.isError) {
    return (
      <StateCard
        icon={<XCircle className="size-8 text-destructive" />}
        title="We couldn't confirm your payment"
        description={extractApiError(confirmPayment.error).message}
        action={
          <Button onClick={() => confirmPayment.mutate({ reference })}>Try again</Button>
        }
      />
    );
  }

  const subscription = confirmPayment.data;

  return (
    <StateCard
      icon={<CheckCircle2 className="size-8 text-success" />}
      title="Payment confirmed"
      description="Your subscription has been updated."
      action={
        <div className="flex flex-col items-center gap-4">
          {subscription && (
            <div className="flex items-center gap-2">
              <PlanBadge plan={subscription.plan ?? "FREE"} />
              <SubscriptionStatusBadge status={subscription.status ?? "ACTIVE"} />
            </div>
          )}
          <Button asChild>
            <Link href="/subscription">Go to subscription</Link>
          </Button>
        </div>
      }
    />
  );
}

function StateCard({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center">
      <Card className="w-full">
        <CardContent className="flex flex-col items-center gap-4 py-10">
          {icon}
          <div>
            <h1 className="text-lg font-semibold text-foreground">{title}</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>
          </div>
          {action}
        </CardContent>
      </Card>
    </div>
  );
}

export default function SubscriptionSuccessPage() {
  return (
    <Suspense fallback={null}>
      <SubscriptionSuccessContent />
    </Suspense>
  );
}
