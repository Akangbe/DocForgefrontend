"use client";

import * as React from "react";
import { Mails } from "lucide-react";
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
import { useCoverLetters, useDeleteCoverLetter } from "@/features/cover-letters/hooks";
import { showApiErrorToast } from "@/lib/error-toast";
import type { CoverLetterSummaryResponse } from "@/types";

const sortOptions = [
  { value: "updated_desc", label: "Last updated" },
  { value: "title_asc", label: "Title A-Z" },
];

export default function CoverLettersPage() {
  const { page, setPage } = usePageParam();
  const [search, setSearch] = React.useState("");
  const [sort, setSort] = React.useState(sortOptions[0].value);
  const debouncedSearch = useDebouncedValue(search, 300);
  const [deleting, setDeleting] = React.useState<CoverLetterSummaryResponse | undefined>();

  const coverLetters = useCoverLetters(page);
  const deleteCoverLetter = useDeleteCoverLetter();

  const items = React.useMemo(() => {
    let content = coverLetters.data?.content ?? [];
    if (debouncedSearch.trim()) {
      const q = debouncedSearch.trim().toLowerCase();
      content = content.filter(
        (c) =>
          c.title?.toLowerCase().includes(q) ||
          c.company?.toLowerCase().includes(q) ||
          c.jobTitle?.toLowerCase().includes(q)
      );
    }
    content = [...content].sort((a, b) => {
      if (sort === "title_asc") return (a.title ?? "").localeCompare(b.title ?? "");
      return (b.updatedAt ?? "").localeCompare(a.updatedAt ?? "");
    });
    return content;
  }, [coverLetters.data, debouncedSearch, sort]);

  async function confirmDelete() {
    if (!deleting?.id) return;
    try {
      await deleteCoverLetter.mutateAsync(deleting.id);
      toast.success("Cover letter deleted");
      setDeleting(undefined);
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cover Letters"
        description="Generate and manage AI-tailored cover letters."
      />

      <DocumentsToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search cover letters on this page..."
        sort={sort}
        onSortChange={setSort}
        sortOptions={sortOptions}
        newHref="/cover-letters/new"
        newLabel="New cover letter"
      />

      {coverLetters.isLoading ? (
        <ListSkeleton />
      ) : coverLetters.isError ? (
        <ErrorState onRetry={() => coverLetters.refetch()} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Mails}
          title={debouncedSearch ? "No cover letters match your search" : "No cover letters yet"}
          description={
            debouncedSearch
              ? "Try a different search term."
              : "Generate your first AI cover letter."
          }
        />
      ) : (
        <DocumentList>
          {items.map((coverLetter) => (
            <DocumentRow
              key={coverLetter.id}
              href={`/cover-letters/${coverLetter.id}`}
              title={coverLetter.title ?? "Untitled cover letter"}
              metaLine={
                [coverLetter.company, coverLetter.jobTitle].filter(Boolean).join(" · ") ||
                undefined
              }
              updatedAt={coverLetter.updatedAt}
              onDelete={() => setDeleting(coverLetter)}
            />
          ))}
        </DocumentList>
      )}

      {coverLetters.data && (
        <PaginationControls
          page={coverLetters.data.page ?? page}
          totalPages={coverLetters.data.totalPages ?? 1}
          totalElements={coverLetters.data.totalElements ?? 0}
          onPageChange={setPage}
        />
      )}

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(undefined)}
        title="Delete this cover letter?"
        description="This action cannot be undone."
        confirmLabel="Delete"
        destructive
        isLoading={deleteCoverLetter.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
