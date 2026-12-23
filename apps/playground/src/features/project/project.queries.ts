import { cacheLife, cacheTag } from "next/cache"
import { connection } from "next/server"
import type { Where } from "payload"
import { getCurrentMember } from "@/features/member/member.queries"
import type { DiscoverState } from "@/features/project/helpers/discover"
import { PROJECT_SORT_OPTIONS, PROJECTS_PER_PAGE } from "@/features/project/project.constants"
import { objectIDSchema } from "@/features/project/schemas/objectID.schema"
import type { ProjectSort } from "@/features/project/types/enums"
import { CacheTags } from "@/lib/cache"
import { Slugs } from "@/lib/payload"
import { getPayloadClient } from "@/lib/payload/getPayloadClient"
import { getRelationID } from "@/lib/payload/getRelationID"
import type { Member, Project } from "@/payload/payload-types"
import type { CurrentMemberResult } from "../member/member.types"
import type { SearchState } from "../search/helpers/search"

export interface ProjectsPage {
  projects: Omit<Project, "pageContent">[]
  totalPages: number
}

// Cards skip the page content and only show the author's username
const projectCardQuery = {
  select: { pageContent: false },
  populate: { [Slugs.Collections.MEMBER]: { username: true } },
} as const

interface FindProjectsArgs {
  where?: Where
  sort: ProjectSort
  page: number
}

const findProjects = async ({ where, sort, page }: FindProjectsArgs): Promise<ProjectsPage> => {
  const payload = await getPayloadClient()

  const { docs, totalPages } = await payload.find({
    collection: Slugs.Collections.PROJECT,
    where: { and: [{ _status: { equals: "published" } }, ...(where ? [where] : [])] },
    sort: PROJECT_SORT_OPTIONS[sort].payloadSort,
    limit: PROJECTS_PER_PAGE,
    page,
    depth: 1,
    ...projectCardQuery,
  })
  return { projects: docs, totalPages }
}

export const getProjectsCached = async (state: DiscoverState) => {
  "use cache"
  cacheTag(CacheTags.PROJECTS.ROOT, CacheTags.MEDIA)
  cacheLife("max")

  return getProjects(state)
}

export const getProjects = ({ sort, page }: DiscoverState) =>
  findProjects({
    sort,
    page,
  })

/**
 * Not cached: open-ended queries rarely repeat, so caching them would only evict useful entries.
 */
export const searchProjects = async ({ q, sort, page }: SearchState) => {
  // Payload reads the current time in find, so wait for a real request instead of prerendering
  await connection()

  return findProjects({
    where: q ? { name: { contains: q } } : undefined,
    sort,
    page,
  })
}

export const getProjectByID = async (id: string, options?: { preserveAuthor?: boolean }) => {
  if (!objectIDSchema.safeParse(id).success) return null

  const payload = await getPayloadClient()
  const project = await payload.findByID({
    collection: Slugs.Collections.PROJECT,
    id,
    depth: 2,
    disableErrors: true,
    context: options?.preserveAuthor ? { preserveAuthor: true } : undefined,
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
  return project ?? null
}
const getRawProjectByIDCached = async (id: string) => {
  "use cache"
  cacheTag(CacheTags.PROJECTS.ID(id), CacheTags.MEDIA)
  cacheLife("max")

  const project = await getProjectByID(id, { preserveAuthor: true })
  if (!project) return null

  const memberTags = [
    ...new Set(
      [project.author, ...(project.collaborators ?? [])]
        .filter((member): member is NonNullable<typeof member> => Boolean(member))
        .map((member) => CacheTags.MEMBERS.ID(getRelationID(member))),
    ),
  ]
  if (memberTags.length > 0) cacheTag(...memberTags)

  return project
}

const getCurrentMemberSafe = async (): Promise<CurrentMemberResult> => {
  try {
    return await getCurrentMember()
  } catch {
    return { status: "unavailable" }
  }
}

export const getProjectByIDForViewer = async (id: string) => {
  const [project, current] = await Promise.all([
    getRawProjectByIDCached(id),
    getCurrentMemberSafe(),
  ])
  if (!project) return null

  const isOwner =
    current.status === "authenticated" &&
    project.author != null &&
    String(current.member.id) === String(getRelationID(project.author))

  if (project.anonymous && !isOwner) {
    const { author: _author, ...rest } = project
    return {
      ...rest,
      collaborators: [],
    }
  }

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
  const memberTags = [project.author, ...(project.collaborators ?? [])]
    .filter((member): member is NonNullable<typeof member> => Boolean(member))
    .map((member) => CacheTags.MEMBERS.ID(getRelationID(member)))

  if (memberTags.length > 0) {
    cacheTag(...memberTags)
  }
  return project
}

export const getProjectsByAuthor = async (
  memberID: string,
  { includeAnonymous = false }: { includeAnonymous?: boolean } = {},
) => {
  const payload = await getPayloadClient()
  const currentMemberResult = includeAnonymous ? await getCurrentMember() : null
  const currentMember =
    currentMemberResult?.status === "authenticated" ? currentMemberResult.member : null
  const isOwner = Boolean(
    includeAnonymous && currentMember && String(currentMember.id) === String(memberID),
  )

  const { docs } = await payload.find({
    collection: Slugs.Collections.PROJECT,
    where: isOwner
      ? { author: { equals: memberID }, _status: { equals: "published" } }
      : {
          author: { equals: memberID },
          _status: { equals: "published" },
          anonymous: { not_equals: true },
        },
    sort: "-createdAt",
    pagination: false,
    // 2 so the collaborators' profile pictures are populated too
    depth: 2,
    ...(isOwner && currentMember
      ? {
          user: {
            ...currentMember,
            collection: Slugs.Collections.MEMBER,
          },
          overrideAccess: true,
          context: { preserveAuthor: true },
        }
      : {}),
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
  const currentMember = await getCurrentMember()
  if (
    currentMember.status !== "authenticated" ||
    String(currentMember.member.id) !== String(memberID)
  ) {
    return []
  }

  const { member } = currentMember
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: Slugs.Collections.PROJECT,
    where: { author: { equals: member.id }, _status: { equals: "draft" } },
    user: { ...member, collection: Slugs.Collections.MEMBER },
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
    context: {
      preserveAuthor: true,
    },
  })
  return docs
}

/**
 * Every project by one member, newest first
 */
export const getProjectsByAuthorCached = async (memberID: string) => {
  "use cache"
  cacheTag(CacheTags.PROJECTS.AUTHOR(memberID), CacheTags.MEDIA)
  cacheLife("max")

  const projects = await getProjectsByAuthor(memberID)
  // The cards show collaborators' names and pictures, so refresh when any of them change.
  // Deduped, as a member can collaborate on several projects and Next keeps only 128 tags per call
  const collaboratorTags = new Set(
    projects.flatMap((project) =>
      (project.collaborators ?? []).map((member) => CacheTags.MEMBERS.ID(getRelationID(member))),
    ),
  )
  if (collaboratorTags.size > 0) {
    cacheTag(...collaboratorTags)
  }
  return projects
}

export const isProjectAuthor = async (projectID: string, memberID: string): Promise<boolean> => {
  const payload = await getPayloadClient()
  const { totalDocs } = await payload.count({
    collection: Slugs.Collections.PROJECT,
    where: {
      and: [{ id: { equals: projectID } }, { author: { equals: memberID } }],
    },
  })
  return totalDocs > 0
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
    context: { preserveAuthor: true },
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
  if (!project?.author || getRelationID(project.author) !== current.member.id) {
    return { status: "not-found" }
  }

  return { status: "found", project, member: current.member }
}
