"use client";

import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { GraduationCap, Loader2 } from "lucide-react";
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
import { useGenerateSop } from "@/features/sops/hooks";
import { generateSopSchema, type GenerateSopFormValues } from "@/features/sops/schemas";
import { useTenant } from "@/providers/tenant-provider";

export function GenerateSopForm() {
  const router = useRouter();
  const generateSop = useGenerateSop();
  const tenant = useTenant();

  const form = useForm<GenerateSopFormValues>({
    resolver: zodResolver(generateSopSchema),
    defaultValues: { title: "", institution: "", program: "", guidance: "", motivation: "" },
  });

  async function onSubmit(values: GenerateSopFormValues) {
    try {
      const sop = await generateSop.mutateAsync(values);
      toast.success("Statement of purpose generated");
      router.push(`/sops/${sop.id}`);
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <GraduationCap className="size-4 text-primary" />
          Generate a new statement of purpose
        </CardTitle>
        <CardDescription>
          Tell {tenant.name} about your target program so it can draft a compelling SOP.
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
                    <Input placeholder="SOP — MSc Computer Science" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="institution"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Institution</FormLabel>
                    <FormControl>
                      <Input placeholder="Stanford University" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="program"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Program</FormLabel>
                    <FormControl>
                      <Input placeholder="MSc Computer Science" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="motivation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Motivation</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={4}
                      placeholder="Why do you want to pursue this program?"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>Optional, but helps personalize the draft.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="guidance"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Additional guidance</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={4}
                      placeholder="Any specific points, requirements, or tone to include..."
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>Optional.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={generateSop.isPending}>
              {generateSop.isPending && <Loader2 className="size-4 animate-spin" />}
              Generate SOP
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
