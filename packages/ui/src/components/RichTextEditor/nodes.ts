import { ListItemNode, ListNode } from "@lexical/list"
import { HeadingNode, QuoteNode } from "@lexical/rich-text"
import { CodeBlockNode } from "./CodeBlockNode"
import { SUPPORTED_NODE_TYPES } from "./nodeTypes"

// Keep in sync with the Lexical features in packages/shared/src/payload/richText.ts.
export const RICH_TEXT_NODES = [HeadingNode, QuoteNode, ListNode, ListItemNode, CodeBlockNode]

// The type names are listed separately so the converters do not load the editor.
for (const node of RICH_TEXT_NODES) {
  if (!SUPPORTED_NODE_TYPES.has(node.getType())) {
    throw new Error(`SUPPORTED_NODE_TYPES is missing "${node.getType()}"`)
  }
}
