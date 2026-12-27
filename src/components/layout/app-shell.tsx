"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";

import { CommandPalette } from "@/components/layout/command-palette";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { useAuth } from "@/providers/auth-provider";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [commandOpen, setCommandOpen] = React.useState(false);

  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      const fullPath =
        typeof window !== "undefined" ? `${pathname}${window.location.search}` : pathname;
      const next = pathname && pathname !== "/login" ? `?next=${encodeURIComponent(fullPath)}` : "";
      router.replace(`/login${next}`);
    }
  }, [isLoading, isAuthenticated, pathname, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div
        role="status"
        aria-label="Loading"
        className="flex min-h-screen items-center justify-center bg-background"
      >
        <div className="size-5 animate-spin rounded-full border-2 border-line border-t-brand" />
      </div>
    );
  }

  /* print: the shell's own background would otherwise fill the space under a
     short résumé, a grey (or, in dark mode, black) band on the PDF. */
  return (
    <div className="flex min-h-screen bg-background print:min-h-0 print:bg-white">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenCommandPalette={() => setCommandOpen(true)} />
        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-336">{children}</div>
        </main>
      </div>
      <CommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
    </div>
  );
}
