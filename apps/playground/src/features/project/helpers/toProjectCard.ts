import type { Project as ProjectCardData } from "@/features/project/components/ProjectCard/ProjectCard"
import { UNKNOWN_AUTHOR_NAME } from "@/features/project/project.constants"
import { getRelationID } from "@/lib/payload/getRelationID"
import type { Project } from "@/payload/payload-types"

/**
 * Maps a Payload project to the data a {@link ProjectCard} displays.
 *
 * @param project A project with its author and cover image populated (`depth: 1`).
 * @returns The card data for the project.
 */
export const toProjectCard = (
  project: Pick<Project, "id" | "name" | "author" | "coverImage" | "likeCount"> &
    Partial<Pick<Project, "summary" | "awardType" | "awardEvent" | "anonymous" | "unfinished">>,
): ProjectCardData => {
  const populatedAuthor =
    !project.anonymous && project.author !== null && typeof project.author === "object"
      ? project.author
      : null

  return {
    id: project.id,
    title: project.name,
    imageURL:
      project.coverImage !== null && typeof project.coverImage === "object"
        ? (project.coverImage.url ?? undefined)
        : undefined,
    imageFocalPoint:
      project.coverImage !== null && typeof project.coverImage === "object"
        ? { focalX: project.coverImage.focalX, focalY: project.coverImage.focalY }
        : undefined,
    authorID: !project.anonymous && project.author ? getRelationID(project.author) : undefined,
    // An unpopulated author is just an ID, e.g. when the member has since been deleted
    authorName: project.anonymous
      ? "Anonymous"
      : populatedAuthor
        ? populatedAuthor.username
        : UNKNOWN_AUTHOR_NAME,
    likes: project.likeCount ?? 0,
    anonymous: Boolean(project.anonymous),
    unfinished: Boolean(project.unfinished),
    summary: project.summary,
    awardType: project.awardType ?? undefined,
    awardEvent: project.awardEvent ?? undefined,
  }
}
