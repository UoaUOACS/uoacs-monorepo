import type {
  CollectionAfterChangeHook,
  CollectionConfig,
  SelectFieldManyValidation,
  TextFieldSingleValidation,
} from "payload"
import { select } from "payload/shared"
import { projectTags } from "@/features/project/constants/tags.constants"
import { validateGithubURL, validateWebsiteURL } from "@/features/project/helpers/links"
import { getProjectMemberIDs } from "@/features/project/helpers/projectMemberIDs"
import {
  HACKATHON_NAME_MAX_LENGTH,
  PROJECT_MAX_BLOCKS,
  PROJECT_MAX_COLLABORATORS,
  PROJECT_MAX_TAGS,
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
import { makeRevalidateHooks, revalidateTags } from "../hooks/revalidate"
import { stripAnonymousAuthor } from "../hooks/stripAnonymousAuthor"
import type { Project as ProjectDoc } from "../payload-types"
import { authorsProjectMedia } from "./ProjectMedia"

// Drafts skip required checks, so a draft saved in the admin panel may have no author
const memberIDsOf = (doc: ProjectDoc) => (doc.author ? getProjectMemberIDs(doc) : [])

// The project shows on the profile of its author and of each collaborator
const memberTags = (doc: ProjectDoc) => memberIDsOf(doc).map(CacheTags.PROJECTS.MEMBER)

const { afterChange, afterDelete } = makeRevalidateHooks((doc: ProjectDoc) => [
  CacheTags.PROJECTS.ROOT,
  CacheTags.PROJECTS.ID(doc.id),
  ...memberTags(doc),
])

// A removed collaborator's profile still lists the project until it is refreshed
const revalidateRemovedMembers: CollectionAfterChangeHook<ProjectDoc> = ({
  doc,
  previousDoc,
  req,
}) => {
  if (!previousDoc?.author) return
  const current = new Set(memberIDsOf(doc))
  const removed = memberIDsOf(previousDoc).filter((id) => !current.has(id))
  if (removed.length > 0) {
    revalidateTags(removed.map(CacheTags.PROJECTS.MEMBER), req, `project ${doc.id} member removal`)
  }
}

const validateGithub: TextFieldSingleValidation = (value) => !value || validateGithubURL(value)

const validateWebsite: TextFieldSingleValidation = (value) => !value || validateWebsiteURL(value)

// Select fields have no `maxRows`, so this caps the count after the select's own checks
const validateTags: SelectFieldManyValidation = (value, options) => {
  const result = select(value, options)
  if (result !== true) return result
  return (value?.length ?? 0) <= PROJECT_MAX_TAGS
    ? true
    : `A project can have ${PROJECT_MAX_TAGS} tags or fewer`
}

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
      name: "tags",
      type: "select",
      hasMany: true,
      required: false,
      options: projectTags.map((tag) => ({ label: tag, value: tag })),
      validate: validateTags,
      // The home page filters projects by tag
      index: true,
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
    afterChange: [afterChange, revalidateRemovedMembers, deleteRemovedProjectMedia],
    beforeDelete: [makeDeleteLikesHook("project"), collectProjectMedia],
    afterDelete: [afterDelete, deleteProjectMedia],
  },
}
