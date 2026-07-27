import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  Building2,
  FileSearch2,
  FileText,
  GraduationCap,
  History,
  Mails,
  ShieldCheck,
  Target,
  Users2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { FadeIn, FadeInItem, FadeInStagger } from "@/components/shared/fade-in";
import {
  Container,
  Eyebrow,
  Section,
  SectionHeading,
  SectionLede,
} from "@/components/marketing/primitives";
import { HeroProductVisual } from "@/components/marketing/product-visual";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  description:
    "Create professional resumes, cover letters and statements of purpose in minutes. " +
    "DocForge is trusted by universities, career centers and graduate programs.",
};

/* Capability markers — each one is a shipped feature, not a claim. */
const CAPABILITIES = [
  "Four document types",
  "ATS keyword scoring",
  "Inline editing with autosave",
  "Per-institution branding",
  "Role-based admin & audit log",
];

const STEPS = [
  {
    title: "Build your profile once",
    body: "Experience, education and skills live in one place. Every document you generate draws from it, so nothing is retyped and nothing drifts out of date.",
  },
  {
    title: "Generate a first draft",
    body: "Choose a document type, paste the job description or name the target program, and get a complete, structured draft in seconds.",
  },
  {
    title: "Tailor, review, export",
    body: "Edit inline with autosave, tailor to a specific posting, score it against the job description, then copy or print a clean final document.",
  },
];

const INSTITUTION_FEATURES = [
  {
    icon: Building2,
    title: "Your brand, not ours",
    body: "Each institution gets its own domain, logo and colour palette applied across the entire product.",
  },
  {
    icon: Users2,
    title: "Roles and permissions",
    body: "Separate student, administrator and super-administrator access, scoped to the right tenant.",
  },
  {
    icon: History,
    title: "Audit log",
    body: "A durable record of administrative actions, available for review whenever compliance asks.",
  },
];

export default function LandingPage() {
  return (
    <>
      <Hero />
      <CapabilityBar />
      <Capabilities />
      <Workflow />
      <ForInstitutions />
      <ClosingCta />
    </>
  );
}

/* ==================================================================== hero */

function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-line">
      {/* A hairline grid, faded out toward the baseline. Reads as drafting
          paper — appropriate for a product about documents — and gives the
          hero depth without a gradient. */}
      <div
        aria-hidden
        className="bg-grid pointer-events-none absolute inset-0 text-fg mask-fade-b opacity-[0.55]"
      />

      <Container className="relative">
        <div className="grid items-center gap-16 py-20 lg:grid-cols-12 lg:gap-10 lg:py-28">
          <div className="lg:col-span-5">
            <FadeIn>
              <Link
                href="/pricing"
                className="group inline-flex items-center gap-2 rounded-full border border-line bg-surface py-1 pr-3 pl-1 text-xs text-fg-muted shadow-xs transition-colors hover:border-line-strong"
              >
                <span className="eyebrow rounded-full bg-brand-soft px-2 py-1 text-accent-foreground">
                  New
                </span>
                Statement of purpose generator
                <ArrowRight className="size-3 text-fg-faint transition-transform group-hover:translate-x-0.5" />
              </Link>

              <h1 className="font-display mt-7 text-display-lg font-normal text-fg sm:text-display-xl">
                Get hired faster.
              </h1>

              <p className="mt-6 max-w-md text-lg leading-[1.6] text-fg-muted">
                Create professional resumes, cover letters and SOPs in minutes.
              </p>

              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="xl">
                  <Link href="/register">
                    Start free
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button asChild size="xl" variant="outline">
                  <Link href="/pricing">View pricing</Link>
                </Button>
              </div>

              <div className="mt-10 border-t border-line pt-6">
                <p className="max-w-sm text-[0.8125rem] leading-relaxed text-fg-subtle">
                  Trusted by universities, career centers and graduate programs.
                </p>
              </div>
            </FadeIn>
          </div>

          <FadeIn delay={0.12} className="lg:col-span-7">
            {/* Allowed to run past the container on large screens so the
                window reads as a live surface the page is cropping, not as a
                framed picture centred in a box. */}
            <HeroProductVisual className="lg:-mr-12 xl:-mr-24" />
          </FadeIn>
        </div>
      </Container>
    </section>
  );
}

/* ============================================================ capabilities */

function CapabilityBar() {
  return (
    <div className="border-b border-line bg-surface-sunken/50">
      <Container>
        <ul className="flex flex-wrap items-center gap-x-8 gap-y-3 py-5">
          {CAPABILITIES.map((c) => (
            <li key={c} className="flex items-center gap-2">
              <span aria-hidden className="size-1 rounded-full bg-brand" />
              <span className="text-[0.8125rem] text-fg-muted">{c}</span>
            </li>
          ))}
        </ul>
      </Container>
    </div>
  );
}

function Capabilities() {
  return (
    <Section id="features">
      <Container>
        <FadeIn>
          <Eyebrow index="01">What it does</Eyebrow>
          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-end">
            <SectionHeading className="lg:col-span-7">
              Four tools, one profile, no retyping.
            </SectionHeading>
            <SectionLede className="lg:col-span-5">
              Every document draws from the same source of truth, so your
              experience stays consistent across every application you send.
            </SectionLede>
          </div>
        </FadeIn>

        {/* Seamed grid: the container's background shows through a 1px gap.
            Deliberately asymmetric — a 2:1 row over a 1:1:1 row — because a
            uniform four-up of identical cards is the shape every generated
            landing page takes. */}
        <FadeIn delay={0.08}>
          <div className="mt-14 grid gap-px overflow-hidden rounded-xl border border-line bg-line *:bg-surface md:grid-cols-3">
            <FeatureCell
              className="md:col-span-2"
              icon={FileSearch2}
              title="ATS review"
              body="Score any resume against a real job description. See which keywords matched, which are missing, and exactly what to change before you submit."
              feature={<KeywordPreview />}
            />
            <FeatureCell
              icon={FileText}
              title="Resume builder"
              body="A structured, role-specific resume generated from your profile — then edited inline with full control over every line."
            />
            <FeatureCell
              icon={Mails}
              title="Cover letters"
              body="Matched to the company, the role and the posting you paste in."
            />
            <FeatureCell
              icon={GraduationCap}
              title="Statements of purpose"
              body="Drafted for your target institution and program, ready to refine."
            />
            <FeatureCell
              icon={Target}
              title="Tailoring"
              body="Rewrite an existing resume against a new posting without starting over."
            />
          </div>
        </FadeIn>
      </Container>
    </Section>
  );
}

function FeatureCell({
  icon: Icon,
  title,
  body,
  feature,
  className,
}: {
  icon: React.ElementType;
  title: string;
  body: string;
  feature?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col p-7", className)}>
      <Icon className="size-4.5 text-fg-subtle" aria-hidden />
      <h3 className="mt-4 text-[0.9375rem] font-semibold tracking-[-0.011em] text-fg">
        {title}
      </h3>
      <p className="mt-2 max-w-sm text-[0.8125rem] leading-relaxed text-fg-muted">
        {body}
      </p>
      {feature && <div className="mt-6">{feature}</div>}
    </div>
  );
}

function KeywordPreview() {
  return (
    <div aria-hidden className="flex flex-wrap gap-1.5">
      {[
        ["Product strategy", true],
        ["Roadmapping", true],
        ["SQL", true],
        ["Stakeholder management", true],
        ["Figma", false],
        ["Go-to-market", false],
      ].map(([label, matched]) => (
        <span
          key={label as string}
          className={cn(
            "rounded-md border px-2 py-1 text-[0.6875rem]",
            matched
              ? "border-success/25 bg-success/10 text-success"
              : "border-warning/30 bg-warning/12 text-warning"
          )}
        >
          {label as string}
        </span>
      ))}
    </div>
  );
}

/* ================================================================ workflow */

function Workflow() {
  return (
    <Section>
      <Container>
        <FadeIn>
          <Eyebrow index="02">How it works</Eyebrow>
          <SectionHeading className="mt-8 max-w-2xl">
            From empty profile to submitted application.
          </SectionHeading>
        </FadeIn>

        <FadeInStagger className="mt-14 grid gap-px overflow-hidden rounded-xl border border-line bg-line *:bg-surface md:grid-cols-3">
          {STEPS.map((step, i) => (
            <FadeInItem key={step.title} className="p-7">
              <div className="flex items-center gap-3">
                <span className="eyebrow text-brand">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span aria-hidden className="h-px flex-1 bg-line" />
              </div>
              <h3 className="mt-5 text-[0.9375rem] font-semibold tracking-[-0.011em] text-fg">
                {step.title}
              </h3>
              <p className="mt-2 text-[0.8125rem] leading-relaxed text-fg-muted">
                {step.body}
              </p>
            </FadeInItem>
          ))}
        </FadeInStagger>
      </Container>
    </Section>
  );
}

/* ============================================================ institutions */

function ForInstitutions() {
  return (
    <Section>
      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
          <FadeIn className="lg:col-span-5">
            <Eyebrow index="03">For institutions</Eyebrow>
            <SectionHeading className="mt-8">
              Built to be deployed, not just used.
            </SectionHeading>
            <SectionLede className="mt-6">
              DocForge runs as a multi-tenant platform. A career center can put
              its own name, domain and colours on the product, control who has
              access, and review what administrators did.
            </SectionLede>
            <Button asChild size="lg" variant="outline" className="mt-8">
              <Link href="/register">
                Talk to us about your program
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </FadeIn>

          <FadeIn delay={0.1} className="lg:col-span-7">
            <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface shadow-xs">
              {INSTITUTION_FEATURES.map((f) => (
                <div key={f.title} className="flex gap-4 p-6">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-line bg-surface-sunken text-fg-subtle">
                    <f.icon className="size-4" aria-hidden />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-[0.875rem] font-semibold tracking-[-0.008em] text-fg">
                      {f.title}
                    </h3>
                    <p className="mt-1 text-[0.8125rem] leading-relaxed text-fg-muted">
                      {f.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      </Container>
    </Section>
  );
}

/* ===================================================================== cta */

function ClosingCta() {
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <FadeIn>
          <div className="relative overflow-hidden rounded-2xl bg-ink px-8 py-16 text-center sm:px-16 sm:py-20">
            <div
              aria-hidden
              className="bg-grid pointer-events-none absolute inset-0 text-white mask-fade-b opacity-70"
            />
            <div className="relative">
              <h2 className="font-display mx-auto max-w-2xl text-display-sm font-normal text-ink-foreground sm:text-display-md">
                Your next application starts here.
              </h2>
              <p className="mx-auto mt-5 max-w-md text-[0.9375rem] leading-relaxed text-ink-foreground/65">
                Free to start, no card required. Upgrade only when you need more
                generations.
              </p>
              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button
                  asChild
                  size="xl"
                  className="bg-white text-ink hover:bg-white/90"
                >
                  <Link href="/register">
                    Create your free account
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="xl"
                  variant="ghost"
                  className="text-ink-foreground/80 hover:bg-white/10 hover:text-ink-foreground"
                >
                  <Link href="/login">Log in</Link>
                </Button>
              </div>
              <div className="mt-8 flex items-center justify-center gap-2 text-xs text-ink-foreground/50">
                <ShieldCheck className="size-3.5" aria-hidden />
                Your profile and documents stay yours
              </div>
            </div>
          </div>
        </FadeIn>
      </Container>
    </section>
  );
}
