"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2, Sparkles, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/shared/empty-state";
import { useAddSkill, useDeleteSkill } from "@/features/profile/hooks";
import { skillSchema, type SkillFormValues } from "@/features/profile/schemas";
import { showApiErrorToast } from "@/lib/error-toast";
import type { SkillResponse } from "@/types";

export function SkillsSection({ skills }: { skills: SkillResponse[] }) {
  const addSkill = useAddSkill();
  const deleteSkill = useDeleteSkill();
  const [removingId, setRemovingId] = React.useState<string | null>(null);

  const form = useForm<SkillFormValues>({
    resolver: zodResolver(skillSchema),
    defaultValues: { name: "" },
  });

  async function onSubmit(values: SkillFormValues) {
    try {
      await addSkill.mutateAsync(values);
      form.reset();
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  async function handleRemove(id: string) {
    setRemovingId(id);
    try {
      await deleteSkill.mutateAsync(id);
    } catch (error) {
      showApiErrorToast(error);
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="size-4 text-muted-foreground" />
          Skills
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-start gap-2" noValidate>
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormControl>
                    <Input placeholder="e.g. TypeScript" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={addSkill.isPending}>
              {addSkill.isPending && <Loader2 className="size-4 animate-spin" />}
              Add
            </Button>
          </form>
        </Form>

        {skills.length === 0 ? (
          <EmptyState title="No skills added yet" className="py-8" />
        ) : (
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <Badge
                key={skill.id}
                variant="secondary"
                className="gap-1.5 py-1.5 pr-1.5 pl-3 text-sm"
              >
                {skill.name}
                <button
                  type="button"
                  aria-label={`Remove ${skill.name}`}
                  onClick={() => skill.id && handleRemove(skill.id)}
                  disabled={removingId === skill.id}
                  className="rounded-full p-0.5 hover:bg-foreground/10 disabled:opacity-50"
                >
                  <X className="size-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
