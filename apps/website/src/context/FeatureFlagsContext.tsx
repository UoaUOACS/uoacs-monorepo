"use client"

import type { FeatureFlag, FeatureFlagsResult } from "@uoacs/shared"
import { fetchClientFeatureFlags } from "@uoacs/shared/flags"
import { createContext, type ReactNode, useContext, useEffect, useRef, useState } from "react"
import { useSessionResult } from "@/context/SessionContext"

export const FeatureFlagsContext = createContext<FeatureFlagsResult | undefined>(undefined)

/** The full lookup result, for callers that must tell disabled from unreachable. */
export function useFeatureFlagsResult(): FeatureFlagsResult {
  const context = useContext(FeatureFlagsContext)
  if (context === undefined) throw new Error("useFeatureFlag must be used within Providers")
  return context
}

/** Whether a feature flag is enabled; returns `false` when the auth service is unreachable. */
export function useFeatureFlag(flag: FeatureFlag): boolean {
  const result = useFeatureFlagsResult()
  return result.status === "ok" && result.flags[flag] === true
}

export const FeatureFlagsProvider = ({
  children,
  initialFlags,
}: {
  children: ReactNode
  initialFlags: FeatureFlagsResult
}) => {
  const sessionResult = useSessionResult()
  const sessionStatus = sessionResult.status
  const userId = sessionResult.status === "authenticated" ? sessionResult.session.user.id : null

  // Key client-fetched overrides to the `initialFlags` reference that was active
  // when they were fetched, so a newer `initialFlags` from `router.refresh()`
  // takes effect immediately without an extra prop-sync render.
  const [override, setOverride] = useState<{
    source: FeatureFlagsResult
    flags: FeatureFlagsResult
  } | null>(null)
  const flags = override && override.source === initialFlags ? override.flags : initialFlags

  const prevUserIdRef = useRef<string | null>(userId)
  const recoveredInitialRef = useRef<FeatureFlagsResult | null>(null)

  useEffect(() => {
    const userChanged = prevUserIdRef.current !== userId
    prevUserIdRef.current = userId

    const needsUnavailableRecovery =
      initialFlags.status === "unavailable" &&
      sessionStatus !== "unavailable" &&
      recoveredInitialRef.current !== initialFlags

    if (!userChanged && !needsUnavailableRecovery) return

    const controller = new AbortController()
    fetchClientFeatureFlags(controller.signal)
      .then((nextFlags) => {
        if (controller.signal.aborted) return
        if (needsUnavailableRecovery) recoveredInitialRef.current = initialFlags
        setOverride({ source: initialFlags, flags: nextFlags })
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return
        if (needsUnavailableRecovery) recoveredInitialRef.current = initialFlags
        setOverride({ source: initialFlags, flags: { status: "unavailable" } })
      })

    return () => controller.abort()
  }, [initialFlags, sessionStatus, userId])

  return <FeatureFlagsContext.Provider value={flags}>{children}</FeatureFlagsContext.Provider>
}
