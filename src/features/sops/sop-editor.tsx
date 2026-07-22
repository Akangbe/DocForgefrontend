"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Download, Loader2, Printer, Trash2 } from "lucide-react";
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
import { useDeleteSop, useExportSopPdf, useUpdateSop } from "@/features/sops/hooks";
import { showApiErrorToast } from "@/lib/error-toast";
import { formatDate } from "@/utils/format";
import type { SopResponse } from "@/types";

export function SopEditor({ sop }: { sop: SopResponse }) {
  const router = useRouter();
  const [title, setTitle] = React.useState(sop.title ?? "");
  const [content, setContent] = React.useState(sop.content ?? "");
  const [deleteOpen, setDeleteOpen] = React.useState(false);

  const updateSop = useUpdateSop(sop.id!);
  const deleteSop = useDeleteSop();
  const exportPdf = useExportSopPdf();

  const { status } = useAutosave({
    value: { title, content },
    onSave: (value) => updateSop.mutateAsync(value),
    enabled: title.trim().length > 0 && content.trim().length > 0,
  });

  async function confirmDelete() {
    try {
      await deleteSop.mutateAsync(sop.id!);
      toast.success("SOP deleted");
      router.push("/sops");
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  async function handleExportPdf() {
    try {
      const { url } = await exportPdf.mutateAsync(sop.id!);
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
            <Link href="/sops">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <div>
            <p className="text-xs text-muted-foreground">
              Created {formatDate(sop.createdAt)}
            </p>
            <AutosaveIndicator status={status} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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

      {(sop.institution || sop.program) && (
        <div className="no-print flex flex-wrap gap-2">
          {sop.institution && <Badge variant="outline">Institution: {sop.institution}</Badge>}
          {sop.program && <Badge variant="outline">Program: {sop.program}</Badge>}
        </div>
      )}

      <div className="space-y-4 rounded-xl border border-border/60 bg-card p-6 shadow-[0_1px_3px_rgba(0,0,0,0.04)] print:border-0 print:p-0 print:shadow-none">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="SOP title"
          maxLength={150}
          className="no-print border-none px-0 text-2xl font-semibold shadow-none focus-visible:ring-0"
        />
        <h1 className="hidden text-3xl font-semibold text-foreground print:block">{title}</h1>
        <MarkdownEditor
          value={content}
          onChange={setContent}
          placeholder="Your statement of purpose (Markdown)..."
          maxLength={50000}
          rows={24}
        />
        <div className="hidden print:block">
          <MarkdownContent content={content} />
        </div>
      </div>

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete this SOP?"
        description="This action cannot be undone."
        confirmLabel="Delete"
        destructive
        isLoading={deleteSop.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
