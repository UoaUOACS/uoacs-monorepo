import type { Member, Project } from "@/payload/payload-types"

export const Routes = {
  HOME: "/",
  PROFILE: {
    ROOT: "/profile",
    USERNAME: (username: Member["username"]) => `/profile/${username}`,
    DRAFTS: (username: Member["username"]) => `/profile/${username}?tab=drafts`,
    EDIT: (username: Member["username"]) => `/profile/${username}/edit`,
    /** The edit page, opened on the tab with the username and picture */
    SETUP: (username: Member["username"]) => `/profile/${username}/edit?tab=edit-profile`,
  },
  /**
   * The home page's search and project list
   */
  DISCOVER: "/#discover",
  PROJECTS: {
    ID: (id: Project["id"]) => `/projects/${id}`,
    EDIT: (id: Project["id"]) => `/projects/${id}/edit`,
    CREATE: "/projects/create",
  },
} as const

/**
 * Absolute playground URL for a path, for example to use as an auth return URL.
 *
 * @param path The path in the playground, for example `/profile`.
 * @returns The absolute URL.
 */
export function projectsUrl(path: string): string {
  const base = process.env.NEXT_PUBLIC_PROJECTS_URL
  if (!base) throw new Error("Missing required environment variable: NEXT_PUBLIC_PROJECTS_URL")
  return new URL(path, base).toString()
}

export type DeepValues<T> = T extends (...args: never[]) => infer R
  ? R
  : T extends object
    ? { [K in keyof T]: DeepValues<T[K]> }[keyof T]
    : T

export type AppRoute = DeepValues<typeof Routes>
