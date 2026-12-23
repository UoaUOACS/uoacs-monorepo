import type { DeepValues } from "./routes"

export const CacheTags = {
  SPONSORS: "sponsors",
  MEDIA: "media",
  PROJECTS: {
    ROOT: "projects",
    ID: (id: string) => `project:${id}` as const,
    /** Projects a member authored or collaborated on, as listed on their profile */
    MEMBER: (memberID: string) => `project-member:${memberID}` as const,
  },
  MEMBERS: {
    ID: (id: string) => `member:${id}` as const,
    USERNAME: (username: string) => `member-username:${username}` as const,
    LIKES: (id: string) => `member-likes:${id}` as const,
  },
} as const

export type CacheTag = DeepValues<typeof CacheTags>
