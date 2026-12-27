"use client";

import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";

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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { showApiErrorToast } from "@/lib/error-toast";
import { useTailorResume } from "@/features/resumes/hooks";
import { tailorResumeSchema, type TailorResumeFormValues } from "@/features/resumes/schemas";

interface TailorDialogProps {
  resumeId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TailorDialog({ resumeId, open, onOpenChange }: TailorDialogProps) {
  const router = useRouter();
  const tailorResume = useTailorResume(resumeId);

  const form = useForm<TailorResumeFormValues>({
    resolver: zodResolver(tailorResumeSchema),
    defaultValues: { title: "", jobDescription: "" },
  });

  async function onSubmit(values: TailorResumeFormValues) {
    try {
      const tailored = await tailorResume.mutateAsync(values);
      toast.success("Tailored resume created");
      onOpenChange(false);
      form.reset();
      router.push(`/resumes/${tailored.id}`);
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Tailor this resume</DialogTitle>
          <DialogDescription>
            Creates a copy with what this job asks for moved to the top: your bullets,
            summary and skills are reordered, never rewritten, so every word and number stays
            yours. Your original stays untouched.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New title (optional)</FormLabel>
                  <FormControl>
                    <Input placeholder="Resume tailored for Acme" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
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
                disabled={tailorResume.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={tailorResume.isPending}>
                {tailorResume.isPending && <Loader2 className="size-4 animate-spin" />}
                Tailor resume
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
