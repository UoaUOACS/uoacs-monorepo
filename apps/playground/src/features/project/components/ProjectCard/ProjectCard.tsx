import { getCurrentMember } from "@/features/member/member.queries"
import { isProjectAuthor } from "../../project.queries"
import { BaseProjectCard } from "./BaseProjectCard"
import { ProfileProjectCard } from "./ProfileProjectCard"
import type { Project } from "./ProjectCard.types"
import type { ProjectCardVariants } from "./ProjectCard.variants"

export type { Project } from "./ProjectCard.types"

interface ProjectCardProps extends ProjectCardVariants {
  project: Project
  className?: string
}

// The session only decides the owner's menu, so hide it on failure
const isCurrentMemberAuthor = (project: Pick<Project, "id" | "authorID" | "anonymous">) =>
  getCurrentMember()
    .then(async (current) => {
      if (current.status !== "authenticated") return false
      if (project.authorID) return current.member.id === project.authorID
      return project.anonymous ? isProjectAuthor(project.id, current.member.id) : false
    })
    .catch((error) => {
      console.error("[ProjectCard] Failed to load the session's member", { error })
      return false
    })

export const ProjectCard = ({ variant, ...props }: ProjectCardProps) => {
  // Not awaited, so the card renders under cached fetches and the menu streams in.
  const isOwner = isCurrentMemberAuthor(props.project)

  return variant === "profile" ? (
    <ProfileProjectCard {...props} isOwner={isOwner} />
  ) : (
    <BaseProjectCard {...props} isOwner={isOwner} />
  )
}
