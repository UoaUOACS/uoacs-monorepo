import { cacheLife, cacheTag } from "next/cache"
import { connection } from "next/server"
import type { Where } from "payload"
import { getCurrentMember } from "@/features/member/member.queries"
import type { FeaturedProject } from "@/features/project/components/FeaturedProjects/FeaturedProjects.types"
import type { DiscoverState } from "@/features/project/helpers/discover"
import { getProjectMemberIDs } from "@/features/project/helpers/projectMemberIDs"
import {
  FEATURED_PROJECTS_COUNT,
  PROJECT_SORT_OPTIONS,
  PROJECTS_PER_PAGE,
} from "@/features/project/project.constants"
import { objectIDSchema } from "@/features/project/schemas/objectID.schema"
import { ProjectSort } from "@/features/project/types/enums"
import { CacheTags } from "@/lib/cache"
import { Slugs } from "@/lib/payload"
import { getPayloadClient } from "@/lib/payload/getPayloadClient"
import { getRelationID } from "@/lib/payload/getRelationID"
import type { Member, Project } from "@/payload/payload-types"
import type { CurrentMemberResult } from "../member/member.types"

export interface ProjectsPage {
  projects: Omit<Project, "pageContent">[]
  totalPages: number
}

// `uploadedBy` is the project's author, so populating it would reveal who made an anonymous project
const hideMediaUploader = { [Slugs.Collections.PROJECT_MEDIA]: { uploadedBy: false } } as const

// Cards skip the page content. Profile cards also show the full name, so they override `populate`
const projectCardQuery = {
  select: { pageContent: false },
  populate: {
    ...hideMediaUploader,
    [Slugs.Collections.MEMBER]: { username: true, profilePicture: true },
  },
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
    depth: 2,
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

  const result = await findProjects({ ...state, q: "" })
  // The cards show each author's username and picture, so refresh when an author changes them.
  // Anonymous projects have no author here.
  const authorTags = new Set(
    result.projects.flatMap(({ author }) =>
      author ? [CacheTags.MEMBERS.ID(getRelationID(author))] : [],
    ),
  )
  if (authorTags.size > 0) {
    cacheTag(...authorTags)
  }
  return result
}

export const getFeaturedProjects = async (): Promise<FeaturedProject[]> => {
  const payload = await getPayloadClient()

  const { docs } = await payload.find({
    collection: Slugs.Collections.PROJECT,
    // Drafts publish through the profile's drafts tab, and the Local API skips the
    // collection's read-access filter, so published-only must be asked for here
    where: { _status: { equals: "published" } },
    sort: PROJECT_SORT_OPTIONS[ProjectSort.RECENT].payloadSort,
    limit: FEATURED_PROJECTS_COUNT,
    depth: 1,
    ...projectCardQuery,
  })

  return docs.map((project) => ({
    id: project.id,
    name: project.name,
    coverImage:
      typeof project.coverImage === "object" && project.coverImage?.url
        ? {
            url: project.coverImage.url,
            focalPoint: {
              focalX: project.coverImage.focalX,
              focalY: project.coverImage.focalY,
            },
          }
        : undefined,
  }))
}

/**
 * The home page's featured projects: the newest ones, one card query each
 */
export const getFeaturedProjectsCached = async () => {
  "use cache"
  cacheTag(CacheTags.PROJECTS.ROOT, CacheTags.MEDIA)
  cacheLife("max")

  return getFeaturedProjects()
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

/**
 * Every published project's ID and when it last changed, for the sitemap
 */
export const getProjectSitemapEntriesCached = async () => {
  "use cache"
  cacheTag(CacheTags.PROJECTS.ROOT)
  cacheLife("max")

  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: Slugs.Collections.PROJECT,
    where: { _status: { equals: "published" } },
    sort: "-updatedAt",
    pagination: false,
    depth: 0,
    select: { updatedAt: true },
  })
  return docs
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
      ...hideMediaUploader,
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
  const project = await getRawProjectByIDCached(id)
  if (!project) return null
  if (!project.anonymous) return project

  const current = await getCurrentMemberSafe()
  const isOwner =
    current.status === "authenticated" &&
    project.author != null &&
    String(current.member.id) === String(getRelationID(project.author))

  if (!isOwner) {
    return {
      ...project,
      author: "",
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
  cacheTag(...getProjectMemberIDs(project).map(CacheTags.MEMBERS.ID))
  return project
}

export const getProjectsByMember = async (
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

  const memberFilter: Where = {
    or: [{ author: { equals: memberID } }, { collaborators: { contains: memberID } }],
  }

  const { docs } = await payload.find({
    collection: Slugs.Collections.PROJECT,
    where: isOwner
      ? {
          and: [{ _status: { equals: "published" } }, memberFilter],
        }
      : {
          and: [
            { _status: { equals: "published" } },
            { anonymous: { not_equals: true } },
            memberFilter,
          ],
        },
    sort: "-createdAt",
    pagination: false,
    // 2 so the author's profile picture is populated too
    depth: 2,
    ...(isOwner && currentMember
      ? {
          user: {
            ...currentMember,
            collection: Slugs.Collections.MEMBER,
          },
          // No `preserveAuthor`: a collaborator must not see who made an anonymous project
          overrideAccess: true,
        }
      : {}),
    ...projectCardQuery,
    populate: {
      ...hideMediaUploader,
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
      ...hideMediaUploader,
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
