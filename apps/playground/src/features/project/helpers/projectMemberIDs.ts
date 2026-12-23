import { getRelationID } from "@/lib/payload/getRelationID"
import type { Project } from "@/payload/payload-types"

/**
 * The IDs of a project's author and collaborators, whose profiles all list the project
 */
export const getProjectMemberIDs = ({
  author,
  collaborators,
}: Pick<Project, "author" | "collaborators">): string[] => [
  getRelationID(author),
  ...(collaborators ?? []).map(getRelationID),
]
