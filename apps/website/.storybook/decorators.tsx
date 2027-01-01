import type { Decorator } from "@storybook/nextjs-vite"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { DEFAULT_FEATURE_FLAGS, type FeatureFlagsResult, type SessionResult } from "@uoacs/shared"
import { FeatureFlagsContext } from "@/context/FeatureFlagsContext"
import { type Session, SessionContext } from "@/context/SessionContext"

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
})

export const withProviders: Decorator = (Story, context) => {
  const session = context.parameters.session as Session | undefined
  const result: SessionResult = session
    ? { status: "authenticated", session }
    : { status: "unauthenticated" }
  const featureFlags = (context.parameters.featureFlags as FeatureFlagsResult | undefined) ?? {
    status: "ok",
    flags: DEFAULT_FEATURE_FLAGS,
  }
  return (
    <SessionContext.Provider value={result}>
      <FeatureFlagsContext.Provider value={featureFlags}>
        <QueryClientProvider client={queryClient}>
          <Story />
        </QueryClientProvider>
      </FeatureFlagsContext.Provider>
    </SessionContext.Provider>
  )
}
