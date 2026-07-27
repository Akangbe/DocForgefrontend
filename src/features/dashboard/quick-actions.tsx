import Link from "next/link";
import { ArrowRight, FileSearch2, FileText, GraduationCap, Mails } from "lucide-react";

const actions = [
  {
    label: "Resume",
    description: "Generate from your profile",
    href: "/resumes/new",
    icon: FileText,
  },
  {
    label: "Cover letter",
    description: "Tailored to a job posting",
    href: "/cover-letters/new",
    icon: Mails,
  },
  {
    label: "Statement of purpose",
    description: "For a target program",
    href: "/sops/new",
    icon: GraduationCap,
  },
  {
    label: "ATS review",
    description: "Score a resume against a job",
    href: "/ats-review",
    icon: FileSearch2,
  },
];

/**
 * Seamed cells rather than four separate hover-lifting cards. Translating a
 * card up on hover is the most common piece of borrowed motion in dashboard
 * templates; a background change and an arrow that advances is quieter and
 * reads as a real control.
 */
export function QuickActions() {
  return (
    <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line *:bg-surface sm:grid-cols-2 lg:grid-cols-4">
      {actions.map((action) => (
        <Link
          key={action.href}
          href={action.href}
          className="group/action flex items-center gap-3 px-5 py-4 transition-colors duration-150 ease-out-quint hover:bg-surface-hover focus-ring-inset"
        >
          <action.icon
            className="size-4 shrink-0 text-fg-faint transition-colors group-hover/action:text-brand"
            aria-hidden
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[0.8125rem] font-medium text-fg">
              {action.label}
            </p>
            <p className="truncate text-xs text-fg-subtle">{action.description}</p>
          </div>
          <ArrowRight
            className="size-3.5 shrink-0 text-fg-faint transition-transform duration-150 ease-out-quint group-hover/action:translate-x-0.5"
            aria-hidden
          />
        </Link>
      ))}
    </div>
  );
}
