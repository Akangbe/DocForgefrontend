"use client";

import * as React from "react";
import { Sparkles } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChipInput } from "@/components/shared/chip-input";
import { useAddSkill, useDeleteSkill } from "@/features/profile/hooks";
import { showApiErrorToast } from "@/lib/error-toast";
import type { SkillResponse } from "@/types";

/**
 * Skills used to be one dialog per skill — twelve modal round-trips for a
 * typical candidate, and by far the heaviest single step in the activation
 * funnel. It is now one field: type, or paste a comma-separated list.
 *
 * The API only accepts one skill per request, so a paste fans out into
 * several. They are sent sequentially rather than in parallel to avoid
 * hammering the endpoint, and each chip shows its own pending state so the
 * list never looks frozen.
 */
export function SkillsSection({ skills }: { skills: SkillResponse[] }) {
  const addSkill = useAddSkill();
  const deleteSkill = useDeleteSkill();
  const [pending, setPending] = React.useState<string[]>([]);

  const names = React.useMemo(
    () => skills.map((s) => s.name ?? "").filter(Boolean),
    [skills]
  );

  async function handleAdd(values: string[]) {
    setPending((p) => [...p, ...values]);
    try {
      for (const name of values) {
        await addSkill.mutateAsync({ name });
      }
    } catch (error) {
      showApiErrorToast(error);
    } finally {
      setPending((p) => p.filter((v) => !values.includes(v)));
    }
  }

  async function handleRemove(value: string) {
    const match = skills.find((s) => s.name === value);
    if (!match?.id) return;

    setPending((p) => [...p, value]);
    try {
      await deleteSkill.mutateAsync(match.id);
    } catch (error) {
      showApiErrorToast(error);
    } finally {
      setPending((p) => p.filter((v) => v !== value));
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="size-4 text-fg-faint" />
          Skills
        </CardTitle>
        <CardDescription>
          Type a skill and press Enter, or paste a comma-separated list. These
          drive job-match accuracy more than any other field.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChipInput
          values={names}
          pending={pending}
          onAdd={handleAdd}
          onRemove={handleRemove}
          aria-label="Skills"
          placeholder="TypeScript, React, SQL…"
        />
      </CardContent>
    </Card>
  );
}
