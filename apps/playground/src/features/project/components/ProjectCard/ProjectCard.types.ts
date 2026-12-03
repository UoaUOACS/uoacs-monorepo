import type { Project } from "@/payload/payload-types"

export interface ProjectCardVariantProps {
  /**
   * A project without its page content. Fetch it at `depth: 1` so the author and cover image show;
   * an unpopulated author or cover image falls back to the unknown author and no image.
   */
  project: Omit<Project, "pageContent">
  /** Whether the signed-in member has liked the project */
  liked?: boolean | Promise<boolean>
  className?: string
  /**
   * Whether the signed-in member owns the project, which shows the actions menu on hover.
   * Ownership is still checked by the server actions.
   */
  isOwner?: Promise<boolean>
}
