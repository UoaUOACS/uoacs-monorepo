import type { FieldAccess } from "payload"
import { getRelationID } from "@/lib/payload/getRelationID"
import { Slugs } from "@/lib/payload/slugs"
import type { ProjectMedia } from "../payload-types"

export const canReadProjectMediaUploader: FieldAccess<ProjectMedia> = ({
  req: { user },
  doc,
  siblingData,
}) => {
  if (!user) return false
  if (user.collection === Slugs.Collections.ADMIN) return true

  const rawUploader = doc?.uploadedBy ?? siblingData?.uploadedBy
  if (!rawUploader) return false

  return getRelationID(rawUploader) === user.id
}
