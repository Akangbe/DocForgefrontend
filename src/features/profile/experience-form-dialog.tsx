"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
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
import { useAddExperience, useUpdateExperience } from "@/features/profile/hooks";
import {
  workExperienceSchema,
  type WorkExperienceFormValues,
} from "@/features/profile/schemas";
import type { WorkExperienceResponse } from "@/types";

interface ExperienceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  experience?: WorkExperienceResponse;
}

export function ExperienceFormDialog({
  open,
  onOpenChange,
  experience,
}: ExperienceFormDialogProps) {
  const isEdit = !!experience;
  const addExperience = useAddExperience();
  const updateExperience = useUpdateExperience();
  const isPending = addExperience.isPending || updateExperience.isPending;

  const form = useForm<WorkExperienceFormValues>({
    resolver: zodResolver(workExperienceSchema),
    defaultValues: {
      company: "",
      title: "",
      location: "",
      startDate: "",
      endDate: "",
      description: "",
    },
  });

  const [current, setCurrent] = React.useState(false);

  React.useEffect(() => {
    if (open) {
      form.reset({
        company: experience?.company ?? "",
        title: experience?.title ?? "",
        location: experience?.location ?? "",
        startDate: experience?.startDate ?? "",
        endDate: experience?.endDate ?? "",
        description: experience?.description ?? "",
      });
      setCurrent(!experience?.endDate);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, experience]);

  async function onSubmit(values: WorkExperienceFormValues) {
    const payload = { ...values, endDate: current ? "" : values.endDate };
    try {
      if (isEdit && experience?.id) {
        await updateExperience.mutateAsync({ id: experience.id, payload });
        toast.success("Experience updated");
      } else {
        await addExperience.mutateAsync(payload);
        toast.success("Experience added");
      }
      onOpenChange(false);
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit experience" : "Add experience"}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Job title</FormLabel>
                    <FormControl>
                      <Input placeholder="Product Designer" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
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
            </div>
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl>
                    <Input placeholder="Remote" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End date</FormLabel>
                    <FormControl>
                      <Input type="date" disabled={current} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-muted-foreground">
              <Checkbox
                checked={current}
                onCheckedChange={(checked) => setCurrent(checked === true)}
              />
              I currently work here
            </label>
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea rows={3} placeholder="Key responsibilities..." {...field} />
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
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="size-4 animate-spin" />}
                {isEdit ? "Save changes" : "Add experience"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
