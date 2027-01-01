import { AuthCollectionSlugs, AuthGlobalSlugs } from "@uoacs/shared"
import type { GlobalConfig } from "payload"
import { FEATURE_FLAG_CONFIG, featureFlagField } from "../fields/featureFlag"

export const FeatureFlags: GlobalConfig = {
  slug: AuthGlobalSlugs.FEATURE_FLAGS,
  typescript: {
    interface: "FeatureFlagsGlobal",
  },
  access: {
    read: ({ req }) => req.user?.collection === AuthCollectionSlugs.ADMIN,
    update: ({ req }) => req.user?.collection === AuthCollectionSlugs.ADMIN,
  },
  hooks: {
    afterChange: [
      async () => {
        // Lazy import to avoid circular dependency:
        // payload.config -> FeatureFlags -> flag.service -> lib/payload -> @payload-config.
        const { invalidateFlagCache } = await import("@/services/flag.service")
        invalidateFlagCache()
      },
    ],
  },
  fields: Object.values(FEATURE_FLAG_CONFIG).map(featureFlagField),
}
