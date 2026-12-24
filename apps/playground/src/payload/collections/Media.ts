import type { CollectionConfig } from "payload"
import { CacheTags } from "@/lib/cache"
import { Slugs } from "@/lib/payload/slugs"
import { makeRevalidateHooks } from "../hooks/revalidate"

const { afterChange, afterDelete } = makeRevalidateHooks([CacheTags.MEDIA], { skipCreate: true })

export const Media: CollectionConfig = {
  slug: Slugs.Collections.MEDIA,
  access: {
    read: () => true,
  },
  fields: [
    {
      name: "alt",
      type: "text",
      required: true,
    },
    // Set for profile pictures, so a member can only use their own. Admin uploads have none.
    {
      name: "uploadedBy",
      type: "relationship",
      relationTo: Slugs.Collections.MEMBER,
      maxDepth: 0,
      required: false,
      index: true,
      admin: { position: "sidebar" },
    },
  ],
  upload: true,
  hooks: { afterChange: [afterChange], afterDelete: [afterDelete] },
}
