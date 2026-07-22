"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Download,
  FileSearch2,
  Loader2,
  Printer,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AutosaveIndicator } from "@/components/shared/autosave-indicator";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { CopyButton } from "@/components/shared/copy-button";
import { MarkdownContent } from "@/components/shared/markdown-content";
import { MarkdownEditor } from "@/components/shared/markdown-editor";
import { useAutosave } from "@/hooks/use-autosave";
import {
  useDeleteResume,
  useExportResumePdf,
  useUpdateResume,
} from "@/features/resumes/hooks";
import { AtsReviewDialog } from "@/features/resumes/ats-review-dialog";
import { JobMatchDialog } from "@/features/resumes/job-match-dialog";
import { TailorDialog } from "@/features/resumes/tailor-dialog";
import { showApiErrorToast } from "@/lib/error-toast";
import { formatDate } from "@/utils/format";
import type { ResumeResponse } from "@/types";

export function ResumeEditor({ resume }: { resume: ResumeResponse }) {
  const router = useRouter();
  const [title, setTitle] = React.useState(resume.title ?? "");
  const [content, setContent] = React.useState(resume.content ?? "");
  const [tailorOpen, setTailorOpen] = React.useState(false);
  const [atsOpen, setAtsOpen] = React.useState(false);
  const [jobMatchOpen, setJobMatchOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);

  const updateResume = useUpdateResume(resume.id!);
  const deleteResume = useDeleteResume();
  const exportPdf = useExportResumePdf();

  const { status } = useAutosave({
    value: { title, content },
    onSave: (value) => updateResume.mutateAsync(value),
    enabled: title.trim().length > 0 && content.trim().length > 0,
  });

  React.useEffect(() => {
    function beforeUnload(e: BeforeUnloadEvent) {
      if (status === "saving") e.preventDefault();
    }
    window.addEventListener("beforeunload", beforeUnload);
    return () => window.removeEventListener("beforeunload", beforeUnload);
  }, [status]);

  async function confirmDelete() {
    try {
      await deleteResume.mutateAsync(resume.id!);
      toast.success("Resume deleted");
      router.push("/resumes");
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  async function handleExportPdf() {
    try {
      const { url } = await exportPdf.mutateAsync(resume.id!);
      if (url) {
        window.open(url, "_blank", "noopener,noreferrer");
        toast.success("PDF exported");
      }
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="icon-sm">
            <Link href="/resumes">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <div>
            <p className="text-xs text-muted-foreground">
              Created {formatDate(resume.createdAt)}
            </p>
            <AutosaveIndicator status={status} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setJobMatchOpen(true)}>
            <Target className="size-4" />
            Job match
          </Button>
          <Button variant="outline" size="sm" onClick={() => setAtsOpen(true)}>
            <FileSearch2 className="size-4" />
            ATS review
          </Button>
          <Button variant="outline" size="sm" onClick={() => setTailorOpen(true)}>
            <Sparkles className="size-4" />
            Tailor
          </Button>
          <CopyButton value={content} label="Copy" />
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportPdf}
            disabled={exportPdf.isPending}
          >
            {exportPdf.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Download className="size-4" />
            )}
            Export PDF
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="size-4" />
            Print
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDeleteOpen(true)}
            className="text-destructive hover:text-destructive"
          >
            <Trash2 className="size-4" />
            Delete
          </Button>
        </div>
      </div>

      {(resume.targetRole || resume.jobDescription) && (
        <div className="no-print flex flex-wrap gap-2">
          {resume.targetRole && (
            <Badge variant="outline">Target role: {resume.targetRole}</Badge>
          )}
        </div>
      )}

      <div className="space-y-4 rounded-xl border border-border/60 bg-card p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)] print:border-0 print:p-0 print:shadow-none">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Resume title"
          maxLength={150}
          className="no-print border-none px-0 text-2xl font-semibold shadow-none focus-visible:ring-0"
        />
        <h1 className="hidden text-3xl font-semibold text-foreground print:block">{title}</h1>
        <MarkdownEditor
          value={content}
          onChange={setContent}
          placeholder="Your resume content (Markdown)..."
          maxLength={50000}
          rows={24}
        />
        <div className="hidden print:block">
          <MarkdownContent content={content} />
        </div>
      </div>

      <TailorDialog resumeId={resume.id!} open={tailorOpen} onOpenChange={setTailorOpen} />
      <AtsReviewDialog resumeId={resume.id!} open={atsOpen} onOpenChange={setAtsOpen} />
      <JobMatchDialog resumeId={resume.id!} open={jobMatchOpen} onOpenChange={setJobMatchOpen} />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this resume?"
        description="This action cannot be undone."
        confirmLabel="Delete"
        destructive
        isLoading={deleteResume.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
