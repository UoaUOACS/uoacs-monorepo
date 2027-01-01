import {
  AuthGlobalSlugs,
  type FeatureFlag,
  type FeatureFlagMap,
  type FeatureFlagMode,
  FeatureFlags,
} from "@uoacs/shared"
import type { FeatureFlagsGlobal, Member } from "@uoacs/shared/payload"
import { getPayloadClient } from "@/lib/payload"
import { FEATURE_FLAG_CONFIG } from "@/payload/fields/featureFlag"

type FlagConfigEntry = (typeof FEATURE_FLAG_CONFIG)[FeatureFlag]

interface RawFlagGroup {
  mode?: FeatureFlagMode
  allowedMembers?: (string | Member)[] | null
}

interface ResolvedFlagConfig {
  mode: FeatureFlagMode
  allowedUserIds: Set<string>
}

const FLAG_ENTRIES = Object.entries(FEATURE_FLAG_CONFIG) as [FeatureFlag, FlagConfigEntry][]
const VALID_FLAG_KEYS = new Set<string>(Object.values(FeatureFlags))

const TTL_MS = 30_000

let cacheVersion = 0
let cached: { configs: Record<FeatureFlag, ResolvedFlagConfig>; expiresAt: number } | null = null
let inFlightLoad: Promise<Record<FeatureFlag, ResolvedFlagConfig>> | null = null

export function invalidateFlagCache(): void {
  cacheVersion += 1
  cached = null
  inFlightLoad = null
}

function parseOverrides(raw: string | undefined): Map<FeatureFlag, boolean> {
  const overrides = new Map<FeatureFlag, boolean>()
  if (!raw) return overrides

  for (const entry of raw.split(",")) {
    const trimmed = entry.trim()
    if (!trimmed) continue

    const eq = trimmed.indexOf("=")
    if (eq === -1) {
      console.warn("[FlagService] Ignoring malformed FEATURE_FLAGS_OVERRIDE entry", { entry })
      continue
    }

    const key = trimmed.slice(0, eq).trim()
    const value = trimmed
      .slice(eq + 1)
      .trim()
      .toLowerCase()

    if (!VALID_FLAG_KEYS.has(key)) {
      console.warn("[FlagService] Ignoring unknown flag in FEATURE_FLAGS_OVERRIDE", { key })
      continue
    }

    if (value === "true") overrides.set(key as FeatureFlag, true)
    else if (value === "false") overrides.set(key as FeatureFlag, false)
    else {
      console.warn("[FlagService] Ignoring non-boolean value in FEATURE_FLAGS_OVERRIDE", {
        key,
        value,
      })
    }
  }
  return overrides
}

function resolveFlagGroup(
  group: RawFlagGroup | undefined,
  defaultMode: FeatureFlagMode,
): ResolvedFlagConfig {
  const mode: FeatureFlagMode = group?.mode ?? defaultMode
  const allowedUserIds = new Set<string>()
  for (const member of group?.allowedMembers ?? []) {
    if (typeof member === "object" && member !== null && member.betterAuthUserId) {
      allowedUserIds.add(member.betterAuthUserId)
    }
  }
  return { mode, allowedUserIds }
}

async function fetchFlagConfigs(version: number): Promise<Record<FeatureFlag, ResolvedFlagConfig>> {
  const payload = await getPayloadClient()
  const doc: FeatureFlagsGlobal = await payload.findGlobal({
    slug: AuthGlobalSlugs.FEATURE_FLAGS,
    depth: 1,
    overrideAccess: true,
  })

  const configs = {} as Record<FeatureFlag, ResolvedFlagConfig>
  for (const [flag, { name, defaultMode }] of FLAG_ENTRIES) {
    configs[flag] = resolveFlagGroup(doc[name], defaultMode)
  }

  // Only populate cache if no invalidation occurred while the query was in flight.
  if (version === cacheVersion) {
    cached = { configs, expiresAt: Date.now() + TTL_MS }
  }
  return configs
}

function loadFlagConfigs(): Promise<Record<FeatureFlag, ResolvedFlagConfig>> {
  if (cached && cached.expiresAt > Date.now()) {
    return Promise.resolve(cached.configs)
  }
  if (inFlightLoad) {
    return inFlightLoad
  }

  const version = cacheVersion
  const promise = fetchFlagConfigs(version).finally(() => {
    if (inFlightLoad === promise) {
      inFlightLoad = null
    }
  })
  inFlightLoad = promise
  return promise
}

function evaluateMode(config: ResolvedFlagConfig, userId: string | null): boolean {
  switch (config.mode) {
    case "public":
      return true
    case "off":
      return false
    case "allowlist":
      return userId !== null && config.allowedUserIds.has(userId)
    default:
      return false
  }
}

export class FlagService {
  public async getFlagsForUser(userId: string | null): Promise<FeatureFlagMap> {
    const overrides = parseOverrides(process.env.FEATURE_FLAGS_OVERRIDE)
    const needsDb = FLAG_ENTRIES.some(([flag]) => !overrides.has(flag))
    const configs = needsDb ? await loadFlagConfigs() : null

    const result = {} as FeatureFlagMap
    for (const [flag] of FLAG_ENTRIES) {
      const override = overrides.get(flag)
      if (override !== undefined) {
        result[flag] = override
      } else if (configs) {
        result[flag] = evaluateMode(configs[flag], userId)
      }
    }
    return result
  }
}

export const flagService = new FlagService()
