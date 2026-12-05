import type { FocalPoint } from "@uoacs/ui/utils"
import type { MemberSummary } from "@/features/member/member.types"

export interface Project {
  id: string
  title: string
  imageURL?: string
  imageFocalPoint?: FocalPoint
  authorID?: string
  authorName: string
  likes: number
  liked?: boolean | Promise<boolean>
  awardType?: string
  summary?: string
  awardEvent?: string
  /**
   * Shown on the profile card only
   */
  collaborators?: MemberSummary[]
}

export interface ProjectCardVariantProps {
  project: Project
  className?: string
  /**
   * Whether the signed-in member owns the project, which shows the actions menu on hover.
   * Ownership is still checked by the server actions.
   */
  isOwner?: Promise<boolean>
}
