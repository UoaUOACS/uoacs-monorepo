"use client"

import { AuthApiRoutes } from "../auth/routes"
import { type FeatureFlagsResult, featureFlagsResponseSchema } from "./definitions"

/**
 * Fetches evaluated feature flags for the current browser session from the auth service.
 * Returns `{ status: "unavailable" }` on network, HTTP, or payload errors (fail-closed).
 */
export async function fetchClientFeatureFlags(signal?: AbortSignal): Promise<FeatureFlagsResult> {
  const baseUrl = process.env.NEXT_PUBLIC_AUTH_URL
  if (!baseUrl) {
    console.error("[fetchClientFeatureFlags] Missing NEXT_PUBLIC_AUTH_URL")
    return { status: "unavailable" }
  }

  let response: Response
  try {
    response = await fetch(`${baseUrl}${AuthApiRoutes.FLAGS}`, {
      credentials: "include",
      cache: "no-store",
      signal,
    })
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err
    console.error("[fetchClientFeatureFlags] Failed to reach the auth service", { error: err })
    return { status: "unavailable" }
  }

  if (!response.ok) {
    console.error("[fetchClientFeatureFlags] Auth service answered with an error", {
      status: response.status,
    })
    return { status: "unavailable" }
  }

  let body: unknown
  try {
    body = await response.json()
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err
    console.error("[fetchClientFeatureFlags] Auth service returned invalid JSON", { error: err })
    return { status: "unavailable" }
  }

  const parsed = featureFlagsResponseSchema.safeParse(body)
  if (!parsed.success) {
    console.error("[fetchClientFeatureFlags] Auth service returned an unexpected payload", {
      issues: parsed.error.issues.map((issue) => issue.path.join(".")),
    })
    return { status: "unavailable" }
  }

  return { status: "ok", flags: parsed.data.flags }
}
