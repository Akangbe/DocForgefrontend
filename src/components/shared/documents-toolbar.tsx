"use client";

import Link from "next/link";
import { Plus, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type SortOption = { value: string; label: string };

interface DocumentsToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  sort: string;
  onSortChange: (value: string) => void;
  sortOptions: SortOption[];
  newHref: string;
  newLabel: string;
}

export function DocumentsToolbar({
  search,
  onSearchChange,
  searchPlaceholder = "Search...",
  sort,
  onSortChange,
  sortOptions,
  newHref,
  newLabel,
}: DocumentsToolbarProps) {
  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-fg-faint" />
          <Input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="h-9 pl-8.5"
          />
        </div>
        <Select value={sort} onValueChange={onSortChange}>
          <SelectTrigger className="h-9 sm:w-44">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button asChild size="lg">
        <Link href={newHref}>
          <Plus className="size-4" />
          {newLabel}
        </Link>
      </Button>
    </div>
  );
}
