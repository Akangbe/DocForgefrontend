"use client";

import * as React from "react";
import { FileText } from "lucide-react";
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
import { useDeleteResume, useResumes } from "@/features/resumes/hooks";
import { showApiErrorToast } from "@/lib/error-toast";
import type { ResumeSummaryResponse } from "@/types";

const sortOptions = [
  { value: "updated_desc", label: "Last updated" },
  { value: "title_asc", label: "Title A-Z" },
];

export default function ResumesPage() {
  const { page, setPage } = usePageParam();
  const [search, setSearch] = React.useState("");
  const [sort, setSort] = React.useState(sortOptions[0].value);
  const debouncedSearch = useDebouncedValue(search, 300);
  const [deleting, setDeleting] = React.useState<ResumeSummaryResponse | undefined>();

  const resumes = useResumes(page);
  const deleteResume = useDeleteResume();

  const items = React.useMemo(() => {
    let content = resumes.data?.content ?? [];
    if (debouncedSearch.trim()) {
      const q = debouncedSearch.trim().toLowerCase();
      content = content.filter(
        (r) =>
          r.title?.toLowerCase().includes(q) || r.targetRole?.toLowerCase().includes(q)
      );
    }
    content = [...content].sort((a, b) => {
      if (sort === "title_asc") return (a.title ?? "").localeCompare(b.title ?? "");
      return (b.updatedAt ?? "").localeCompare(a.updatedAt ?? "");
    });
    return content;
  }, [resumes.data, debouncedSearch, sort]);

  async function confirmDelete() {
    if (!deleting?.id) return;
    try {
      await deleteResume.mutateAsync(deleting.id);
      toast.success("Resume deleted");
      setDeleting(undefined);
    } catch (error) {
      showApiErrorToast(error);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Resumes"
        description="Generate, tailor, and manage your AI-built resumes."
      />

      <DocumentsToolbar
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search resumes on this page..."
        sort={sort}
        onSortChange={setSort}
        sortOptions={sortOptions}
        newHref="/resumes/new"
        newLabel="New resume"
      />

      {resumes.isLoading ? (
        <ListSkeleton />
      ) : resumes.isError ? (
        <ErrorState onRetry={() => resumes.refetch()} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={FileText}
          title={debouncedSearch ? "No resumes match your search" : "No resumes yet"}
          description={
            debouncedSearch
              ? "Try a different search term."
              : "Generate your first AI resume from your profile."
          }
        />
      ) : (
        <DocumentList>
          {items.map((resume) => (
            <DocumentRow
              key={resume.id}
              href={`/resumes/${resume.id}`}
              title={resume.title ?? "Untitled resume"}
              metaLine={resume.targetRole ?? undefined}
              updatedAt={resume.updatedAt}
              onDelete={() => setDeleting(resume)}
            />
          ))}
        </DocumentList>
      )}

      {resumes.data && (
        <PaginationControls
          page={resumes.data.page ?? page}
          totalPages={resumes.data.totalPages ?? 1}
          totalElements={resumes.data.totalElements ?? 0}
          onPageChange={setPage}
        />
      )}

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(undefined)}
        title="Delete this resume?"
        description="This action cannot be undone."
        confirmLabel="Delete"
        destructive
        isLoading={deleteResume.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
