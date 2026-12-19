import { getCurrentMember } from "@/features/member/member.queries"
import { isCurrentUserProjectAuthor } from "@/features/project/actions/checkProjectAuthor"
import { getRelationID } from "@/lib/payload/getRelationID"
import { BaseProjectCard } from "./BaseProjectCard"
import { ProfileProjectCard } from "./ProfileProjectCard"
import type { ProjectCardVariantProps } from "./ProjectCard.types"
import type { ProjectCardVariants } from "./ProjectCard.variants"

type ProjectCardProps = ProjectCardVariants & Omit<ProjectCardVariantProps, "isOwner">

// The session only decides the owner's menu, so hide it on failure
const isCurrentMemberAuthor = (
  project: Pick<ProjectCardVariantProps["project"], "id" | "author" | "anonymous">,
) => {
  if (!project.author && project.anonymous) {
    return isCurrentUserProjectAuthor(project.id).catch((error) => {
      console.error("[ProjectCard] Failed to verify anonymous project author", { error })
      return false
    })
  }

  return getCurrentMember()
    .then((current) =>
      current.status === "authenticated" && project.author
        ? current.member.id === getRelationID(project.author)
        : false,
    )
    .catch((error) => {
      console.error("[ProjectCard] Failed to load the session's member", { error })
      return false
    })
}

export const ProjectCard = ({ variant, ...props }: ProjectCardProps) => {
  // Not awaited, so the card renders under cached fetches and the menu streams in.
  const isOwner = isCurrentMemberAuthor(props.project)

  return variant === "profile" ? (
    <ProfileProjectCard {...props} isOwner={isOwner} />
  ) : (
    <BaseProjectCard {...props} isOwner={isOwner} />
  )
}
