import Link from "next/link";
import type { Metadata } from "next";
import { Check, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FadeIn } from "@/components/shared/fade-in";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pricing",
};

const freeFeatures = [
  "AI resume, cover letter, and SOP generation",
  "Resume tailoring for specific job descriptions",
  "AI ATS review with keyword matching",
  "Full profile with experience, education, and skills",
  "A monthly allowance of AI generations",
];

const proFeatures = [
  "Everything in Free",
  "A higher monthly allowance of AI generations",
  "Priority access to new AI document types",
  "Continued access as your application volume grows",
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8">
      <FadeIn className="mx-auto max-w-2xl text-center">
        <h1 className="text-4xl font-semibold tracking-tight text-foreground">
          Simple, usage-based pricing
        </h1>
        <p className="mt-4 text-muted-foreground">
          Start free. Upgrade to Pro when you need more AI generations — checkout is
          handled securely, and the exact amount is confirmed before you pay.
        </p>
      </FadeIn>

      <div className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <FadeIn>
          <PlanCard
            name="Free"
            tagline="For getting your first applications out"
            features={freeFeatures}
            cta={{ label: "Start for free", href: "/register" }}
          />
        </FadeIn>
        <FadeIn delay={0.08}>
          <PlanCard
            name="Pro"
            tagline="For active job seekers applying at scale"
            features={proFeatures}
            highlighted
            cta={{ label: "Upgrade to Pro", href: "/subscription" }}
          />
        </FadeIn>
      </div>

      <FadeIn delay={0.15}>
        <p className="mt-10 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/subscription" className="font-medium text-primary hover:underline">
            Manage your subscription
          </Link>
        </p>
      </FadeIn>
    </div>
  );
}

function PlanCard({
  name,
  tagline,
  features,
  cta,
  highlighted = false,
}: {
  name: string;
  tagline: string;
  features: string[];
  cta: { label: string; href: string };
  highlighted?: boolean;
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
          Most popular
        </span>
      )}
      <CardContent className="flex h-full flex-col">
        <h3 className="text-xl font-semibold text-foreground">{name}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{tagline}</p>
        <ul className="mt-6 flex-1 space-y-3">
          {features.map((feature) => (
            <li key={feature} className="flex items-start gap-2 text-sm">
              <Check className="mt-0.5 size-4 shrink-0 text-success" />
              <span className="text-foreground">{feature}</span>
            </li>
          ))}
        </ul>
        <Button asChild className="mt-8" variant={highlighted ? "default" : "outline"}>
          <Link href={cta.href}>{cta.label}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
