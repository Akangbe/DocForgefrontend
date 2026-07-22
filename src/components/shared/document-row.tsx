"use client";

import Link from "next/link";
import { MoreVertical, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatRelativeTime } from "@/utils/format";

interface DocumentRowProps {
  href: string;
  title: string;
  metaLine?: string;
  updatedAt?: string;
  onDelete: () => void;
  extraActions?: React.ReactNode;
}

export function DocumentRow({
  href,
  title,
  metaLine,
  updatedAt,
  onDelete,
  extraActions,
}: DocumentRowProps) {
  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardContent className="flex items-center justify-between gap-4">
        <Link href={href} className="min-w-0 flex-1">
          <p className="truncate font-medium text-foreground">{title}</p>
          {metaLine && <p className="truncate text-sm text-muted-foreground">{metaLine}</p>}
        </Link>
        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden text-xs text-muted-foreground sm:block">
            Updated {formatRelativeTime(updatedAt)}
          </span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label="More actions">
                <MoreVertical className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={href}>Open</Link>
              </DropdownMenuItem>
              {extraActions}
              <DropdownMenuItem variant="destructive" onSelect={onDelete}>
                <Trash2 className="size-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardContent>
    </Card>
  );
}
