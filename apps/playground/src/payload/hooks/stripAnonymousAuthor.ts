import type { CollectionAfterReadHook } from "payload"
import { getRelationID } from "@/lib/payload/getRelationID"
import { Slugs } from "@/lib/payload/slugs"
import type { Project } from "../payload-types"

export const stripAnonymousAuthor: CollectionAfterReadHook<Project> = ({ doc, req, context }) => {
  if (context.preserveAuthor) return doc
  if (!doc.anonymous) return doc

  const user = req.user
  const isOwner = Boolean(user?.id) && Boolean(doc.author) && getRelationID(doc.author) === user?.id
  const isAdmin = user?.collection === Slugs.Collections.ADMIN

  if (isOwner || isAdmin) {
    return doc
  }

  return {
    ...doc,
    author: null as unknown as Project["author"],
    collaborators: [],
  }
}
