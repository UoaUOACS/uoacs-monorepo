import type { FieldAccess } from "payload"
import { getRelationID } from "@/lib/payload/getRelationID"
import { Slugs } from "@/lib/payload/slugs"
import type { Project } from "../payload-types"

export const canReadProjectAttribution: FieldAccess<Project> = async ({ req, id, doc }) => {
  const user = req.user
  const isAdmin = user?.collection === Slugs.Collections.ADMIN
  if (isAdmin) return true

  // If `select` omitted `anonymous` or `author`, fetch the minimal flags on demand
  let anonymous = doc?.anonymous
  let authorRef = doc?.author

  if ((anonymous === undefined || authorRef === undefined) && id) {
    const full = await req.payload.findByID({
      collection: Slugs.Collections.PROJECT,
      id,
      depth: 0,
      overrideAccess: true,
      select: { anonymous: true, author: true },
    })
    anonymous = full?.anonymous
    authorRef = full?.author
  }

  // Fail closed if anonymity cannot be determined
  if (anonymous === false) return true

  const authorID = authorRef ? getRelationID(authorRef) : null
  const isOwner = Boolean(user?.id) && Boolean(authorID) && String(authorID) === String(user?.id)

  return isOwner
}
