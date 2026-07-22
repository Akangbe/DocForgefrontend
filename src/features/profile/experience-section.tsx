"use client";

import * as React from "react";
import { Briefcase, Pencil, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ExperienceFormDialog } from "@/features/profile/experience-form-dialog";
import { useDeleteExperience } from "@/features/profile/hooks";
import { showApiErrorToast } from "@/lib/error-toast";
import { formatDateShort } from "@/utils/format";
import type { WorkExperienceResponse } from "@/types";

export function ExperienceSection({
  experiences,
}: {
  experiences: WorkExperienceResponse[];
}) {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<WorkExperienceResponse | undefined>();
  const [deleting, setDeleting] = React.useState<WorkExperienceResponse | undefined>();
  const deleteExperience = useDeleteExperience();

  function openAdd() {
    setEditing(undefined);
    setDialogOpen(true);
  }

  function openEdit(experience: WorkExperienceResponse) {
    setEditing(experience);
    setDialogOpen(true);
  }

  async function confirmDelete() {
    if (!deleting?.id) return;
    try {
      await deleteExperience.mutateAsync(deleting.id);
      toast.success("Experience removed");
      setDeleting(undefined);
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2">
          <Briefcase className="size-4 text-muted-foreground" />
          Work experience
        </CardTitle>
        <Button size="sm" onClick={openAdd}>
          <Plus className="size-4" />
          Add
        </Button>
      </CardHeader>
      <CardContent>
        {experiences.length === 0 ? (
          <EmptyState
            title="No work experience yet"
            description="Add roles you've held so AI generation can reference them."
            className="py-10"
          />
        ) : (
          <ul className="divide-y divide-border">
            {experiences.map((exp) => (
              <li key={exp.id} className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="font-medium text-foreground">{exp.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {exp.company}
                    {exp.location ? ` · ${exp.location}` : ""}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {formatDateShort(exp.startDate)} —{" "}
                    {exp.endDate ? formatDateShort(exp.endDate) : "Present"}
                  </p>
                  {exp.description && (
                    <p className="mt-2 text-sm text-muted-foreground whitespace-pre-line">
                      {exp.description}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 gap-1">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Edit"
                    onClick={() => openEdit(exp)}
                  >
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Delete"
                    onClick={() => setDeleting(exp)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>

      <ExperienceFormDialog open={dialogOpen} onOpenChange={setDialogOpen} experience={editing} />

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(undefined)}
        title="Remove this experience?"
        description="This action cannot be undone."
        confirmLabel="Remove"
        destructive
        isLoading={deleteExperience.isPending}
        onConfirm={confirmDelete}
      />
    </Card>
  );
}
