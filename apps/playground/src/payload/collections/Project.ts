import type { CollectionConfig, TextFieldSingleValidation } from "payload"
import { validateGithubURL, validateWebsiteURL } from "@/features/project/helpers/links"
import {
  HACKATHON_NAME_MAX_LENGTH,
  PROJECT_MAX_BLOCKS,
  PROJECT_MAX_COLLABORATORS,
  PROJECT_SUMMARY_MAX_LENGTH,
  PROJECT_TITLE_MAX_LENGTH,
} from "@/features/project/project.constants"
import { CacheTags } from "@/lib/cache"
import { getRelationID } from "@/lib/payload/getRelationID"
import { Slugs } from "@/lib/payload/slugs"
import { canReadProjectAttribution } from "../access/canReadProjectAttribution"
import { ImageGrid } from "../blocks/ImageGrid"
import { Text } from "../blocks/Text"
import { makeDeleteLikesHook } from "../hooks/deleteLikes"
import {
  collectProjectMedia,
  deleteProjectMedia,
  deleteRemovedProjectMedia,
} from "../hooks/deleteProjectMedia"
import { guardAnonymousAttributionQuery } from "../hooks/guardAnonymousAttributionQuery"
import { makeRevalidateHooks } from "../hooks/revalidate"
import { stripAnonymousAuthor } from "../hooks/stripAnonymousAuthor"
import type { Project as ProjectDoc } from "../payload-types"
import { authorsProjectMedia } from "./ProjectMedia"

const { afterChange, afterDelete } = makeRevalidateHooks((doc: ProjectDoc) => [
  CacheTags.PROJECTS.ROOT,
  CacheTags.PROJECTS.ID(doc.id),
  // Drafts skip required checks, so a draft saved in the admin panel may have no author
  ...(doc.author ? [CacheTags.PROJECTS.AUTHOR(getRelationID(doc.author))] : []),
])

const validateGithub: TextFieldSingleValidation = (value) => !value || validateGithubURL(value)

const validateWebsite: TextFieldSingleValidation = (value) => !value || validateWebsiteURL(value)

export const Project: CollectionConfig = {
  slug: Slugs.Collections.PROJECT,
  versions: { drafts: true },
  admin: {
    useAsTitle: "name",
  },
  access: {
    // The app reads through the Local API, which skips this. Over the REST and GraphQL APIs, only
    // admins see drafts.
    read: ({ req }) => (req.user ? true : { _status: { equals: "published" } }),
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
      maxLength: PROJECT_TITLE_MAX_LENGTH,
    },
    {
      name: "summary",
      type: "textarea",
      required: true,
      maxLength: PROJECT_SUMMARY_MAX_LENGTH,
    },
    {
      name: "author",
      type: "relationship",
      relationTo: Slugs.Collections.MEMBER,
      required: true,
      access: {
        read: canReadProjectAttribution,
      },
    },
    {
      name: "collaborators",
      type: "relationship",
      relationTo: Slugs.Collections.MEMBER,
      hasMany: true,
      required: false,
      maxRows: PROJECT_MAX_COLLABORATORS,
      access: {
        read: canReadProjectAttribution,
      },
      // The author is already credited
      filterOptions: ({ data }) =>
        data?.author ? { id: { not_equals: getRelationID(data.author) } } : true,
    },
    {
      name: "github",
      type: "text",
      required: false,
      validate: validateGithub,
    },
    {
      name: "anonymous",
      type: "checkbox",
      defaultValue: false,
    },
    {
      name: "unfinished",
      type: "checkbox",
      defaultValue: false,
    },
    {
      name: "website",
      type: "text",
      required: false,
      validate: validateWebsite,
    },
    {
      name: "coverImage",
      type: "upload",
      relationTo: Slugs.Collections.PROJECT_MEDIA,
      required: true,
      filterOptions: authorsProjectMedia,
    },
    {
      name: "likeCount",
      type: "number",
      defaultValue: 0,
      min: 0,
      index: true,
      admin: {
        readOnly: true,
        description: "Number of likes. Kept up to date by the Like collection.",
      },
      access: {
        create: () => false,
        update: () => false,
      },
    },
    {
      name: "awardType",
      type: "text",
      admin: {
        description: 'Award name, e.g. "Best Design". Shows on the project\'s cards.',
      },
    },
    {
      name: "awardEvent",
      type: "text",
      admin: {
        description: 'Where the award was granted, shown as "Awarded at …".',
        condition: (data) => Boolean(data.awardType),
      },
    },
    {
      name: "hackathon",
      type: "text",
      required: false,
      maxLength: HACKATHON_NAME_MAX_LENGTH,
      // TODO: update to relationship once a hackathon collection is set up
      admin: {
        description: "Hackathon this project was built for, shown on the project page.",
      },
    },
    {
      name: "pageContent",
      type: "blocks",
      blocks: [Text, ImageGrid],
      required: true,
      minRows: 1,
      maxRows: PROJECT_MAX_BLOCKS,
    },
  ],
  hooks: {
    beforeOperation: [guardAnonymousAttributionQuery],
    afterRead: [stripAnonymousAuthor],
    afterChange: [afterChange, deleteRemovedProjectMedia],
    beforeDelete: [makeDeleteLikesHook("project"), collectProjectMedia],
    afterDelete: [afterDelete, deleteProjectMedia],
  },
}
