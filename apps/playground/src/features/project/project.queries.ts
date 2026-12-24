import { cacheLife, cacheTag } from "next/cache"
import { connection } from "next/server"
import type { Where } from "payload"
import { getCurrentMember } from "@/features/member/member.queries"
import type { DiscoverState } from "@/features/project/helpers/discover"
import { getProjectMemberIDs } from "@/features/project/helpers/projectMemberIDs"
import { PROJECT_SORT_OPTIONS, PROJECTS_PER_PAGE } from "@/features/project/project.constants"
import { objectIDSchema } from "@/features/project/schemas/objectID.schema"
import { CacheTags } from "@/lib/cache"
import { Slugs } from "@/lib/payload"
import { getPayloadClient } from "@/lib/payload/getPayloadClient"
import { getRelationID } from "@/lib/payload/getRelationID"
import type { Member, Project } from "@/payload/payload-types"

export interface ProjectsPage {
  projects: Omit<Project, "pageContent">[]
  totalPages: number
}

// Cards skip the page content and only show the author's username
const projectCardQuery = {
  select: { pageContent: false },
  populate: { [Slugs.Collections.MEMBER]: { username: true } },
} as const

/**
 * Published projects matching the search text, with every tag, and in the sort's filter if it has
 * one, e.g. only projects with an award
 */
const findProjects = async ({ q, tags, sort, page }: DiscoverState): Promise<ProjectsPage> => {
  const payload = await getPayloadClient()
  const { payloadSort, where: sortWhere } = PROJECT_SORT_OPTIONS[sort]
  const where: Where[] = [
    { _status: { equals: "published" } },
    ...(q ? [{ or: [{ name: { contains: q } }, { summary: { contains: q } }] }] : []),
    ...(tags.length > 0 ? [{ tags: { all: tags } }] : []),
    ...(sortWhere ? [sortWhere] : []),
  ]

  const { docs, totalPages } = await payload.find({
    collection: Slugs.Collections.PROJECT,
    where: { and: where },
    sort: payloadSort,
    limit: PROJECTS_PER_PAGE,
    page,
    depth: 1,
    ...projectCardQuery,
  })
  return { projects: docs, totalPages }
}

/**
 * A page of the Discover section without search text. Tags and sort have few combinations, so
 * each is cached.
 */
export const getProjectsCached = async (state: Omit<DiscoverState, "q">) => {
  "use cache"
  cacheTag(CacheTags.PROJECTS.ROOT, CacheTags.MEDIA)
  cacheLife("max")

  return findProjects({ ...state, q: "" })
}

/**
 * A page of the Discover section for search text. Not cached: open-ended queries rarely repeat,
 * so caching them would only evict useful entries.
 */
export const searchProjects = async (state: DiscoverState) => {
  // Payload reads the current time in find, so wait for a real request instead of prerendering
  await connection()

  return findProjects(state)
}

export const getProjectByID = async (id: string) => {
  if (!objectIDSchema.safeParse(id).success) return null

  const payload = await getPayloadClient()
  const project = await payload.findByID({
    collection: Slugs.Collections.PROJECT,
    id,
    // 2 so the author's profile picture is populated too
    depth: 2,
    disableErrors: true,
    populate: {
      [Slugs.Collections.MEMBER]: {
        username: true,
        firstName: true,
        lastName: true,
        profilePicture: true,
      },
    },
  })
  if (project?._status !== "published") return null
  return project
}

/**
 * A project with its author and media populated, or `null` when it does not exist
 */
export const getProjectByIDCached = async (id: string) => {
  "use cache"
  cacheTag(CacheTags.PROJECTS.ID(id), CacheTags.MEDIA)
  cacheLife("max")
  const project = await getProjectByID(id)
  if (!project) return null
  // Collaborators show with their names and pictures thus refresh when any of them change
  cacheTag(...getProjectMemberIDs(project).map(CacheTags.MEMBERS.ID))
  return project
}

export const getProjectsByMember = async (memberID: string) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: Slugs.Collections.PROJECT,
    where: {
      and: [
        { _status: { equals: "published" } },
        { or: [{ author: { equals: memberID } }, { collaborators: { contains: memberID } }] },
      ],
    },
    sort: "-createdAt",
    pagination: false,
    // 2 so the author's profile picture is populated too
    depth: 2,
    ...projectCardQuery,
    populate: {
      [Slugs.Collections.MEMBER]: {
        username: true,
        firstName: true,
        lastName: true,
        profilePicture: true,
      },
    },
  })
  return docs
}

/**
 * The member's drafts, latest edit first. Show them only to that member.
 */
export const getDraftsByAuthor = async (memberID: string) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: Slugs.Collections.PROJECT,
    where: { author: { equals: memberID }, _status: { equals: "draft" } },
    // The latest save of each draft, not its first
    draft: true,
    sort: "-updatedAt",
    pagination: false,
    // 2 so the collaborators' profile pictures are populated too
    depth: 2,
    ...projectCardQuery,
    populate: {
      [Slugs.Collections.MEMBER]: {
        username: true,
        firstName: true,
        lastName: true,
        profilePicture: true,
      },
    },
  })
  return docs
}

/**
 * Every published project one member authored or collaborated on, newest first
 */
export const getProjectsByMemberCached = async (memberID: string) => {
  "use cache"
  cacheTag(CacheTags.PROJECTS.MEMBER(memberID), CacheTags.MEDIA)
  cacheLife("max")

  const projects = await getProjectsByMember(memberID)
  // The cards show the author's name and picture, so refresh when any member on them changes.
  // Deduped, as a member can be on several projects and Next keeps only 128 tags per call
  const memberTags = new Set(
    projects.flatMap((project) => getProjectMemberIDs(project).map(CacheTags.MEMBERS.ID)),
  )
  cacheTag(...memberTags)
  return projects
}

/** `not-found` also covers another member's project, so its ID stays hidden. */
export type EditableProjectResult =
  | { status: "found"; project: Project; member: Member }
  | { status: "unauthenticated" | "unavailable" | "not-found" }

/**
 * The project for the editor if the signed-in member is its author
 *
 * Not cached: a stale copy in the editor would overwrite newer content on save.
 */
export const getEditableProject = async (id: string): Promise<EditableProjectResult> => {
  if (!objectIDSchema.safeParse(id).success) return { status: "not-found" }

  const current = await getCurrentMember()
  if (current.status !== "authenticated") return { status: current.status }

  const payload = await getPayloadClient()
  const project = await payload.findByID({
    collection: Slugs.Collections.PROJECT,
    id,
    // 2 so the collaborators' profile pictures are populated too
    depth: 2,
    draft: true,
    disableErrors: true,
    // The editor shows each collaborator's name and picture
    populate: {
      [Slugs.Collections.MEMBER]: {
        username: true,
        firstName: true,
        lastName: true,
        profilePicture: true,
      },
    },
  })
  if (!project || getRelationID(project.author) !== current.member.id) {
    return { status: "not-found" }
  }

  return { status: "found", project, member: current.member }
}
