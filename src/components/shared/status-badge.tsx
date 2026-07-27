import { Badge } from "@/components/ui/badge";
import type { SubscriptionStatus, UserRole } from "@/types";

/**
 * Status is communicated by a semantic badge variant plus a leading dot.
 * The dot carries the colour so the label itself can stay high-contrast and
 * readable — colour-as-text fails for the ~8% of users with a CVD.
 */
function Dot({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`size-1.5 shrink-0 rounded-full bg-current ${className ?? ""}`}
    />
  );
}

const statusVariant: Record<
  SubscriptionStatus,
  "success" | "muted" | "destructive"
> = {
  ACTIVE: "success",
  CANCELED: "muted",
  EXPIRED: "destructive",
};

export function SubscriptionStatusBadge({ status }: { status: SubscriptionStatus }) {
  return (
    <Badge variant={statusVariant[status]} className="gap-1.5 pl-1.5">
      <Dot />
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </Badge>
  );
}

export function PlanBadge({ plan }: { plan: "FREE" | "PRO" }) {
  return (
    <Badge
      variant={plan === "PRO" ? "default" : "outline"}
      className="eyebrow h-5.5 px-1.5 tracking-[0.08em]"
    >
      {plan}
    </Badge>
  );
}

const roleVariant: Record<UserRole, "outline" | "brand" | "warning"> = {
  USER: "outline",
  ADMIN: "brand",
  SUPER_ADMIN: "warning",
};

export function RoleBadge({ role }: { role: UserRole }) {
  return <Badge variant={roleVariant[role]}>{role.replace("_", " ")}</Badge>;
}
