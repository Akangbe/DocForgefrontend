"use client";

import * as React from "react";
import toast from "react-hot-toast";

/**
 * Produces a PDF through the browser's own print engine.
 *
 * The server endpoints — `POST /{documents}/{id}/export-pdf` — accept no
 * request body, so they cannot be told which template, accent or paper size
 * to use, and they write the raw Markdown source into a monospace page with
 * the hashes and asterisks intact. The print pipeline instead renders the
 * exact DOM the user is looking at, which means the output always matches the
 * preview and stays real selectable text.
 *
 * Selectable text is the requirement that rules out the obvious alternative:
 * rasterising the preview with html2canvas would look correct but yield an
 * image-only PDF, and an applicant tracking system can extract nothing from
 * it — fatal for a product sold on ATS compatibility.
 *
 * Browsers seed the "Save as PDF" filename from document.title, so the title
 * is swapped for the document's own name and restored afterwards.
 */
export function usePdfDownload({
  title,
  content,
  fallbackName = "Document",
}: {
  title: string;
  content: string;
  fallbackName?: string;
}) {
  return React.useCallback(() => {
    if (!content.trim()) {
      toast.error("Nothing to export yet");
      return;
    }

    const previousTitle = document.title;
    const filename = (title.trim() || fallbackName)
      .replace(/[\\/:*?"<>|]+/g, "-")
      .slice(0, 120);

    const restore = () => {
      document.title = previousTitle;
    };

    document.title = filename;
    window.addEventListener("afterprint", restore, { once: true });

    try {
      window.print();
    } finally {
      /* Browsers that block on print() have already captured the filename by
         the time this runs; ones that return immediately restore via
         afterprint. The timeout is only a net so the tab title can never stay
         changed if neither happens. */
      window.setTimeout(restore, 3000);
    }
  }, [content, title, fallbackName]);
}
