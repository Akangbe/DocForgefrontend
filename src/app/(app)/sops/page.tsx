"use client";

import * as React from "react";
import { GraduationCap } from "lucide-react";
import toast from "react-hot-toast";

import { DocumentsToolbar } from "@/components/shared/documents-toolbar";
import { DocumentList, DocumentRow } from "@/components/shared/document-row";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { ListSkeleton } from "@/components/shared/list-skeleton";
import { PageHeader } from "@/components/shared/page-header";
import { PaginationControls } from "@/components/shared/pagination-controls";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { usePageParam } from "@/hooks/use-page-param";
import { useDeleteSop, useSops } from "@/features/sops/hooks";
import { showApiErrorToast } from "@/lib/error-toast";
import type { SopSummaryResponse } from "@/types";

const sortOptions = [
  { value: "updated_desc", label: "Last updated" },
  { value: "title_asc", label: "Title A-Z" },
];

export default function SopsPage() {
  const { page, setPage } = usePageParam();
  const [search, setSearch] = React.useState("");
  const [sort, setSort] = React.useState(sortOptions[0].value);
  const debouncedSearch = useDebouncedValue(search, 300);
  const [deleting, setDeleting] = React.useState<SopSummaryResponse | undefined>();

  const sops = useSops(page);
  const deleteSop = useDeleteSop();

  const items = React.useMemo(() => {
    let content = sops.data?.content ?? [];
    if (debouncedSearch.trim()) {
      const q = debouncedSearch.trim().toLowerCase();
      content = content.filter(
        (s) =>
          s.title?.toLowerCase().includes(q) ||
          s.institution?.toLowerCase().includes(q) ||
          s.program?.toLowerCase().includes(q)
      );
    }
    content = [...content].sort((a, b) => {
      if (sort === "title_asc") return (a.title ?? "").localeCompare(b.title ?? "");
      return (b.updatedAt ?? "").localeCompare(a.updatedAt ?? "");
    });
    return content;
  }, [sops.data, debouncedSearch, sort]);

  async function confirmDelete() {
    if (!deleting?.id) return;
    try {
      await deleteSop.mutateAsync(deleting.id);
      toast.success("SOP deleted");
      setDeleting(undefined);
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Statements of Purpose"
        description="Generate and manage AI-drafted SOPs for your target programs."
      />

      <DocumentsToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search SOPs on this page..."
        sort={sort}
        onSortChange={setSort}
        sortOptions={sortOptions}
        newHref="/sops/new"
        newLabel="New SOP"
      />

      {sops.isLoading ? (
        <ListSkeleton />
      ) : sops.isError ? (
        <ErrorState onRetry={() => sops.refetch()} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title={debouncedSearch ? "No SOPs match your search" : "No SOPs yet"}
          description={
            debouncedSearch
              ? "Try a different search term."
              : "Generate your first AI statement of purpose."
          }
        />
      ) : (
        <DocumentList>
          {items.map((sop) => (
            <DocumentRow
              key={sop.id}
              href={`/sops/${sop.id}`}
              title={sop.title ?? "Untitled SOP"}
              metaLine={[sop.institution, sop.program].filter(Boolean).join(" · ") || undefined}
              updatedAt={sop.updatedAt}
              onDelete={() => setDeleting(sop)}
            />
          ))}
        </DocumentList>
      )}

      {sops.data && (
        <PaginationControls
          page={sops.data.page ?? page}
          totalPages={sops.data.totalPages ?? 1}
          totalElements={sops.data.totalElements ?? 0}
          onPageChange={setPage}
        />
      )}

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(undefined)}
        title="Delete this SOP?"
        description="This action cannot be undone."
        confirmLabel="Delete"
        destructive
        isLoading={deleteSop.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
