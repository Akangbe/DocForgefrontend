import Link from "next/link";
import { FileSearch2, GraduationCap, Mails, Sparkles } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const actions = [
  {
    label: "New resume",
    description: "Generate from your profile",
    href: "/resumes/new",
    icon: Sparkles,
  },
  {
    label: "New cover letter",
    description: "Tailored to a job posting",
    href: "/cover-letters/new",
    icon: Mails,
  },
  {
    label: "New SOP",
    description: "For a target program",
    href: "/sops/new",
    icon: GraduationCap,
  },
  {
    label: "ATS review",
    description: "Score a resume vs a job",
    href: "/ats-review",
    icon: FileSearch2,
  },
];

export function QuickActions() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {actions.map((action) => (
        <Link key={action.href} href={action.href}>
          <Card
            className={cn(
              "h-full transition-all hover:-translate-y-0.5 hover:shadow-md"
            )}
          >
            <CardContent className="flex items-center gap-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <action.icon className="size-4.5" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {action.label}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {action.description}
                </p>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
