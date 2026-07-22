import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { SubscriptionStatus, UserRole } from "@/types";

const statusStyles: Record<SubscriptionStatus, string> = {
  ACTIVE: "bg-success/10 text-success border-success/20",
  CANCELED: "bg-muted text-muted-foreground border-border",
  EXPIRED: "bg-destructive/10 text-destructive border-destructive/20",
};

export function SubscriptionStatusBadge({ status }: { status: SubscriptionStatus }) {
  return (
    <Badge variant="outline" className={cn("font-medium", statusStyles[status])}>
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </Badge>
  );
}

export function PlanBadge({ plan }: { plan: "FREE" | "PRO" }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "font-medium",
        plan === "PRO"
          ? "bg-primary/10 text-primary border-primary/20"
          : "bg-secondary text-secondary-foreground border-border"
      )}
    >
      {plan}
    </Badge>
  );
}

const roleStyles: Record<UserRole, string> = {
  USER: "bg-secondary text-secondary-foreground border-border",
  ADMIN: "bg-accent text-accent-foreground border-accent/30",
  SUPER_ADMIN: "bg-warning/10 text-warning border-warning/20",
};

export function RoleBadge({ role }: { role: UserRole }) {
  return (
    <Badge variant="outline" className={cn("font-medium", roleStyles[role])}>
      {role.replace("_", " ")}
    </Badge>
  );
}
