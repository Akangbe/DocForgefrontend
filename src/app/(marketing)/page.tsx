import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  FileSearch2,
  FileText,
  GraduationCap,
  Mails,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { FadeIn } from "@/components/shared/fade-in";

export const metadata: Metadata = {
  title: "AI Resume Builder, Cover Letters & ATS Review",
};

const features = [
  {
    icon: FileText,
    title: "AI Resume Builder",
    description:
      "Generate a polished, role-specific resume from your profile in seconds, then edit it inline with full control.",
  },
  {
    icon: Mails,
    title: "AI Cover Letter Generator",
    description:
      "Produce a tailored cover letter for any company and role, matched to the job description you provide.",
  },
  {
    icon: FileSearch2,
    title: "AI ATS Review",
    description:
      "Score any resume against a job description, see matched and missing keywords, and get concrete suggestions.",
  },
  {
    icon: GraduationCap,
    title: "AI SOP Generator",
    description:
      "Draft a compelling statement of purpose for your target institution and program, ready to refine.",
  },
];

const steps = [
  {
    title: "Build your profile",
    description:
      "Add your experience, education, and skills once — DocForge reuses it across every document you generate.",
  },
  {
    title: "Generate with AI",
    description:
      "Pick a document type, add context like a job description or target program, and generate a first draft instantly.",
  },
  {
    title: "Refine and export",
    description:
      "Edit inline with autosave, tailor it to a specific role, run an ATS review, then copy or print the result.",
  },
];

export default function LandingPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <FadeIn className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
              <Sparkles className="size-3.5 text-accent-foreground" />
              AI career documents, done properly
            </span>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-balance text-foreground sm:text-5xl lg:text-6xl">
              Resumes, cover letters, and SOPs that get you shortlisted
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-pretty text-muted-foreground">
              DocForge turns your profile into ATS-optimized resumes, tailored cover
              letters, and statements of purpose — generated, edited, and reviewed in
              one place.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/register">
                  Get started free
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/pricing">See pricing</Link>
              </Button>
            </div>
          </FadeIn>
        </div>
      </section>

      <section id="features" className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <FadeIn className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-foreground">
              Everything you need to apply with confidence
            </h2>
            <p className="mt-4 text-muted-foreground">
              Four focused tools, connected by a single profile and consistent editing
              experience.
            </p>
          </FadeIn>
          <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, i) => (
              <FadeIn key={feature.title} delay={i * 0.08}>
                <Card className="h-full">
                  <CardContent>
                    <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <feature.icon className="size-5" />
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-foreground">
                      {feature.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-muted-foreground">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <FadeIn className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight text-foreground">
              How DocForge works
            </h2>
          </FadeIn>
          <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-3">
            {steps.map((step, i) => (
              <FadeIn key={step.title} delay={i * 0.1}>
                <div className="flex flex-col items-start gap-3">
                  <span className="flex size-8 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                    {i + 1}
                  </span>
                  <h3 className="text-base font-semibold text-foreground">
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">{step.description}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-card">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <FadeIn>
            <Card className="overflow-hidden border-primary/15 bg-primary text-primary-foreground">
              <CardContent className="flex flex-col items-center gap-6 py-14 text-center">
                <div className="flex size-12 items-center justify-center rounded-full bg-primary-foreground/10">
                  <Zap className="size-6" />
                </div>
                <h2 className="max-w-xl text-3xl font-semibold tracking-tight text-balance">
                  Start building your next application in minutes
                </h2>
                <p className="max-w-md text-primary-foreground/80">
                  Free to start. Upgrade to Pro when you need more generations.
                </p>
                <Button asChild size="lg" variant="secondary">
                  <Link href="/register">
                    Create your free account
                    <ArrowRight className="size-4" />
                  </Link>
                </Button>
                <div className="flex items-center gap-2 text-xs text-primary-foreground/70">
                  <ShieldCheck className="size-3.5" />
                  No credit card required to start
                </div>
              </CardContent>
            </Card>
          </FadeIn>
        </div>
      </section>
    </>
  );
}
