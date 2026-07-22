import Link from "next/link";
import { XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function SubscriptionFailedPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-16 text-center">
      <Card className="w-full">
        <CardContent className="flex flex-col items-center gap-4 py-10">
          <XCircle className="size-8 text-destructive" />
          <div>
            <h1 className="text-lg font-semibold text-foreground">Payment didn&apos;t go through</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Your payment was not completed, and you haven&apos;t been charged. You can
              try again whenever you&apos;re ready.
            </p>
          </div>
          <Button asChild>
            <Link href="/subscription">Back to subscription</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
