"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2, MessageCircleQuestion, TrendingUp } from "lucide-react";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { MarkdownContent } from "@/components/shared/markdown-content";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { useJobMatch } from "@/features/resumes/hooks";
import { showApiErrorToast } from "@/lib/error-toast";
import { cn } from "@/lib/utils";

const jobMatchSchema = z.object({
  jobDescription: z.string().min(1, "Job description is required").max(8000),
});
type JobMatchFormValues = z.infer<typeof jobMatchSchema>;

interface JobMatchDialogProps {
  resumeId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function JobMatchDialog({ resumeId, open, onOpenChange }: JobMatchDialogProps) {
  const jobMatch = useJobMatch(resumeId);

  const form = useForm<JobMatchFormValues>({
    resolver: zodResolver(jobMatchSchema),
    defaultValues: { jobDescription: "" },
  });

  async function onSubmit(values: JobMatchFormValues) {
    try {
      await jobMatch.mutateAsync(values);
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  function handleOpenChange(next: boolean) {
    if (!next) {
      form.reset();
      jobMatch.reset();
    }
    onOpenChange(next);
  }

  const result = jobMatch.data;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Job match dashboard</DialogTitle>
          <DialogDescription>
            Paste a job description for a full fit analysis: score, skill gaps, resume
            fixes, a salary estimate, and likely interview questions.
          </DialogDescription>
        </DialogHeader>

        {!result ? (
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
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  disabled={jobMatch.isPending}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={jobMatch.isPending}>
                  {jobMatch.isPending && <Loader2 className="size-4 animate-spin" />}
                  Run analysis
                </Button>
              </DialogFooter>
            </form>
          </Form>
        ) : (
          <div className="space-y-6">
            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-foreground">Match score</span>
                <span
                  className={cn(
                    "text-2xl font-semibold",
                    (result.matchScore ?? 0) >= 70
                      ? "text-success"
                      : (result.matchScore ?? 0) >= 40
                        ? "text-warning"
                        : "text-destructive"
                  )}
                >
                  {result.matchScore ?? 0}
                </span>
              </div>
              <Progress value={result.matchScore ?? 0} />
            </div>

            {!!result.missingKeywords?.length && (
              <div>
                <p className="mb-2 text-sm font-medium text-foreground">Missing keywords</p>
                <div className="flex flex-wrap gap-1.5">
                  {result.missingKeywords.map((kw) => (
                    <Badge
                      key={kw}
                      variant="outline"
                      className="border-destructive/30 bg-destructive/10 text-destructive"
                    >
                      {kw}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {!!result.missingSkills?.length && (
              <div>
                <p className="mb-2 text-sm font-medium text-foreground">Skill gaps</p>
                <div className="flex flex-wrap gap-1.5">
                  {result.missingSkills.map((skill) => (
                    <Badge
                      key={skill}
                      variant="outline"
                      className="border-warning/30 bg-warning/10 text-warning"
                    >
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {result.resumeImprovements && (
              <div>
                <p className="mb-2 text-sm font-medium text-foreground">
                  Suggested resume improvements
                </p>
                <div className="rounded-lg border border-border bg-muted/40 p-3">
                  <MarkdownContent content={result.resumeImprovements} />
                </div>
              </div>
            )}

            {result.salaryEstimate && (
              <div className="rounded-lg border border-border bg-muted/40 p-3">
                <p className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                  <TrendingUp className="size-4 text-muted-foreground" />
                  Estimated salary range
                </p>
                <p className="mt-1 text-lg font-semibold text-foreground">
                  {result.salaryEstimate.range}
                </p>
                {result.salaryEstimate.note && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {result.salaryEstimate.note}
                  </p>
                )}
              </div>
            )}

            {!!result.interviewQuestions?.length && (
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-sm font-medium text-foreground">
                  <MessageCircleQuestion className="size-4 text-muted-foreground" />
                  Likely interview questions
                </p>
                <ul className="space-y-2">
                  {result.interviewQuestions.map((q, i) => (
                    <li
                      key={i}
                      className="rounded-lg border border-border bg-muted/40 p-3 text-sm text-foreground"
                    >
                      {q}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => jobMatch.reset()}>
                Run another analysis
              </Button>
              <Button onClick={() => onOpenChange(false)}>Done</Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
