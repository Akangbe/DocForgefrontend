"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function usePageParam() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const page = React.useMemo(() => {
    const raw = Number(searchParams.get("page") ?? "0");
    return Number.isFinite(raw) && raw >= 0 ? raw : 0;
  }, [searchParams]);

  const setPage = React.useCallback(
    (nextPage: number) => {
      const params = new URLSearchParams(searchParams.toString());
      if (nextPage <= 0) {
        params.delete("page");
      } else {
        params.set("page", String(nextPage));
      }
      const query = params.toString();
      router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  return { page, setPage };
}
