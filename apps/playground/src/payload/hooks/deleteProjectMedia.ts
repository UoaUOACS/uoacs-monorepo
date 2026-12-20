import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionBeforeDeleteHook,
  PayloadRequest,
} from "payload"
import { getRelationID } from "@/lib/payload/getRelationID"
import { Slugs } from "@/lib/payload/slugs"
import type { Project } from "../payload-types"

const getMediaIDs = (project: Pick<Project, "coverImage" | "pageContent">): string[] => [
  // A draft may have no cover yet
  ...(project.coverImage ? [getRelationID(project.coverImage)] : []),
  ...(project.pageContent ?? []).flatMap((block) =>
    block.blockType === Slugs.Blocks.IMAGE_GRID ? block.images.map(getRelationID) : [],
  ),
]

/**
 * Deletes the given images, except any that a project still uses, and any that the project's
 * author did not upload. Payload skips its checks for drafts, so a draft could hold another
 * member's image.
 *
 * Runs in the request's transaction, so an image that cannot be deleted stops the write.
 */
const deleteUnusedMedia = async (
  ids: string[],
  req: PayloadRequest,
  project: Pick<Project, "id" | "author">,
): Promise<void> => {
  if (ids.length === 0) return

  const { docs: others } = await req.payload.find({
    collection: Slugs.Collections.PROJECT,
    where: { or: [{ coverImage: { in: ids } }, { "pageContent.images": { in: ids } }] },
    select: { coverImage: true, pageContent: true },
    // Each project's latest save, as a draft save leaves its main record as first saved
    draft: true,
    depth: 0,
    pagination: false,
    req,
  })
  const stillUsed = new Set(others.flatMap(getMediaIDs))
  const unused = ids.filter((id) => !stillUsed.has(id))
  if (unused.length === 0) return

  const { errors } = await req.payload.delete({
    collection: Slugs.Collections.PROJECT_MEDIA,
    where: { id: { in: unused }, uploadedBy: { equals: getRelationID(project.author) } },
    depth: 0,
    req,
  })

  if (errors.length > 0) {
    throw new Error(`Failed to delete ${errors.length} image(s) of project ${project.id}`)
  }
}

// Where `collectProjectMedia` leaves a project's images for `deleteProjectMedia`
const mediaContextKey = (projectID: string) => `projectMedia:${projectID}`

/**
 * Notes the images of a project's latest save before it is deleted. Payload deletes a project's
 * saves before `afterDelete`, which only gets the main record: for a draft, its first save.
 */
export const collectProjectMedia: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const latest = await req.payload.findByID({
    collection: Slugs.Collections.PROJECT,
    id,
    draft: true,
    select: { coverImage: true, pageContent: true },
    depth: 0,
    disableErrors: true,
    req,
  })
  if (latest) req.context[mediaContextKey(String(id))] = getMediaIDs(latest)
}

/**
 * Deletes a deleted project's images, except any that another project still uses
 */
export const deleteProjectMedia: CollectionAfterDeleteHook<Project> = async ({ doc, req }) => {
  const latest = (req.context[mediaContextKey(doc.id)] as string[] | undefined) ?? []
  await deleteUnusedMedia([...new Set([...getMediaIDs(doc), ...latest])], req, doc)
}

/**
 * Deletes images that an update removed from a project, except any that a project still uses
 */
export const deleteRemovedProjectMedia: CollectionAfterChangeHook<Project> = async ({
  doc,
  operation,
  previousDoc,
  req,
}) => {
  if (operation !== "update") return

  const kept = new Set(getMediaIDs(doc))
  const removed = new Set(getMediaIDs(previousDoc).filter((id) => !kept.has(id)))
  await deleteUnusedMedia([...removed], req, doc)
}
