import type { MongooseAdapter } from "@payloadcms/db-mongodb"
import type { PayloadRequest } from "payload"
import { Slugs } from "@/lib/payload/slugs"

/**
 * Changes a project's like count with an atomic `$inc`, so concurrent likes cannot overwrite each
 * other. The latest version changes too, as Payload's next update starts from it.
 *
 * Returns the author's and collaborators' IDs, or `null` when the count did not change.
 */
export const adjustLikeCount = async (
  req: PayloadRequest,
  projectID: string,
  delta: 1 | -1,
): Promise<string[] | null> => {
  const db = req.payload.db as MongooseAdapter
  const transactionID = await req.transactionID
  const session = transactionID ? db.sessions[transactionID] : undefined

  const project = await db.collections[Slugs.Collections.PROJECT]
    .findOneAndUpdate(
      delta === -1 ? { _id: projectID, likeCount: { $gt: 0 } } : { _id: projectID },
      { $inc: { likeCount: delta } },
      { session, projection: { author: 1, collaborators: 1 }, timestamps: false },
    )
    .lean<{ author?: unknown; collaborators?: unknown[] }>()
  if (!project) return null

  await db.versions[Slugs.Collections.PROJECT].updateOne(
    delta === -1
      ? { parent: projectID, latest: true, "version.likeCount": { $gt: 0 } }
      : { parent: projectID, latest: true },
    { $inc: { "version.likeCount": delta } },
    { session },
  )
  // A draft may have no author
  return [project.author, ...(project.collaborators ?? [])].filter(Boolean).map(String)
}
