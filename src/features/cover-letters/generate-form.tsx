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
import { useGenerateCoverLetter } from "@/features/cover-letters/hooks";
import {
  generateCoverLetterSchema,
  type GenerateCoverLetterFormValues,
} from "@/features/cover-letters/schemas";
import { useTenant } from "@/providers/tenant-provider";

export function GenerateCoverLetterForm() {
  const router = useRouter();
  const generateCoverLetter = useGenerateCoverLetter();
  const tenant = useTenant();

  const form = useForm<GenerateCoverLetterFormValues>({
    resolver: zodResolver(generateCoverLetterSchema),
    defaultValues: { title: "", company: "", jobTitle: "", jobDescription: "" },
  });

  async function onSubmit(values: GenerateCoverLetterFormValues) {
    try {
      const coverLetter = await generateCoverLetter.mutateAsync(values);
      toast.success("Cover letter generated");
      router.push(`/cover-letters/${coverLetter.id}`);
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="size-4 text-primary" />
          Generate a new cover letter
        </CardTitle>
        <CardDescription>
          {tenant.name} uses your profile plus the details below to draft a tailored
          cover letter.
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
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="Cover Letter — Acme Inc." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="company"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company</FormLabel>
                    <FormControl>
                      <Input placeholder="Acme Inc." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="jobTitle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Job title</FormLabel>
                    <FormControl>
                      <Input placeholder="Senior Product Designer" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="jobDescription"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Job description</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={8}
                      placeholder="Paste the job description to tailor the letter around it..."
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>Optional, but recommended for best results.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={generateCoverLetter.isPending}>
              {generateCoverLetter.isPending && <Loader2 className="size-4 animate-spin" />}
              Generate cover letter
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
