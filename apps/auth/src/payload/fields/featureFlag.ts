import {
  AuthCollectionSlugs,
  type FeatureFlag,
  type FeatureFlagMode,
  FeatureFlags,
} from "@uoacs/shared"
import type { GroupField } from "payload"

export interface FeatureFlagFieldOptions {
  name: string
  label?: string
  description?: string
  defaultMode?: FeatureFlagMode
}

/**
 * Single source of truth for feature flag Payload fields and default rollout modes.
 * Kept free of DB/auth imports so `payload generate:types` can load it cleanly.
 */
export const FEATURE_FLAG_CONFIG = {
  [FeatureFlags.PROJECT_PLAYGROUND]: {
    name: "projectPlayground",
    label: "Project Playground",
    defaultMode: "allowlist",
  },
} as const satisfies Record<FeatureFlag, FeatureFlagFieldOptions & { defaultMode: FeatureFlagMode }>

/**
 * Reusable Payload group field for a feature flag with `off`, `allowlist`, and
 * `public` rollout modes plus a member allowlist.
 */
export function featureFlagField({
  name,
  label,
  description,
  defaultMode = "off",
}: FeatureFlagFieldOptions): GroupField {
  return {
    name,
    label,
    type: "group",
    admin: description ? { description } : undefined,
    fields: [
      {
        name: "mode",
        type: "select",
        required: true,
        defaultValue: defaultMode,
        options: [
          { label: "Off (disabled for everyone)", value: "off" },
          { label: "Allowlist (selected members only)", value: "allowlist" },
          { label: "Public (everyone)", value: "public" },
        ],
      },
      {
        name: "allowedMembers",
        type: "relationship",
        relationTo: AuthCollectionSlugs.MEMBER,
        hasMany: true,
        admin: {
          condition: (_, siblingData) => siblingData?.mode === "allowlist",
          description: "Members allowed access while in allowlist mode.",
        },
      },
    ],
  }
}
