import { cn } from "@/lib/utils";

/**
 * Score is encoded three ways — arc length, colour, and a written band label —
 * so the reading never depends on colour alone. The track and the arc share a
 * round cap and the same width so a 0 score still reads as a complete
 * instrument rather than as a broken one.
 */
export function scoreBand(score: number): {
  label: string;
  tone: "success" | "warning" | "destructive";
} {
  if (score >= 70) return { label: "Strong match", tone: "success" };
  if (score >= 40) return { label: "Partial match", tone: "warning" };
  return { label: "Weak match", tone: "destructive" };
}

const strokeTone = {
  success: "stroke-success",
  warning: "stroke-warning",
  destructive: "stroke-destructive",
} as const;

const textTone = {
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
} as const;

export function ScoreRing({
  score,
  size = 112,
  className,
}: {
  score: number;
  size?: number;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const band = scoreBand(clamped);

  const stroke = size * 0.075;
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - clamped / 100);

  return (
    <div
      className={cn("relative shrink-0", className)}
      style={{ width: size, height: size }}
      role="img"
      aria-label={`ATS match score ${clamped} out of 100. ${band.label}.`}
    >
      <svg viewBox={`0 0 ${size} ${size}`} className="size-full -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          className="stroke-line"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn(
            strokeTone[band.tone],
            "transition-[stroke-dashoffset] duration-700 ease-out-quint"
          )}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          data-numeric
          className={cn(
            "text-[1.75rem] leading-none font-semibold tracking-[-0.03em]",
            textTone[band.tone]
          )}
        >
          {clamped}
        </span>
        <span className="eyebrow mt-1 text-fg-faint">/ 100</span>
      </div>
    </div>
  );
}
