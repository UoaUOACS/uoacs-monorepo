import type { CollectionBeforeChangeHook } from "payload"
import type { Project } from "../payload-types"

/**
 * Removes the collaborators from an anonymous project, which cannot credit anyone
 */
export const removeAnonymousCollaborators: CollectionBeforeChangeHook<Project> = ({
  data,
  originalDoc,
}) => {
  // A partial update may leave `anonymous` out
  const anonymous = data.anonymous ?? originalDoc?.anonymous
  return anonymous ? { ...data, collaborators: [] } : data
}
