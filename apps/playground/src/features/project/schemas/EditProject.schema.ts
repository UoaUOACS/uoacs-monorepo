import { z } from "zod"
import { projectTags } from "@/features/project/constants/tags.constants"
import { validateGithubURL, validateWebsiteURL } from "@/features/project/helpers/links"
import {
  HACKATHON_NAME_MAX_LENGTH,
  IMAGE_TITLE_MAX_LENGTH,
  PROJECT_MAX_BLOCKS,
  PROJECT_MAX_COLLABORATORS,
  PROJECT_MAX_TAGS,
  PROJECT_SUMMARY_MAX_LENGTH,
  PROJECT_TITLE_MAX_LENGTH,
} from "@/features/project/project.constants"
import { imageGridBlockSchema } from "./imageGridBlock.schema"
import { objectIDSchema } from "./objectID.schema"
import { textBlockSchema } from "./textBlock.schema"

/**
 * An optional link checked by one of the `helpers/links` validators. Empty saves as no link.
 */
const optionalLink = (validate: (url: string) => true | string) =>
  z
    .string()
    .trim()
    .superRefine((url, ctx) => {
      const result = url ? validate(url) : true
      if (result !== true) ctx.addIssue({ code: "custom", message: result })
    })
    .transform((url) => url || null)

const blocksSchema = z
  .array(z.discriminatedUnion("blockType", [textBlockSchema, imageGridBlockSchema]))
  .max(PROJECT_MAX_BLOCKS, `A project can have ${PROJECT_MAX_BLOCKS} sections or fewer`)

/**
 * What a member may save on their own project, mirroring the collection's rules. Runs on the
 * server only, to keep zod out of the editor bundle. Unknown keys, like the editor's `_key`, are
 * dropped.
 */
export const editProjectSchema = z.object({
  id: objectIDSchema.optional(), // Omitted when the project is new
  name: z.string().trim().min(1, "Add a title").max(PROJECT_TITLE_MAX_LENGTH),
  summary: z.string().trim().min(1, "Add a summary").max(PROJECT_SUMMARY_MAX_LENGTH),
  github: optionalLink(validateGithubURL),
  website: optionalLink(validateWebsiteURL),
  anonymous: z.boolean().default(false),
  unfinished: z.boolean().default(false),
  coverImage: z.string("Add a cover image").pipe(objectIDSchema),
  // The hackathon's name, e.g. "UOACS x DEV Hackathon 2026". Empty saves as no hackathon.
  hackathon: z
    .string()
    .trim()
    .max(HACKATHON_NAME_MAX_LENGTH)
    .transform((name) => name || null),
  tags: z
    .array(z.enum(projectTags))
    .max(PROJECT_MAX_TAGS, `A project can have ${PROJECT_MAX_TAGS} tags or fewer`)
    .refine((tags) => new Set(tags).size === tags.length, "Add each tag only once"),
  pageContent: blocksSchema.min(1, "Add at least one section"),
  // By Member ID. The collection rejects the author.
  collaborators: z
    .array(objectIDSchema)
    .max(
      PROJECT_MAX_COLLABORATORS,
      `A project can have ${PROJECT_MAX_COLLABORATORS} collaborators or fewer`,
    )
    .refine((ids) => new Set(ids).size === ids.length, "Add each collaborator only once"),
  // By Media ID. Saved as each image's alt text.
  imageTitles: z
    .record(objectIDSchema, z.string().trim().min(1, "Add a title").max(IMAGE_TITLE_MAX_LENGTH))
    .default({}),
})

export type EditProjectInput = z.infer<typeof editProjectSchema>

/**
 * What a member may save as a draft: a title, and whatever else they have filled in so far. What
 * is filled in must still be valid. Payload skips its own required checks for drafts.
 */
export const draftProjectSchema = editProjectSchema.extend({
  summary: z.string().trim().max(PROJECT_SUMMARY_MAX_LENGTH),
  // Left out when there is none yet, as Payload's types allow a missing cover but not `null`
  coverImage: objectIDSchema.nullable().transform((id) => id ?? undefined),
  pageContent: blocksSchema,
})
