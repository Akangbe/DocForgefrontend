import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Page geometry at 96 CSS pixels per inch, which is what browsers use when
 * they rasterise for print. Rendering the sheet at exactly these dimensions
 * means what is on screen is what comes out of the printer — no separate
 * print stylesheet guessing at proportions.
 */
export const PAPER_SIZES = {
  A4: { label: "A4", width: 794, height: 1123, css: "A4" },
  Letter: { label: "US Letter", width: 816, height: 1056, css: "letter" },
} as const;

export type PaperSize = keyof typeof PAPER_SIZES;

/**
 * The sheet itself. Height is a *minimum* so content flows past one page and
 * the page-break guides show where the printer will cut, rather than the
 * document being silently clipped at 1123px.
 */
export function PaperSheet({
  size,
  zoom,
  children,
  className,
  showGuides = true,
  onPageCountChange,
}: {
  size: PaperSize;
  zoom: number;
  children: React.ReactNode;
  className?: string;
  showGuides?: boolean;
  onPageCountChange?: (pages: number) => void;
}) {
  const { width, height } = PAPER_SIZES[size];
  /* Explicitly `number` — PAPER_SIZES is `as const`, so inference would
     narrow this to the literal page heights and reject a measured value. */
  const [contentHeight, setContentHeight] = React.useState<number>(height);
  const sheetRef = React.useRef<HTMLDivElement>(null);

  /* Track the real rendered height so the zoom wrapper can reserve the
     correct space — a transform does not affect layout, so without this the
     surrounding scroll container would size to the unscaled sheet.
     ResizeObserver's contentRect is pre-transform, which is exactly the
     measurement page counting needs. */
  React.useEffect(() => {
    const el = sheetRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([record]) => {
      setContentHeight(record.contentRect.height);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const pages = Math.max(1, Math.ceil(contentHeight / height));

  React.useEffect(() => {
    onPageCountChange?.(pages);
  }, [pages, onPageCountChange]);

  return (
    <div
      data-paper-frame
      className="relative mx-auto"
      style={{
        width: width * zoom,
        height: contentHeight * zoom,
      }}
    >
      <div
        ref={sheetRef}
        data-resume-sheet
        className={cn(
          "absolute top-0 left-0 origin-top-left bg-white text-black shadow-lg",
          className
        )}
        style={{
          width,
          minHeight: height,
          transform: `scale(${zoom})`,
        }}
      >
        {children}

        {showGuides && pages > 1 && (
          <div aria-hidden className="pointer-events-none absolute inset-0 print:hidden">
            {Array.from({ length: pages - 1 }).map((_, i) => (
              <div
                key={i}
                className="absolute right-0 left-0 border-t border-dashed border-black/25"
                style={{ top: height * (i + 1) }}
              >
                <span className="absolute -top-2.5 right-2 rounded-sm bg-black/55 px-1.5 py-0.5 text-[9px] leading-none font-medium tracking-wide text-white">
                  Page {i + 2}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
