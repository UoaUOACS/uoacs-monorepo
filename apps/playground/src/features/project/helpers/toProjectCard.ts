import { toMemberSummaries } from "@/features/member/helpers/toMemberSummaries"
import type { Project as ProjectCardData } from "@/features/project/components/ProjectCard/ProjectCard"
import { UNKNOWN_AUTHOR_NAME } from "@/features/project/project.constants"
import type { Project } from "@/payload/payload-types"

/**
 * Maps a Payload project to the data a {@link ProjectCard} displays.
 *
 * @param project A project with its author and cover image populated (`depth: 1`), and its
 * collaborators' names and pictures if it has them (`depth: 2`).
 * @returns The card data for the project.
 */
export const toProjectCard = (
  project: Pick<Project, "id" | "name" | "author" | "coverImage" | "likeCount"> &
    Partial<Pick<Project, "summary" | "collaborators" | "awardType" | "awardEvent">>,
): ProjectCardData => ({
  id: project.id,
  title: project.name,
  imageURL:
    typeof project.coverImage === "object" ? (project.coverImage.url ?? undefined) : undefined,
  imageFocalPoint:
    typeof project.coverImage === "object"
      ? { focalX: project.coverImage.focalX, focalY: project.coverImage.focalY }
      : undefined,
  authorID: typeof project.author === "object" ? project.author.id : project.author,
  // An unpopulated author is just an ID, e.g. when the member has since been deleted
  authorName: typeof project.author === "object" ? project.author.username : UNKNOWN_AUTHOR_NAME,
  likes: project.likeCount ?? 0,
  summary: project.summary,
  collaborators: toMemberSummaries(project.collaborators),
  awardType: project.awardType ?? undefined,
  awardEvent: project.awardEvent ?? undefined,
})
