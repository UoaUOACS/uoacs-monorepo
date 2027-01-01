"use client"

import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import type { FeatureFlagsResult, SessionResult } from "@uoacs/shared"
import { Toaster } from "@uoacs/ui/toast"
import { type ReactNode, useState } from "react"
import { FeatureFlagsProvider } from "@/context/FeatureFlagsContext"
import { SessionProvider } from "@/context/SessionContext"

export function Providers({
  children,
  initialFlags,
  initialSession,
}: {
  children: ReactNode
  initialFlags: FeatureFlagsResult
  initialSession: SessionResult
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: (failureCount, error) => {
              if (error instanceof Error && error.message.includes("401")) return false
              return failureCount < 1
            },
          },
        },
      }),
  )
  return (
    <SessionProvider initialSession={initialSession}>
      <FeatureFlagsProvider initialFlags={initialFlags}>
        <QueryClientProvider client={queryClient}>
          <Toaster />
          {children}
        </QueryClientProvider>
      </FeatureFlagsProvider>
    </SessionProvider>
  )
}
