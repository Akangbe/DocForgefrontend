"use client";

import * as React from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { FileSearch2, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/shared/page-header";
import { ScoreRing, scoreBand } from "@/components/shared/score-ring";
import { useAtsReview, useResumes } from "@/features/resumes/hooks";
import { atsReviewSchema, type AtsReviewFormValues } from "@/features/resumes/schemas";
import { showApiErrorToast } from "@/lib/error-toast";
import { cn } from "@/lib/utils";

export default function AtsReviewPage() {
  const resumes = useResumes(0, 50);
  const [resumeId, setResumeId] = React.useState<string>("");
  const atsReview = useAtsReview(resumeId);

  const form = useForm<AtsReviewFormValues>({
    resolver: zodResolver(atsReviewSchema),
    defaultValues: { jobDescription: "" },
  });

  React.useEffect(() => {
    atsReview.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeId]);

  async function onSubmit(values: AtsReviewFormValues) {
    if (!resumeId) {
      toast.error("Select a resume first");
      return;
    }
    try {
      await atsReview.mutateAsync(values);
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  const result = atsReview.data;
  const hasResumes = (resumes.data?.content.length ?? 0) > 0;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Analysis"
        title="ATS Review"
        description="Score one of your resumes against a job description and see exactly what's missing."
      />

      {resumes.isLoading ? null : !hasResumes ? (
        <EmptyState
          icon={FileSearch2}
          title="You need a resume first"
          description="Generate a resume, then come back to run an ATS review against a job description."
          action={
            <Button asChild size="lg">
              <Link href="/resumes/new">Generate a resume</Link>
            </Button>
          }
        />
      ) : (
        /* Input on the left, findings on the right — the same shape as the
           screen shown on the marketing site, so the product delivers the
           layout it advertised. */
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-start">
          <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-xs">
            <div className="flex h-11 items-center border-b border-line bg-surface-sunken/50 px-4">
              <h2 className="text-[0.8125rem] font-semibold tracking-[-0.008em] text-fg">
                Run a review
              </h2>
            </div>

            <div className="space-y-5 p-5">
              <div className="space-y-2">
                <Label htmlFor="ats-resume">Resume</Label>
                <Select value={resumeId} onValueChange={setResumeId}>
                  <SelectTrigger id="ats-resume" className="h-9 w-full">
                    <SelectValue placeholder="Select a resume" />
                  </SelectTrigger>
                  <SelectContent>
                    {resumes.data?.content.map((r) => (
                      <SelectItem key={r.id} value={r.id!}>
                        {r.title ?? "Untitled resume"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-4"
                  noValidate
                >
                  <FormField
                    control={form.control}
                    name="jobDescription"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Job description</FormLabel>
                        <FormControl>
                          <Textarea
                            rows={14}
                            placeholder="Paste the full job description here — responsibilities, requirements and qualifications all contribute to the score."
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="submit"
                    size="lg"
                    disabled={atsReview.isPending || !resumeId}
                  >
                    {atsReview.isPending && (
                      <Loader2 className="size-4 animate-spin" />
                    )}
                    Run review
                  </Button>
                </form>
              </Form>
            </div>
          </div>

          <div className="lg:sticky lg:top-20">
            {result ? (
              <Results result={result} />
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-line bg-surface px-6 py-14 text-center shadow-xs">
                <ScoreRing score={0} size={96} className="opacity-35" />
                <p className="mt-5 text-[0.875rem] font-medium text-fg">
                  No review yet
                </p>
                <p className="mt-1.5 max-w-56 text-[0.8125rem] leading-relaxed text-fg-muted">
                  Pick a resume and paste a job description to see your match
                  score.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function Results({
  result,
}: {
  result: {
    score?: number;
    matchedKeywords?: string[];
    missingKeywords?: string[];
    suggestions?: string;
  };
}) {
  const score = result.score ?? 0;
  const band = scoreBand(score);

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center rounded-xl border border-line bg-surface px-6 py-7 text-center shadow-xs">
        <ScoreRing score={score} />
        <p
          className={cn(
            "mt-4 text-[0.9375rem] font-semibold tracking-[-0.011em]",
            band.tone === "success" && "text-success",
            band.tone === "warning" && "text-warning",
            band.tone === "destructive" && "text-destructive"
          )}
        >
          {band.label}
        </p>
        <p className="mt-1 text-xs text-fg-subtle">
          Against the job description you provided
        </p>
      </div>

      {!!result.matchedKeywords?.length && (
        <KeywordPanel
          title="Matched keywords"
          count={result.matchedKeywords.length}
          keywords={result.matchedKeywords}
          tone="success"
        />
      )}

      {!!result.missingKeywords?.length && (
        <KeywordPanel
          title="Missing keywords"
          count={result.missingKeywords.length}
          keywords={result.missingKeywords}
          tone="warning"
        />
      )}

      {result.suggestions && (
        <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-xs">
          <div className="flex h-10 items-center border-b border-line bg-surface-sunken/50 px-4">
            <h3 className="eyebrow text-fg-subtle">Suggestions</h3>
          </div>
          <p className="p-4 text-[0.8125rem] leading-relaxed whitespace-pre-line text-fg-muted">
            {result.suggestions}
          </p>
        </div>
      )}
    </div>
  );
}

function KeywordPanel({
  title,
  count,
  keywords,
  tone,
}: {
  title: string;
  count: number;
  keywords: string[];
  tone: "success" | "warning";
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-xs">
      <div className="flex h-10 items-center justify-between border-b border-line bg-surface-sunken/50 px-4">
        <h3 className="eyebrow text-fg-subtle">{title}</h3>
        <span className="text-xs text-fg-faint tabular">{count}</span>
      </div>
      <div className="flex flex-wrap gap-1.5 p-4">
        {keywords.map((kw) => (
          <span
            key={kw}
            className={cn(
              "rounded-md border px-2 py-1 text-[0.6875rem] leading-none",
              tone === "success"
                ? "border-success/25 bg-success/10 text-success"
                : "border-warning/30 bg-warning/12 text-warning"
            )}
          >
            {kw}
          </span>
        ))}
      </div>
    </div>
  );
}
