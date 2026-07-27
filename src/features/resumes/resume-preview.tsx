"use client";

import * as React from "react";
import { Maximize2, Minus, Palette, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { PaperSheet, PAPER_SIZES } from "./templates/paper";
import type { ResumeDocument } from "./templates/parse-resume";
import { templateMeta, type AccentId, type TemplateId } from "./templates/registry";
import { ResumeDocumentView } from "./templates/resume-document";
import type { PaperSize } from "./templates/paper";

const ZOOM_STEPS = [0.5, 0.65, 0.8, 1, 1.25, 1.5];

export function ResumePreview({
  doc,
  name,
  template,
  accent,
  paper,
  onOpenDesign,
  className,
}: {
  doc: ResumeDocument;
  name?: string;
  template: TemplateId;
  accent: AccentId;
  paper: PaperSize;
  onOpenDesign: () => void;
  className?: string;
}) {
  const [zoomIndex, setZoomIndex] = React.useState(3);
  const [pages, setPages] = React.useState(1);
  const [autoFit, setAutoFit] = React.useState(true);
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const [fitZoom, setFitZoom] = React.useState(1);

  /* Fit-to-width keeps the whole sheet visible on narrow panes without the
     user having to reach for the zoom control first. */
  React.useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const measure = () => {
      const available = el.clientWidth - 48;
      setFitZoom(Math.min(1, Math.max(0.3, available / PAPER_SIZES[paper].width)));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    measure();
    return () => observer.disconnect();
  }, [paper]);

  const zoom = autoFit ? fitZoom : ZOOM_STEPS[zoomIndex];

  const stepZoom = (delta: number) => {
    const current = autoFit
      ? ZOOM_STEPS.reduce(
          (best, z, i) =>
            Math.abs(z - fitZoom) < Math.abs(ZOOM_STEPS[best] - fitZoom) ? i : best,
          0
        )
      : zoomIndex;
    const next = Math.min(ZOOM_STEPS.length - 1, Math.max(0, current + delta));
    setAutoFit(false);
    setZoomIndex(next);
  };

  return (
    <div
      data-preview-pane
      className={cn(
        "flex min-h-0 flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-xs",
        className
      )}
    >
      {/* Drives the printer's physical page size from the chosen paper, so
          Print → Save as PDF produces a correctly-sized document rather than
          whatever the browser last defaulted to. */}
      <style>{`@media print{@page{size:${PAPER_SIZES[paper].css};margin:0}}`}</style>

      <div className="no-print flex h-11 shrink-0 items-center gap-2 border-b border-line bg-surface-sunken/50 pr-2 pl-4">
        <h2 className="text-[0.8125rem] font-semibold tracking-[-0.008em] text-fg">
          Preview
        </h2>
        <span aria-hidden className="h-3.5 w-px bg-line" />
        <p className="truncate text-xs text-fg-subtle">
          {templateMeta(template).name} · {PAPER_SIZES[paper].label} ·{" "}
          <span className="tabular">
            {pages} page{pages === 1 ? "" : "s"}
          </span>
        </p>

        <div className="ml-auto flex items-center gap-1">
          <div className="hidden items-center rounded-lg border border-line bg-surface sm:flex">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Zoom out"
              onClick={() => stepZoom(-1)}
              className="rounded-r-none"
            >
              <Minus />
            </Button>
            <span
              className="w-11 text-center text-[0.6875rem] font-medium text-fg-muted tabular"
              aria-live="polite"
            >
              {Math.round(zoom * 100)}%
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Zoom in"
              onClick={() => stepZoom(1)}
              className="rounded-l-none"
            >
              <Plus />
            </Button>
          </div>

          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Fit to width"
            aria-pressed={autoFit}
            onClick={() => setAutoFit(true)}
            className={cn("hidden sm:flex", autoFit && "bg-surface-hover text-fg")}
          >
            <Maximize2 />
          </Button>

          <Button variant="outline" size="sm" onClick={onOpenDesign}>
            <Palette className="size-3.5" />
            Design
          </Button>
        </div>
      </div>

      <div
        ref={viewportRef}
        data-paper-viewport
        className="min-h-0 flex-1 overflow-auto bg-surface-sunken p-6"
      >
        <PaperSheet
          size={paper}
          zoom={zoom}
          onPageCountChange={setPages}
          className="print-sheet"
        >
          <ResumeDocumentView
            doc={doc}
            template={template}
            accent={accent}
            name={name}
          />
        </PaperSheet>
      </div>
    </div>
  );
}
