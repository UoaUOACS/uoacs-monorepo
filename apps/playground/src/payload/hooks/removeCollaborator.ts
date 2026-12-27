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
  const query = {
    collection: Slugs.Collections.PROJECT,
    where: { collaborators: { contains: id } },
    select: { collaborators: true, _status: true },
    depth: 0,
    pagination: false,
    req,
  } as const
  // A draft's later saves are kept apart from its main record, so search each project's latest save
  const { docs: latest } = await req.payload.find({ ...query, draft: true })
  const projects = new Map(latest.map((project) => [project.id, project]))
  // Projects from before drafts have no saved versions, so add published main records too. A
  // draft's main record is its first save, which may list collaborators it no longer has.
  const { docs: records } = await req.payload.find(query)
  for (const project of records) {
    if (project._status !== "draft" && !projects.has(project.id)) projects.set(project.id, project)
  }

  for (const project of projects.values()) {
    await req.payload.update({
      collection: Slugs.Collections.PROJECT,
      id: project.id,
      data: {
        collaborators: (project.collaborators ?? [])
          .map(getRelationID)
          .filter((collaborator) => collaborator !== id),
      },
      // Saved as a draft, so Payload skips the checks that an unfinished draft would fail
      draft: project._status === "draft",
      depth: 0,
      req,
    })
  }
}
