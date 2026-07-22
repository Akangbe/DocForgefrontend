"use client";

import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2, Sparkles } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { showApiErrorToast } from "@/lib/error-toast";
import { useGenerateResume } from "@/features/resumes/hooks";
import { generateResumeSchema, type GenerateResumeFormValues } from "@/features/resumes/schemas";
import { useTenant } from "@/providers/tenant-provider";

export function GenerateResumeForm() {
  const router = useRouter();
  const generateResume = useGenerateResume();
  const tenant = useTenant();

  const form = useForm<GenerateResumeFormValues>({
    resolver: zodResolver(generateResumeSchema),
    defaultValues: { title: "", targetRole: "", jobDescription: "" },
  });

  async function onSubmit(values: GenerateResumeFormValues) {
    try {
      const resume = await generateResume.mutateAsync(values);
      toast.success("Resume generated");
      router.push(`/resumes/${resume.id}`);
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="size-4 text-primary" />
          Generate a new resume
        </CardTitle>
        <CardDescription>
          {tenant.name} uses your profile to draft a resume. Add a target role and job
          description for a more tailored result.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Resume title</FormLabel>
                  <FormControl>
                    <Input placeholder="Product Designer Resume" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="targetRole"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Target role</FormLabel>
                  <FormControl>
                    <Input placeholder="Senior Product Designer" {...field} />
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
                    <Textarea
                      rows={8}
                      placeholder="Paste the job description to tailor the resume around it..."
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>Optional, but recommended for best results.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={generateResume.isPending}>
              {generateResume.isPending && <Loader2 className="size-4 animate-spin" />}
              Generate resume
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
