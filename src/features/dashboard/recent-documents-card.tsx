"use client";

import Link from "next/link";
import { ArrowRight, type LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { formatRelativeTime } from "@/utils/format";

interface RecentDocumentsCardProps {
  title: string;
  icon: LucideIcon;
  viewAllHref: string;
  newHref: string;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  items: { id: string; title: string; subtitle?: string; updatedAt?: string }[];
  emptyLabel: string;
}

export function RecentDocumentsCard({
  title,
  icon: Icon,
  viewAllHref,
  newHref,
  isLoading,
  isError,
  onRetry,
  items,
  emptyLabel,
}: RecentDocumentsCardProps) {
  return (
    <Card className="h-full">
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 text-base">
          <Icon className="size-4 text-muted-foreground" />
          {title}
        </CardTitle>
        <Button asChild variant="ghost" size="sm">
          <Link href={viewAllHref}>
            View all
            <ArrowRight className="size-3.5" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : isError ? (
          <ErrorState onRetry={onRetry} className="py-8" />
        ) : items.length === 0 ? (
          <EmptyState
            icon={Icon}
            title={emptyLabel}
            action={
              <Button asChild size="sm">
                <Link href={newHref}>Create your first one</Link>
              </Button>
            }
            className="py-8"
          />
        ) : (
          <ul className="divide-y divide-border">
            {items.map((item) => (
              <li key={item.id}>
                <Link
                  href={`${viewAllHref}/${item.id}`}
                  className="flex items-center justify-between gap-3 py-3 text-sm transition-colors first:pt-0 last:pb-0 hover:text-primary"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-foreground">{item.title}</p>
                    {item.subtitle && (
                      <p className="truncate text-xs text-muted-foreground">
                        {item.subtitle}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {formatRelativeTime(item.updatedAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
