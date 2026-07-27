"use client";

import * as React from "react";
import { Check } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

import { PAPER_SIZES, type PaperSize } from "./paper";
import type { ResumeDocument } from "./parse-resume";
import { ACCENTS, TEMPLATES, type AccentId, type TemplateId } from "./registry";
import { ResumeDocumentView } from "./resume-document";

const THUMB_WIDTH = 176;

/**
 * Every thumbnail is a live render of the user's own résumé at true page
 * proportions, not a stock illustration. Choosing a template is a decision
 * about how *your* content sits on the page, and a generic placeholder image
 * cannot answer that — it also cannot go stale when a template changes.
 */
function TemplateThumb({
  doc,
  name,
  template,
  accent,
  paper,
}: {
  doc: ResumeDocument;
  name?: string;
  template: TemplateId;
  accent: AccentId;
  paper: PaperSize;
}) {
  const { width, height } = PAPER_SIZES[paper];
  const scale = THUMB_WIDTH / width;

  return (
    <div
      aria-hidden
      className="relative overflow-hidden rounded-md bg-white"
      style={{ width: THUMB_WIDTH, height: height * scale }}
    >
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{ width, height, transform: `scale(${scale})` }}
      >
        <ResumeDocumentView
          doc={doc}
          template={template}
          accent={accent}
          name={name}
        />
      </div>
      {/* Fades the crop instead of ending in a hard cut. */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-10"
        style={{
          background: "linear-gradient(to bottom, transparent, white)",
        }}
      />
    </div>
  );
}

export function TemplateGallery({
  doc,
  name,
  template,
  accent,
  paper,
  onSelect,
}: {
  doc: ResumeDocument;
  name?: string;
  template: TemplateId;
  accent: AccentId;
  paper: PaperSize;
  onSelect: (id: TemplateId) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {TEMPLATES.map((meta) => {
        const selected = meta.id === template;
        return (
          <button
            key={meta.id}
            type="button"
            onClick={() => onSelect(meta.id)}
            aria-pressed={selected}
            className={cn(
              "focus-ring group/tpl flex flex-col overflow-hidden rounded-xl border bg-surface text-left transition-all duration-150 ease-out-quint",
              selected
                ? "border-brand shadow-md ring-1 ring-brand"
                : "border-line shadow-xs hover:border-line-strong hover:shadow-md"
            )}
          >
            <div className="relative flex justify-center bg-surface-sunken p-4">
              <div className="overflow-hidden rounded-md shadow-sm ring-1 ring-black/8">
                <TemplateThumb
                  doc={doc}
                  name={name}
                  template={meta.id}
                  accent={accent}
                  paper={paper}
                />
              </div>
              {selected && (
                <span className="absolute top-2.5 right-2.5 flex size-5 items-center justify-center rounded-full bg-brand text-brand-foreground shadow-sm">
                  <Check className="size-3" strokeWidth={3} />
                </span>
              )}
            </div>

            <div className="flex flex-1 flex-col border-t border-line p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[0.875rem] font-semibold tracking-[-0.011em] text-fg">
                  {meta.name}
                </h3>
                <div className="flex gap-1">
                  {meta.traits.map((t) => (
                    <span
                      key={t}
                      className="rounded border border-line bg-surface-sunken px-1.5 py-0.5 text-[0.625rem] leading-none text-fg-subtle"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-fg-muted">
                {meta.tagline}
              </p>
              <p className="mt-auto pt-3 text-[0.6875rem] leading-relaxed text-fg-subtle">
                <span className="font-medium text-fg-muted">Best for </span>
                {meta.bestFor}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

export function AccentPicker({
  accent,
  onSelect,
}: {
  accent: AccentId;
  onSelect: (id: AccentId) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {ACCENTS.map((a) => {
        const selected = a.id === accent;
        return (
          <button
            key={a.id}
            type="button"
            onClick={() => onSelect(a.id)}
            aria-pressed={selected}
            title={a.name}
            className={cn(
              "focus-ring flex items-center gap-2 rounded-lg border py-1.5 pr-2.5 pl-1.5 transition-colors duration-150 ease-out-quint",
              selected
                ? "border-brand bg-brand-soft"
                : "border-line bg-surface hover:border-line-strong"
            )}
          >
            <span
              aria-hidden
              className="size-4 rounded-full ring-1 ring-black/10"
              style={{ background: a.hex }}
            />
            <span
              className={cn(
                "text-xs font-medium",
                selected ? "text-accent-foreground" : "text-fg-muted"
              )}
            >
              {a.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function PaperPicker({
  paper,
  onSelect,
}: {
  paper: PaperSize;
  onSelect: (size: PaperSize) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Paper size"
      className="inline-flex rounded-lg border border-line bg-surface-sunken p-0.5"
    >
      {(Object.keys(PAPER_SIZES) as PaperSize[]).map((size) => {
        const selected = size === paper;
        return (
          <button
            key={size}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onSelect(size)}
            className={cn(
              "focus-ring rounded-[7px] px-2.5 py-1 text-xs font-medium transition-colors duration-150 ease-out-quint",
              selected
                ? "bg-surface text-fg shadow-xs"
                : "text-fg-subtle hover:text-fg"
            )}
          >
            {PAPER_SIZES[size].label}
          </button>
        );
      })}
    </div>
  );
}

export function DesignDialog({
  open,
  onOpenChange,
  doc,
  name,
  template,
  accent,
  paper,
  onChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  doc: ResumeDocument;
  name?: string;
  template: TemplateId;
  accent: AccentId;
  paper: PaperSize;
  onChange: (patch: {
    template?: TemplateId;
    accent?: AccentId;
    paper?: PaperSize;
  }) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl lg:max-w-5xl">
        <DialogHeader>
          <DialogTitle>Choose a design</DialogTitle>
          <DialogDescription>
            Each preview is your résumé, laid out at true page proportions.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-2 space-y-7">
          <TemplateGallery
            doc={doc}
            name={name}
            template={template}
            accent={accent}
            paper={paper}
            onSelect={(id) => onChange({ template: id })}
          />

          <div className="grid gap-6 border-t border-line pt-6 sm:grid-cols-2">
            <div>
              <h3 className="eyebrow text-fg-subtle">Accent</h3>
              <p className="mt-1.5 mb-3 text-xs text-fg-muted">
                Kept dark enough to stay legible in greyscale print.
              </p>
              <AccentPicker
                accent={accent}
                onSelect={(id) => onChange({ accent: id })}
              />
            </div>
            <div>
              <h3 className="eyebrow text-fg-subtle">Paper</h3>
              <p className="mt-1.5 mb-3 text-xs text-fg-muted">
                A4 outside North America, US Letter within it.
              </p>
              <PaperPicker
                paper={paper}
                onSelect={(size) => onChange({ paper: size })}
              />
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
