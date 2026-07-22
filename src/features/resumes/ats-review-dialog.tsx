"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";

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
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { showApiErrorToast } from "@/lib/error-toast";
import { useAtsReview } from "@/features/resumes/hooks";
import { atsReviewSchema, type AtsReviewFormValues } from "@/features/resumes/schemas";
import { cn } from "@/lib/utils";

interface AtsReviewDialogProps {
  resumeId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AtsReviewDialog({ resumeId, open, onOpenChange }: AtsReviewDialogProps) {
  const atsReview = useAtsReview(resumeId);

  const form = useForm<AtsReviewFormValues>({
    resolver: zodResolver(atsReviewSchema),
    defaultValues: { jobDescription: "" },
  });

  async function onSubmit(values: AtsReviewFormValues) {
    try {
      await atsReview.mutateAsync(values);
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  function handleOpenChange(next: boolean) {
    if (!next) {
      form.reset();
      atsReview.reset();
    }
    onOpenChange(next);
  }

  const result = atsReview.data;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>ATS review</DialogTitle>
          <DialogDescription>
            Score this resume against a job description and see what&apos;s missing.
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
                  disabled={atsReview.isPending}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={atsReview.isPending}>
                  {atsReview.isPending && <Loader2 className="size-4 animate-spin" />}
                  Run review
                </Button>
              </DialogFooter>
            </form>
          </Form>
        ) : (
          <div className="space-y-5">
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

            <DialogFooter>
              <Button variant="outline" onClick={() => atsReview.reset()}>
                Run another review
              </Button>
              <Button onClick={() => onOpenChange(false)}>Done</Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
