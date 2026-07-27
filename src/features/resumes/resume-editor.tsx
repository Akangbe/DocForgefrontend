"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Columns2,
  Download,
  Eye,
  FileSearch2,
  Loader2,
  Pencil,
  Printer,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AutosaveIndicator } from "@/components/shared/autosave-indicator";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { CopyButton } from "@/components/shared/copy-button";
import { useAutosave } from "@/hooks/use-autosave";
import {
  useDeleteResume,
  useExportResumePdf,
  useUpdateResume,
} from "@/features/resumes/hooks";
import { AtsReviewDialog } from "@/features/resumes/ats-review-dialog";
import { JobMatchDialog } from "@/features/resumes/job-match-dialog";
import { TailorDialog } from "@/features/resumes/tailor-dialog";
import { ResumePreview } from "@/features/resumes/resume-preview";
import { DesignDialog } from "@/features/resumes/templates/template-picker";
import { useParsedResume } from "@/features/resumes/templates/resume-document";
import { useResumeStyle } from "@/features/resumes/templates/use-resume-template";
import { showApiErrorToast } from "@/lib/error-toast";
import { cn } from "@/lib/utils";
import { formatDate } from "@/utils/format";
import type { ResumeResponse } from "@/types";

type Pane = "split" | "edit" | "preview";

export function ResumeEditor({ resume }: { resume: ResumeResponse }) {
  const router = useRouter();
  const [title, setTitle] = React.useState(resume.title ?? "");
  const [content, setContent] = React.useState(resume.content ?? "");
  const [pane, setPane] = React.useState<Pane>("split");

  const [tailorOpen, setTailorOpen] = React.useState(false);
  const [atsOpen, setAtsOpen] = React.useState(false);
  const [jobMatchOpen, setJobMatchOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [designOpen, setDesignOpen] = React.useState(false);

  const { style, update: updateStyle } = useResumeStyle(resume.id!);
  const doc = useParsedResume(content);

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
    <div className="flex min-h-[calc(100vh-8.5rem)] flex-col gap-4">
      {/* ------------------------------------------------------- toolbar */}
      <div className="no-print flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="ghost" size="icon-sm" aria-label="Back to resumes">
            <Link href="/resumes">
              <ArrowLeft />
            </Link>
          </Button>

          <div className="min-w-0 flex-1">
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Untitled resume"
              maxLength={150}
              aria-label="Resume title"
              className="h-8 border-transparent bg-transparent px-2 text-[1.0625rem] font-semibold tracking-[-0.016em] shadow-none hover:border-line hover:bg-surface"
            />
            <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 px-2">
              <AutosaveIndicator status={status} />
              <span aria-hidden className="h-3 w-px bg-line" />
              <span className="text-xs text-fg-subtle">
                Created {formatDate(resume.createdAt)}
              </span>
              {resume.targetRole && (
                <Badge variant="outline">{resume.targetRole}</Badge>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <PaneToggle pane={pane} onChange={setPane} />
            <span aria-hidden className="mx-0.5 hidden h-5 w-px bg-line lg:block" />
            <Button variant="outline" size="sm" onClick={() => setJobMatchOpen(true)}>
              <Target className="size-3.5" />
              Job match
            </Button>
            <Button variant="outline" size="sm" onClick={() => setAtsOpen(true)}>
              <FileSearch2 className="size-3.5" />
              ATS review
            </Button>
            <Button variant="outline" size="sm" onClick={() => setTailorOpen(true)}>
              <Sparkles className="size-3.5" />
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
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Download className="size-3.5" />
              )}
              Export
            </Button>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="size-3.5" />
              Print
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDeleteOpen(true)}
              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 className="size-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {/* ----------------------------------------------------- workspace */}
      <div
        className={cn(
          "grid min-h-0 flex-1 gap-4",
          pane === "split" && "lg:grid-cols-2",
          "print:block"
        )}
      >
        {/* Editor shows for `edit` and `split`. On small screens `split`
            collapses to the editor alone, so no second copy is needed. */}
        <div
          className={cn(
            "no-print flex min-h-0 flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-xs",
            pane === "preview" && "hidden"
          )}
        >
          <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-line bg-surface-sunken/50 px-4">
            <h2 className="text-[0.8125rem] font-semibold tracking-[-0.008em] text-fg">
              Markdown
            </h2>
            <span className="text-xs text-fg-subtle tabular">
              {content.length.toLocaleString()} / 50,000
            </span>
          </div>
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={
              "# Your Name\nSenior Product Manager | you@example.com | Berlin\n\n## Summary\n…\n\n## Experience\n\n### Product Manager — Company\n2021 – Present\n- Achievement\n"
            }
            maxLength={50000}
            aria-label="Resume content in Markdown"
            spellCheck
            className="min-h-0 flex-1 resize-none rounded-none border-0 bg-transparent p-4 font-mono text-[0.8125rem] leading-[1.75] shadow-none focus-visible:outline-none"
          />
        </div>

        {/* `print:flex!` guarantees the sheet is in the document even when the
            user prints from the Edit pane — an !important display in the print
            media query is the only form that reliably beats `hidden`. */}
        <ResumePreview
          doc={doc}
          name={title}
          template={style.template}
          accent={style.accent}
          paper={style.paper}
          onOpenDesign={() => setDesignOpen(true)}
          className={cn(
            "print:flex!",
            pane === "edit" && "hidden",
            pane === "split" && "hidden lg:flex"
          )}
        />
      </div>

      {/* -------------------------------------------------------- modals */}
      <DesignDialog
        open={designOpen}
        onOpenChange={setDesignOpen}
        doc={doc}
        name={title}
        template={style.template}
        accent={style.accent}
        paper={style.paper}
        onChange={updateStyle}
      />
      <TailorDialog resumeId={resume.id!} open={tailorOpen} onOpenChange={setTailorOpen} />
      <AtsReviewDialog resumeId={resume.id!} open={atsOpen} onOpenChange={setAtsOpen} />
      <JobMatchDialog
        resumeId={resume.id!}
        open={jobMatchOpen}
        onOpenChange={setJobMatchOpen}
      />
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

function PaneToggle({
  pane,
  onChange,
}: {
  pane: Pane;
  onChange: (pane: Pane) => void;
}) {
  const options: { value: Pane; label: string; icon: React.ElementType }[] = [
    { value: "edit", label: "Edit", icon: Pencil },
    { value: "split", label: "Split", icon: Columns2 },
    { value: "preview", label: "Preview", icon: Eye },
  ];

  return (
    <div
      role="radiogroup"
      aria-label="Editor layout"
      className="inline-flex rounded-lg border border-line bg-surface-sunken p-0.5"
    >
      {options.map((option) => {
        const selected = option.value === pane;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={option.label}
            title={option.label}
            onClick={() => onChange(option.value)}
            className={cn(
              "focus-ring flex items-center gap-1.5 rounded-[7px] px-2 py-1 text-xs font-medium transition-colors duration-150 ease-out-quint",
              /* Split is a desktop-only affordance. */
              option.value === "split" && "hidden lg:flex",
              selected
                ? "bg-surface text-fg shadow-xs"
                : "text-fg-subtle hover:text-fg"
            )}
          >
            <option.icon className="size-3.5" />
            <span className="hidden xl:inline">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
