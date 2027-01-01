/** Every node type RichTextEditor can load. It refuses content with any other type. */
export const SUPPORTED_NODE_TYPES: ReadonlySet<string> = new Set([
  "root",
  "paragraph",
  "text",
  "linebreak",
  "tab",
  "heading",
  "quote",
  "list",
  "listitem",
  "block",
])
