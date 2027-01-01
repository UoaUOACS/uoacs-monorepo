import {
  AlignFeature,
  BlockquoteFeature,
  BlocksFeature,
  BoldFeature,
  CodeBlock,
  HeadingFeature,
  InlineCodeFeature,
  InlineToolbarFeature,
  ItalicFeature,
  OrderedListFeature,
  ParagraphFeature,
  UnderlineFeature,
  UnorderedListFeature,
} from "@payloadcms/richtext-lexical"
import type { SerializedEditorState } from "@payloadcms/richtext-lexical/lexical"
import { z } from "zod"
import { CODE_BLOCK_TYPE, CODE_LANGUAGE_LIST } from "../utils/richText"

// Only the features RichTextEditor (@uoacs/ui) can edit. It cannot load other nodes.
// Keep in sync with packages/ui/src/components/RichTextEditor/nodes.ts.
export const richTextFeatures = [
  ParagraphFeature(),
  HeadingFeature(),
  BlockquoteFeature(),
  UnorderedListFeature(),
  OrderedListFeature(),
  BoldFeature(),
  ItalicFeature(),
  UnderlineFeature(),
  InlineCodeFeature(),
  AlignFeature(),
  BlocksFeature({
    blocks: [
      CodeBlock({
        languages: Object.fromEntries(CODE_LANGUAGE_LIST.map(({ id, label }) => [id, label])),
        slug: CODE_BLOCK_TYPE,
      }),
    ],
  }),
  InlineToolbarFeature(),
]

/**
 * Rich text as Payload saves it and RichTextEditor (@uoacs/ui) edits it
 */
export type RichTextValue = SerializedEditorState & { [key: string]: unknown }

/**
 * Checks only the outer shape of saved rich text. Payload's editor validation checks the nodes.
 */
export const richTextSchema = z.custom<RichTextValue>(
  (value) =>
    typeof value === "object" &&
    value !== null &&
    "root" in value &&
    typeof value.root === "object" &&
    value.root !== null &&
    "children" in value.root &&
    Array.isArray(value.root.children),
  "Invalid rich text",
)
