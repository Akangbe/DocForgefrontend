import { Check, Loader2, TriangleAlert } from "lucide-react";

import { cn } from "@/lib/utils";
import type { AutosaveStatus } from "@/hooks/use-autosave";

export function AutosaveIndicator({ status }: { status: AutosaveStatus }) {
  if (status === "idle") return null;

  const config: Record<Exclude<AutosaveStatus, "idle">, { icon: React.ReactNode; label: string; className: string }> = {
    saving: {
      icon: <Loader2 className="size-3.5 animate-spin" />,
      label: "Saving...",
      className: "text-muted-foreground",
    },
    saved: {
      icon: <Check className="size-3.5" />,
      label: "Saved",
      className: "text-success",
    },
    error: {
      icon: <TriangleAlert className="size-3.5" />,
      label: "Failed to save",
      className: "text-destructive",
    },
  };

  const { icon, label, className } = config[status];

  return (
    <span className={cn("flex items-center gap-1.5 text-xs font-medium", className)}>
      {icon}
      {label}
    </span>
  );
}
