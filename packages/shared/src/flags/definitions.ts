import { z } from "zod"

export const FeatureFlags = {
  PROJECT_PLAYGROUND: "project-playground",
} as const

export type FeatureFlag = (typeof FeatureFlags)[keyof typeof FeatureFlags]

export const featureFlagModeSchema = z.enum(["off", "allowlist", "public"])

export type FeatureFlagMode = z.infer<typeof featureFlagModeSchema>

export type FeatureFlagMap = Record<FeatureFlag, boolean>

export const DEFAULT_FEATURE_FLAGS: FeatureFlagMap = {
  [FeatureFlags.PROJECT_PLAYGROUND]: false,
}

export type FeatureFlagsResult = { status: "ok"; flags: FeatureFlagMap } | { status: "unavailable" }

// Each flag defaults to `false` so adding a new flag and deploying a consumer
// ahead of `apps/auth` fails closed only on the missing flag rather than
// rejecting the entire response.
export const featureFlagsResponseSchema = z.object({
  flags: z.object({
    [FeatureFlags.PROJECT_PLAYGROUND]: z.boolean().default(false),
  }),
})
