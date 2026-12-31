import type { Project } from "@/payload/payload-types"

export interface ProjectCardVariantProps {
  /**
   * A project without its page content. Fetch it at `depth: 2` so the author, their picture and
   * the cover image show; an unpopulated author or cover image falls back to the unknown author and
   * no image.
   */
  project: Omit<Project, "pageContent">
  /** Whether the signed-in member has liked the project */
  liked?: boolean | Promise<boolean>
  className?: string
  /**
   * The member whose profile lists the card, which tags it when they collaborated rather than
   * authored. Only the profile variant uses it.
   */
  profileMemberID?: string
  /**
   * Whether the signed-in member owns the project, which shows the actions menu on hover.
   * Ownership is still checked by the server actions.
   */
  isOwner?: Promise<boolean>
}
