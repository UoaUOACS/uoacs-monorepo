"use server"

import { updateTag } from "next/cache"
import { ValidationError } from "payload"
import { getCurrentMember } from "@/features/member/member.queries"
import { editProjectSchema } from "@/features/project/schemas/EditProject.schema"
import { objectIDSchema } from "@/features/project/schemas/objectID.schema"
import { CacheTags } from "@/lib/cache"
import { Slugs } from "@/lib/payload"
import { getPayloadClient } from "@/lib/payload/getPayloadClient"
import { getRelationID } from "@/lib/payload/getRelationID"

// The fields to publish, without the editor's ID and image titles
const publishSchema = editProjectSchema.omit({ id: true, imageTitles: true })

export type SubmitProjectResult =
  | { ok: true }
  | {
      ok: false
      /**
       * `invalid` is a draft that is missing something a published project needs
       */
      error: "invalid" | "unauthenticated" | "unavailable" | "not-found" | "server"
    }

/**
 * Publishes one of the signed-in member's drafts as it was last saved, if it has everything a
 * published project needs. A project that is already published is left as it is.
 */
export async function submitProject(id: string): Promise<SubmitProjectResult> {
  if (!objectIDSchema.safeParse(id).success) return { ok: false, error: "not-found" }

  try {
    const current = await getCurrentMember()
    if (current.status !== "authenticated") return { ok: false, error: current.status }
    const memberID = current.member.id

    const payload = await getPayloadClient()
    // `draft: true` for the latest save, as a draft's saves are kept apart from the project
    const draft = await payload.findByID({
      collection: Slugs.Collections.PROJECT,
      id,
      draft: true,
      depth: 0,
      disableErrors: true,
      context: { preserveAuthor: true },
    })
    if (!draft || getRelationID(draft.author) !== memberID) {
      return { ok: false, error: "not-found" }
    }
    if (draft._status === "published") return { ok: true }

    const parsed = publishSchema.safeParse({
      name: draft.name,
      summary: draft.summary,
      // The schema takes the editor's empty strings, where Payload stores `null`
      github: draft.github ?? "",
      website: draft.website ?? "",
      hackathon: draft.hackathon ?? "",
      tags: draft.tags ?? [],
      coverImage: draft.coverImage,
      pageContent: draft.pageContent,
      collaborators: (draft.collaborators ?? []).map(getRelationID),
      anonymous: draft.anonymous ?? false,
      unfinished: draft.unfinished ?? false,
    })
    if (!parsed.success) return { ok: false, error: "invalid" }

    await payload.update({
      collection: Slugs.Collections.PROJECT,
      id,
      data: { ...parsed.data, _status: "published" },
      depth: 0,
      overrideAccess: true,
      context: { preserveAuthor: true },
    })
    updateTag(CacheTags.PROJECTS.ROOT)
    updateTag(CacheTags.PROJECTS.ID(id))
    updateTag(CacheTags.PROJECTS.MEMBER(memberID))
    return { ok: true }
  } catch (error) {
    if (error instanceof ValidationError) {
      console.warn("[submitProject] The collection rejected a draft the schema allowed", { error })
      return { ok: false, error: "invalid" }
    }
    console.error("[submitProject] Failed to submit the project", { error, id })
    return { ok: false, error: "server" }
  }
}
