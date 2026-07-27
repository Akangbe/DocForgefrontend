import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Check, Minus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/shared/fade-in";
import { Container, Eyebrow } from "@/components/marketing/primitives";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Start free and upgrade when you need more generations. Every DocForge document type is available on both plans.",
};

const plans = [
  {
    name: "Free",
    tagline: "For getting your first applications out the door.",
    price: "$0",
    priceNote: "No card required",
    cta: { label: "Start for free", href: "/register" },
    highlighted: false,
  },
  {
    name: "Pro",
    tagline: "For active applicants working at volume.",
    price: "Usage-based",
    priceNote: "Amount confirmed before you pay",
    cta: { label: "Upgrade to Pro", href: "/subscription" },
    highlighted: true,
  },
];

/**
 * `true` renders a check, `false` a dash, a string renders as text. Both
 * plans include every document type — the difference is volume, and saying so
 * plainly is more persuasive than an artificially crippled free tier.
 */
const comparison: {
  group: string;
  rows: { label: string; free: boolean | string; pro: boolean | string }[];
}[] = [
  {
    group: "Documents",
    rows: [
      { label: "Resume generation", free: true, pro: true },
      { label: "Cover letter generation", free: true, pro: true },
      { label: "Statement of purpose generation", free: true, pro: true },
      { label: "Resume tailoring for a specific posting", free: true, pro: true },
    ],
  },
  {
    group: "Review",
    rows: [
      { label: "ATS scoring against a job description", free: true, pro: true },
      { label: "Matched and missing keyword breakdown", free: true, pro: true },
      { label: "Improvement suggestions", free: true, pro: true },
    ],
  },
  {
    group: "Workspace",
    rows: [
      { label: "Profile with experience, education and skills", free: true, pro: true },
      { label: "Inline editing with autosave", free: true, pro: true },
      { label: "Document history and search", free: true, pro: true },
      { label: "Monthly AI generations", free: "Starter allowance", pro: "Expanded allowance" },
      { label: "Priority access to new document types", free: false, pro: true },
    ],
  },
];

const faqs = [
  {
    q: "What counts as a generation?",
    a: "Each time you generate or tailor a document, or run an ATS review, it draws once from your monthly allowance. Editing a document you already created is unlimited.",
  },
  {
    q: "What happens when I reach my allowance?",
    a: "Everything you have already created stays available to read, edit, export and print. New generations resume at the start of your next cycle, or immediately if you upgrade.",
  },
  {
    q: "How is payment handled?",
    a: "Checkout is handled by our payment provider and the exact amount is shown for confirmation before anything is charged. Card details never touch DocForge.",
  },
  {
    q: "Can I cancel?",
    a: "Yes, at any time from your subscription settings. You keep Pro access through the end of the period you have already paid for.",
  },
];

export default function PricingPage() {
  return (
    <>
      <section className="border-b border-line">
        <Container>
          <FadeIn className="py-20 sm:py-24">
            <Eyebrow className="max-w-lg">Pricing</Eyebrow>
            <h1 className="font-display mt-8 max-w-2xl text-display-md font-normal text-fg sm:text-display-lg">
              Start free. Upgrade when the volume demands it.
            </h1>
            <p className="mt-6 max-w-xl text-[1.0625rem] leading-[1.65] text-fg-muted">
              Every document type is available on both plans. The only thing
              that changes is how many generations you get each month.
            </p>
          </FadeIn>
        </Container>
      </section>

      <section className="border-b border-line">
        <Container>
          <FadeIn className="py-16">
            <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line *:bg-surface sm:grid-cols-2">
              {plans.map((plan) => (
                <div
                  key={plan.name}
                  className={cn(
                    "relative flex flex-col p-8",
                    plan.highlighted && "bg-surface-sunken/60!"
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-[0.9375rem] font-semibold tracking-[-0.011em] text-fg">
                      {plan.name}
                    </h2>
                    {plan.highlighted && (
                      <span className="eyebrow rounded border border-brand-line bg-brand-soft px-1.5 py-1 text-accent-foreground">
                        Recommended
                      </span>
                    )}
                  </div>
                  <p className="mt-2 max-w-xs text-[0.8125rem] leading-relaxed text-fg-muted">
                    {plan.tagline}
                  </p>

                  <div className="mt-8">
                    <p className="text-[2rem] leading-none font-semibold tracking-[-0.03em] text-fg">
                      {plan.price}
                    </p>
                    <p className="mt-2 text-xs text-fg-subtle">{plan.priceNote}</p>
                  </div>

                  <Button
                    asChild
                    size="xl"
                    variant={plan.highlighted ? "default" : "outline"}
                    className="mt-8 w-full"
                  >
                    <Link href={plan.cta.href}>
                      {plan.cta.label}
                      <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                </div>
              ))}
            </div>
          </FadeIn>
        </Container>
      </section>

      <section className="border-b border-line">
        <Container>
          <FadeIn className="py-20 sm:py-24">
            <Eyebrow index="01">Compare plans</Eyebrow>

            <div className="mt-10 overflow-x-auto">
              <table className="w-full min-w-[36rem] border-collapse text-left">
                <caption className="sr-only">
                  Feature comparison between the Free and Pro plans
                </caption>
                <thead>
                  <tr className="border-b border-line-strong">
                    <th
                      scope="col"
                      className="eyebrow w-1/2 pb-3 text-fg-subtle"
                    >
                      Feature
                    </th>
                    <th scope="col" className="eyebrow pb-3 text-fg-subtle">
                      Free
                    </th>
                    <th scope="col" className="eyebrow pb-3 text-fg-subtle">
                      Pro
                    </th>
                  </tr>
                </thead>
                {comparison.map((group) => (
                  <tbody key={group.group}>
                    <tr>
                      <th
                        scope="colgroup"
                        colSpan={3}
                        className="pt-8 pb-2 text-[0.8125rem] font-semibold text-fg"
                      >
                        {group.group}
                      </th>
                    </tr>
                    {group.rows.map((row) => (
                      <tr key={row.label} className="border-t border-line">
                        <th
                          scope="row"
                          className="py-3.5 pr-6 text-[0.8125rem] font-normal text-fg-muted"
                        >
                          {row.label}
                        </th>
                        <Cell value={row.free} />
                        <Cell value={row.pro} />
                      </tr>
                    ))}
                  </tbody>
                ))}
              </table>
            </div>
          </FadeIn>
        </Container>
      </section>

      <section>
        <Container>
          <FadeIn className="py-20 sm:py-24">
            <div className="grid gap-12 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <Eyebrow index="02" rule={false}>
                  Questions
                </Eyebrow>
                <h2 className="font-display mt-6 text-display-sm font-normal text-fg">
                  Before you decide.
                </h2>
              </div>

              <dl className="lg:col-span-8">
                {faqs.map((faq, i) => (
                  <div
                    key={faq.q}
                    className={cn(
                      "py-6",
                      i !== 0 && "border-t border-line",
                      i === 0 && "pt-0"
                    )}
                  >
                    <dt className="text-[0.875rem] font-semibold tracking-[-0.008em] text-fg">
                      {faq.q}
                    </dt>
                    <dd className="mt-2 max-w-2xl text-[0.8125rem] leading-relaxed text-fg-muted">
                      {faq.a}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-16 flex flex-col items-start gap-4 border-t border-line pt-10 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[0.875rem] text-fg-muted">
                Already have an account?
              </p>
              <Button asChild variant="outline" size="lg">
                <Link href="/subscription">
                  Manage your subscription
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </FadeIn>
        </Container>
      </section>
    </>
  );
}

function Cell({ value }: { value: boolean | string }) {
  return (
    <td className="py-3.5 pr-6 align-middle">
      {typeof value === "string" ? (
        <span className="text-[0.8125rem] text-fg">{value}</span>
      ) : value ? (
        <>
          <Check className="size-4 text-success" aria-hidden />
          <span className="sr-only">Included</span>
        </>
      ) : (
        <>
          <Minus className="size-4 text-fg-faint" aria-hidden />
          <span className="sr-only">Not included</span>
        </>
      )}
    </td>
  );
}
