"use client";

import * as React from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { FileSearch2, Loader2 } from "lucide-react";
import toast from "react-hot-toast";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/shared/page-header";
import { useAtsReview } from "@/features/resumes/hooks";
import { atsReviewSchema, type AtsReviewFormValues } from "@/features/resumes/schemas";
import { useResumes } from "@/features/resumes/hooks";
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
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="ATS Review"
        description="Score one of your resumes against a job description and see exactly what's missing."
      />

      {resumes.isLoading ? null : !hasResumes ? (
        <EmptyState
          icon={FileSearch2}
          title="You need a resume first"
          description="Generate a resume, then come back to run an ATS review against a job description."
          action={
            <Button asChild size="sm">
              <Link href="/resumes/new">Generate a resume</Link>
            </Button>
          }
        />
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Run a review</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <label className="text-sm leading-none font-medium">Resume</label>
              <Select value={resumeId} onValueChange={setResumeId}>
                <SelectTrigger className="w-full">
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
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <FormField
                  control={form.control}
                  name="jobDescription"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Job description</FormLabel>
                      <FormControl>
                        <Textarea rows={8} placeholder="Paste the job description..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={atsReview.isPending || !resumeId}>
                  {atsReview.isPending && <Loader2 className="size-4 animate-spin" />}
                  Run review
                </Button>
              </form>
            </Form>

            {result && (
              <div className="space-y-5 border-t border-border pt-5">
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">ATS match score</span>
                    <span
                      className={cn(
                        "text-2xl font-semibold",
                        (result.score ?? 0) >= 70
                          ? "text-success"
                          : (result.score ?? 0) >= 40
                            ? "text-warning"
                            : "text-destructive"
                      )}
                    >
                      {result.score ?? 0}
                    </span>
                  </div>
                  <Progress value={result.score ?? 0} />
                </div>

                {!!result.matchedKeywords?.length && (
                  <div>
                    <p className="mb-2 text-sm font-medium text-foreground">Matched keywords</p>
                    <div className="flex flex-wrap gap-1.5">
                      {result.matchedKeywords.map((kw) => (
                        <Badge key={kw} variant="outline" className="border-success/30 bg-success/10 text-success">
                          {kw}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {!!result.missingKeywords?.length && (
                  <div>
                    <p className="mb-2 text-sm font-medium text-foreground">Missing keywords</p>
                    <div className="flex flex-wrap gap-1.5">
                      {result.missingKeywords.map((kw) => (
                        <Badge key={kw} variant="outline" className="border-destructive/30 bg-destructive/10 text-destructive">
                          {kw}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {result.suggestions && (
                  <div>
                    <p className="mb-2 text-sm font-medium text-foreground">Suggestions</p>
                    <p className="text-sm whitespace-pre-line text-muted-foreground">
                      {result.suggestions}
                    </p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
