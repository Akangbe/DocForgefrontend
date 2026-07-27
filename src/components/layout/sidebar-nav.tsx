"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";
import type { NavItem } from "@/components/layout/nav-config";

export function SidebarNavGroup({
  items,
  label,
  onNavigate,
}: {
  items: NavItem[];
  label?: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <div>
      {label && (
        <p className="eyebrow px-2.5 pb-2 text-fg-faint">{label}</p>
      )}
      <div className="space-y-0.5">
        {items.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group/nav relative flex items-center gap-2.5 rounded-md px-2.5 py-1.5",
                "text-[0.8125rem] font-medium",
                "transition-colors duration-150 ease-out-quint",
                "outline-none focus-ring-inset",
                active
                  ? /* A raised chip: the item lifts off the recessed sidebar
                       onto the same white as the content area. Reads as the
                       current surface rather than as a coloured highlight. */
                    "bg-sidebar-accent text-fg shadow-xs"
                  : "text-fg-muted hover:bg-sidebar-accent/60 hover:text-fg"
              )}
            >
              <Icon
                className={cn(
                  "size-4 shrink-0 transition-colors",
                  active ? "text-brand" : "text-fg-faint group-hover/nav:text-fg-subtle"
                )}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
