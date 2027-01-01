import "server-only"
import { headers } from "next/headers"
import { unstable_rethrow } from "next/navigation"
import { cache } from "react"
import { AuthApiRoutes } from "../auth/routes"
import { sessionFetch } from "../auth/server/service"
import {
  type FeatureFlag,
  type FeatureFlagMap,
  type FeatureFlagsResult,
  featureFlagsResponseSchema,
} from "./definitions"

const FRESH_TTL_MS = 20_000
const STALE_TTL_MS = 60_000
const CACHE_MAX_ENTRIES = 500
const FETCH_TIMEOUT_MS = 5000

interface CacheEntry {
  flags: FeatureFlagMap
  freshUntil: number
  staleUntil: number
}

export interface FetchFeatureFlagsOptions {
  /** Optional lifecycle hook (e.g. `NextFetchEvent.waitUntil`) to keep background refreshes alive. */
  waitUntil?: (promise: Promise<unknown>) => void
}

const flagCache = new Map<string, CacheEntry>()
const inFlight = new Map<string, Promise<FeatureFlagsResult>>()

/**
 * Matches Better Auth's protocol-specific session cookie name so the cache key
 * and forwarded cookie always agree with `apps/auth`.
 */
function getSessionCookieName(): string {
  const authUrl = process.env.NEXT_PUBLIC_AUTH_URL
  if (authUrl) {
    try {
      if (new URL(authUrl).protocol === "https:") {
        return "__Secure-better-auth.session_token"
      }
    } catch {
      // Fall back to the non-secure cookie name if NEXT_PUBLIC_AUTH_URL is malformed.
    }
  }
  return "better-auth.session_token"
}

/**
 * Extracts the Better Auth session cookie using strict first-wins semantics
 * (matching `better-call`'s `parseCookies`). Returning `null` on an empty first
 * match prevents duplicate-cookie shadowing differentials.
 */
function extractSessionCookie(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null
  const targetName = getSessionCookieName()
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=")
    if (idx === -1) continue
    const name = part.slice(0, idx).trim()
    if (name !== targetName) continue
    const value = part.slice(idx + 1).trim()
    return value ? `${name}=${value}` : null
  }
  return null
}

async function getSessionCacheKey(sessionCookie: string | null): Promise<string> {
  if (!sessionCookie) return "anonymous"
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(sessionCookie))
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("")
}

function setCachedFlags(key: string, flags: FeatureFlagMap): void {
  const now = Date.now()
  flagCache.delete(key)

  if (flagCache.size >= CACHE_MAX_ENTRIES) {
    for (const [k, v] of flagCache) {
      if (now >= v.staleUntil) flagCache.delete(k)
    }
    if (flagCache.size >= CACHE_MAX_ENTRIES) {
      const oldestKey = flagCache.keys().next().value
      if (oldestKey !== undefined) flagCache.delete(oldestKey)
    }
  }

  flagCache.set(key, {
    flags,
    freshUntil: now + FRESH_TTL_MS,
    staleUntil: now + STALE_TTL_MS,
  })
}

async function fetchFromAuth(
  cacheKey: string,
  sessionCookie: string | null,
): Promise<FeatureFlagsResult> {
  // Forward only the extracted Better Auth session cookie so the upstream
  // request matches the cache key by construction and never leaks other cookies.
  const forwardHeaders = new Headers(sessionCookie ? { cookie: sessionCookie } : undefined)

  let response: Response
  try {
    response = await sessionFetch(AuthApiRoutes.FLAGS, forwardHeaders, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    })
  } catch (err) {
    unstable_rethrow(err)
    console.error("[fetchFeatureFlags] Failed to reach the auth service", { error: err })
    flagCache.delete(cacheKey)
    return { status: "unavailable" }
  }

  if (!response.ok) {
    console.error("[fetchFeatureFlags] Auth service answered with an error", {
      status: response.status,
    })
    flagCache.delete(cacheKey)
    return { status: "unavailable" }
  }

  let body: unknown
  try {
    body = await response.json()
  } catch (err) {
    console.error("[fetchFeatureFlags] Auth service returned a body that is not JSON", {
      contentType: response.headers.get("content-type"),
      error: err,
    })
    flagCache.delete(cacheKey)
    return { status: "unavailable" }
  }

  const parsed = featureFlagsResponseSchema.safeParse(body)
  if (!parsed.success) {
    console.error("[fetchFeatureFlags] Auth service returned an unexpected payload", {
      issues: parsed.error.issues.map((issue) => issue.path.join(".")),
    })
    flagCache.delete(cacheKey)
    return { status: "unavailable" }
  }

  setCachedFlags(cacheKey, parsed.data.flags)
  return { status: "ok", flags: parsed.data.flags }
}

function getOrStartRefresh(
  cacheKey: string,
  sessionCookie: string | null,
): Promise<FeatureFlagsResult> {
  const existing = inFlight.get(cacheKey)
  if (existing) return existing

  const promise = fetchFromAuth(cacheKey, sessionCookie).finally(() => {
    inFlight.delete(cacheKey)
  })
  inFlight.set(cacheKey, promise)
  return promise
}

/**
 * Fetches evaluated feature flags from the auth service using the caller's
 * Better Auth session cookie, with a bounded stale-while-revalidate in-memory
 * cache (20s fresh, 40s stale-while-revalidate / 60s max age) and in-flight
 * coalescing keyed by the SHA-256 of the forwarded session cookie (or
 * `"anonymous"`). Never caches `{ status: "unavailable" }`, and evicts stale
 * entries if a background refresh fails so callers fail closed.
 */
export async function fetchFeatureFlags(
  requestHeaders: Headers,
  options?: FetchFeatureFlagsOptions,
): Promise<FeatureFlagsResult> {
  const sessionCookie = extractSessionCookie(requestHeaders.get("cookie"))
  const cacheKey = await getSessionCacheKey(sessionCookie)
  const entry = flagCache.get(cacheKey)

  if (entry) {
    const now = Date.now()
    if (now < entry.freshUntil) {
      // Refresh insertion order for true LRU eviction.
      flagCache.delete(cacheKey)
      flagCache.set(cacheKey, entry)
      return { status: "ok", flags: entry.flags }
    }
    if (now < entry.staleUntil) {
      const refresh = getOrStartRefresh(cacheKey, sessionCookie).catch(() => undefined)
      options?.waitUntil?.(refresh)
      return { status: "ok", flags: entry.flags }
    }
    flagCache.delete(cacheKey)
  }

  return getOrStartRefresh(cacheKey, sessionCookie)
}

/**
 * Per-request memoized feature flag lookup for Server Components and Route Handlers.
 */
export const getFeatureFlags = cache(
  async (): Promise<FeatureFlagsResult> => fetchFeatureFlags(await headers()),
)

/**
 * Fail-closed boolean check for a single feature flag.
 */
export async function isFeatureEnabled(
  flag: FeatureFlag,
  result?: FeatureFlagsResult,
): Promise<boolean> {
  const resolved = result ?? (await getFeatureFlags())
  return resolved.status === "ok" && resolved.flags[flag] === true
}
