import type { CollectionBeforeDeleteHook } from "payload"
import { getRelationID } from "@/lib/payload/getRelationID"
import { Slugs } from "@/lib/payload/slugs"

/**
 * Removes a member from the collaborators of every project before the member is deleted
 *
 * Payload validates every stored collaborator on save, so a deleted one would stop the project
 * from being saved. Runs in the request's transaction, so a failed update stops the delete.
 */
export const removeCollaborator: CollectionBeforeDeleteHook = async ({ id, req }) => {
  const { docs: projects } = await req.payload.find({
    collection: Slugs.Collections.PROJECT,
    where: { collaborators: { contains: id } },
    select: { collaborators: true },
    depth: 0,
    pagination: false,
    req,
  })

  for (const project of projects) {
    await req.payload.update({
      collection: Slugs.Collections.PROJECT,
      id: project.id,
      data: {
        collaborators: (project.collaborators ?? [])
          .map(getRelationID)
          .filter((collaborator) => collaborator !== id),
      },
      depth: 0,
      req,
    })
  }
}
