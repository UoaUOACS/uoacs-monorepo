"use server"

import { updateTag } from "next/cache"
import { type Payload, ValidationError } from "payload"
import { getCurrentMember } from "@/features/member/member.queries"
import { toFieldErrors } from "@/features/project/helpers/fieldErrors"
import {
  draftProjectSchema,
  type EditProjectInput,
  editProjectSchema,
} from "@/features/project/schemas/EditProject.schema"
import { CacheTags } from "@/lib/cache"
import { Slugs } from "@/lib/payload"
import { getPayloadClient } from "@/lib/payload/getPayloadClient"
import { getRelationID } from "@/lib/payload/getRelationID"

/**
 * Saves changed titles as the alt text of the member's own images
 */
const saveImageTitles = async (
  payload: Payload,
  memberID: string,
  imageTitles: Record<string, string>,
) => {
  const ids = Object.keys(imageTitles)
  if (ids.length === 0) return
  const { docs } = await payload.find({
    collection: Slugs.Collections.PROJECT_MEDIA,
    where: { id: { in: ids }, uploadedBy: { equals: memberID } },
    select: { alt: true },
    depth: 0,
    pagination: false,
  })
  await Promise.all(
    docs
      .filter((media) => media.alt !== imageTitles[media.id])
      .map((media) =>
        payload.update({
          collection: Slugs.Collections.PROJECT_MEDIA,
          id: media.id,
          data: { alt: imageTitles[media.id] },
          depth: 0,
          overrideAccess: true,
        }),
      ),
  )
}

type ProjectFields = Omit<EditProjectInput, "id" | "imageTitles">

/**
 * Checks the images and collaborators a save links to, as Payload skips its own checks for drafts.
 * Images must be the member's own, or deleting the project would delete another member's image.
 * Collaborators must be other members. Returns messages keyed by field path, as the schema's are.
 */
const checkReferences = async (
  payload: Payload,
  memberID: string,
  { coverImage, pageContent = [], collaborators = [] }: Partial<ProjectFields>,
): Promise<Record<string, string>> => {
  const mediaIDs = [
    ...new Set([
      ...(coverImage ? [coverImage] : []),
      ...pageContent.flatMap((block) =>
        block.blockType === Slugs.Blocks.IMAGE_GRID ? block.images : [],
      ),
    ]),
  ]
  const [{ docs: ownMedia }, { totalDocs: memberCount }] = await Promise.all([
    payload.find({
      collection: Slugs.Collections.PROJECT_MEDIA,
      where: { id: { in: mediaIDs }, uploadedBy: { equals: memberID } },
      select: {},
      depth: 0,
      pagination: false,
    }),
    payload.count({
      collection: Slugs.Collections.MEMBER,
      where: { id: { in: collaborators } },
    }),
  ])
  const owned = new Set(ownMedia.map((media) => media.id))

  const errors: Record<string, string> = {}
  if (coverImage && !owned.has(coverImage)) errors.coverImage = "Upload a new cover image"
  pageContent.forEach((block, index) => {
    if (block.blockType === Slugs.Blocks.IMAGE_GRID && block.images.some((id) => !owned.has(id))) {
      errors[`pageContent[${index}].images`] = "Upload these images again"
    }
  })
  if (collaborators.includes(memberID) || memberCount !== collaborators.length) {
    errors.collaborators = "Add collaborators again"
  }
  return errors
}

/**
 * Payload's options to publish the fields or save them as a draft. Payload's types require every
 * field to publish, which the publish schema has checked, but TypeScript cannot tie it to `publish`.
 */
const publishOrDraft = <T extends Partial<ProjectFields>>(data: T, publish: boolean) =>
  publish
    ? { data: { ...(data as T & ProjectFields), _status: "published" as const } }
    : { data: { ...data, _status: "draft" as const }, draft: true as const }

export type SaveProjectResult =
  | { ok: true; id: string }
  | {
      ok: false
      /**
       * `published` is a draft save of a project that is already published
       */
      error: "invalid" | "unauthenticated" | "unavailable" | "not-found" | "published" | "server"
      /**
       * Messages keyed by TanStack Form field path, e.g. `pageContent[3].content`
       */
      fieldErrors?: Record<string, string>
    }

/**
 * Creates a project for the signed-in member, or updates one of their own when `id` is given.
 * Publishes it when `publish` is `true`, and otherwise saves it as a draft, which needs only a title.
 */
export async function saveProject(
  input: unknown,
  options: { publish: boolean },
): Promise<SaveProjectResult> {
  let id: string | undefined
  try {
    // Anything but `true` saves a draft, which keeps the project out of public view
    const publish = options?.publish === true
    // Inside the try, so a refine that throws on odd input gives a result, not a crash
    const parsed = (publish ? editProjectSchema : draftProjectSchema).safeParse(input)
    if (!parsed.success) {
      return { ok: false, error: "invalid", fieldErrors: toFieldErrors(parsed.error.issues) }
    }
    const { id: projectID, imageTitles, ...data } = parsed.data
    id = projectID

    const current = await getCurrentMember()
    if (current.status !== "authenticated") return { ok: false, error: current.status }
    const memberID = current.member.id

    const payload = await getPayloadClient()
    const checkFields = async () => {
      const fieldErrors = await checkReferences(payload, memberID, data)
      return Object.keys(fieldErrors).length > 0
        ? ({ ok: false, error: "invalid", fieldErrors } as const)
        : undefined
    }

    if (!id) {
      const invalid = await checkFields()
      if (invalid) return invalid
      // Titles first, so a failed title save cannot leave a new project the client has no ID for
      await saveImageTitles(payload, memberID, imageTitles)
      // create the project rather than update
      const created = await payload.create({
        collection: Slugs.Collections.PROJECT,
        ...publishOrDraft({ ...data, author: memberID }, publish),
        depth: 0,
        overrideAccess: true,
        context: { preserveAuthor: true },
      })
      updateTag(CacheTags.PROJECTS.MEMBER(memberID))
      if (publish) updateTag(CacheTags.PROJECTS.ROOT)
      return { ok: true, id: created.id }
    }

    const existing = await payload.findByID({
      collection: Slugs.Collections.PROJECT,
      id,
      select: { author: true, collaborators: true, _status: true },
      depth: 0,
      disableErrors: true,
      context: { preserveAuthor: true },
    })
    if (!existing?.author || getRelationID(existing.author) !== memberID) {
      return { ok: false, error: "not-found" }
    }
    // Payload would keep a draft of a published project apart from it, where the editor does not
    // read, so a published project stays published
    if (!publish && existing._status === "published") return { ok: false, error: "published" }
    const invalid = await checkFields()
    if (invalid) return invalid

    const updated = await payload.update({
      collection: Slugs.Collections.PROJECT,
      id,
      ...publishOrDraft(data, publish),
      depth: 0,
      overrideAccess: true,
      context: { preserveAuthor: true },
    })
    await saveImageTitles(payload, memberID, imageTitles)

    const affectedMemberIDs = new Set([memberID])
    for (const entry of [...(existing.collaborators ?? []), ...(updated.collaborators ?? [])]) {
      const collaboratorID = getRelationID(entry)
      if (collaboratorID) affectedMemberIDs.add(collaboratorID)
    }

    updateTag(CacheTags.PROJECTS.ROOT)
    updateTag(CacheTags.PROJECTS.ID(id))
    for (const affectedMemberID of affectedMemberIDs) {
      updateTag(CacheTags.PROJECTS.MEMBER(affectedMemberID))
    }
    if (publish) updateTag(CacheTags.PROJECTS.ROOT)
    return { ok: true, id }
  } catch (error) {
    if (error instanceof ValidationError) {
      console.warn("[saveProject] The collection rejected input the schema allowed", { error })
      return { ok: false, error: "invalid" }
    }
    console.error("[saveProject] Failed to save the project", { error, id })
    return { ok: false, error: "server" }
  }
}
