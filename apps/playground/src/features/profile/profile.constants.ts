export const PROFILE_TABS = ["Projects", "About", "Drafts"] as const

export type ProfileTab = (typeof PROFILE_TABS)[number]
