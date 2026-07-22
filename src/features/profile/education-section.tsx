"use client";

import * as React from "react";
import { GraduationCap, Pencil, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { EducationFormDialog } from "@/features/profile/education-form-dialog";
import { useDeleteEducation } from "@/features/profile/hooks";
import { showApiErrorToast } from "@/lib/error-toast";
import { formatDateShort } from "@/utils/format";
import type { EducationResponse } from "@/types";

export function EducationSection({ educations }: { educations: EducationResponse[] }) {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<EducationResponse | undefined>();
  const [deleting, setDeleting] = React.useState<EducationResponse | undefined>();
  const deleteEducation = useDeleteEducation();

  function openAdd() {
    setEditing(undefined);
    setDialogOpen(true);
  }

  function openEdit(education: EducationResponse) {
    setEditing(education);
    setDialogOpen(true);
  }

  async function confirmDelete() {
    if (!deleting?.id) return;
    try {
      await deleteEducation.mutateAsync(deleting.id);
      toast.success("Education removed");
      setDeleting(undefined);
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2">
          <GraduationCap className="size-4 text-muted-foreground" />
          Education
        </CardTitle>
        <Button size="sm" onClick={openAdd}>
          <Plus className="size-4" />
          Add
        </Button>
      </CardHeader>
      <CardContent>
        {educations.length === 0 ? (
          <EmptyState
            title="No education yet"
            description="Add your academic background."
            className="py-10"
          />
        ) : (
          <ul className="divide-y divide-border">
            {educations.map((edu) => (
              <li key={edu.id} className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="font-medium text-foreground">{edu.institution}</p>
                  <p className="text-sm text-muted-foreground">
                    {edu.degree}
                    {edu.fieldOfStudy ? ` · ${edu.fieldOfStudy}` : ""}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {formatDateShort(edu.startDate)} —{" "}
                    {edu.endDate ? formatDateShort(edu.endDate) : "Present"}
                    {edu.grade ? ` · ${edu.grade}` : ""}
                  </p>
                  {edu.description && (
                    <p className="mt-2 text-sm text-muted-foreground whitespace-pre-line">
                      {edu.description}
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 gap-1">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Edit"
                    onClick={() => openEdit(edu)}
                  >
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Delete"
                    onClick={() => setDeleting(edu)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>

      <EducationFormDialog open={dialogOpen} onOpenChange={setDialogOpen} education={editing} />

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(undefined)}
        title="Remove this education?"
        description="This action cannot be undone."
        confirmLabel="Remove"
        destructive
        isLoading={deleteEducation.isPending}
        onConfirm={confirmDelete}
      />
    </Card>
  );
}
