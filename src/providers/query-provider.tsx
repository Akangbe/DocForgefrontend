"use client";

import * as React from "react";
import { MutationCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

import { extractApiError } from "@/lib/http";

export function QueryProvider({ children }: { children: React.ReactNode }) {
  const [client] = React.useState(() => {
    /* Any mutation may have spent an AI generation (generate, tailor, import,
       ATS review, assistant), so the usage meter re-fetches after each one,
       including failures, since a 402 limit error means the meter is stale too.
       One small GET; cheaper than wiring every AI hook by hand. */
    const queryClient: QueryClient = new QueryClient({
        mutationCache: new MutationCache({
          onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ["subscription", "usage"] });
          },
        }),
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            retry: (failureCount, error) => {
              const apiError = extractApiError(error);
              if (apiError.code === "NETWORK_ERROR") return failureCount < 2;
              return false;
            },
          },
          mutations: {
            retry: false,
          },
        },
      });
    return queryClient;
  });

  return (
    <QueryClientProvider client={client}>
      {children}
      {process.env.NODE_ENV === "development" && (
        <ReactQueryDevtools initialIsOpen={false} />
      )}
    </QueryClientProvider>
  );
}
