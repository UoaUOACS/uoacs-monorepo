import type {
  SerializedBlockNode,
  SerializedHeadingNode,
  SerializedListNode,
  SerializedTextNode,
} from "@payloadcms/richtext-lexical"
import type {
  JSXConverter,
  JSXConverters,
  JSXConvertersFunction,
} from "@payloadcms/richtext-lexical/react"
import { CODE_BLOCK_TYPE, findCodeLanguage, getCodeLabel } from "@uoacs/shared"
import { fontFamilyFromStyle } from "./fonts"
import { LazyHighlightedCode } from "./LazyHighlightedCode"
import { SUPPORTED_NODE_TYPES } from "./nodeTypes"

// Payload's converter ignores the text style. Only fonts from FONTS are kept, not any CSS.
const withFont =
  (render: JSXConverters<SerializedTextNode>["text"]): JSXConverter<SerializedTextNode> =>
  (args) => {
    const fontFamily = fontFamilyFromStyle(args.node.style)
    const text = typeof render === "function" ? render(args) : render
    return fontFamily ? <span style={{ fontFamily }}>{text}</span> : text
  }

const CodeBlock: JSXConverter<SerializedBlockNode<{ code?: string; language?: string }>> = ({
  node,
}) => {
  // Payload accepts code that is not a string, and the highlighter throws on it.
  const code: unknown = node.fields.code ?? ""
  if (typeof code !== "string") {
    console.error("richTextConverters: code block with code that is not text", code)
    return null
  }
  if (code.trim() === "") return null
  const language = findCodeLanguage(node.fields.language ?? "")
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for form controls, not code
    <pre
      aria-label={getCodeLabel(node.fields.language)}
      data-language={node.fields.language}
      role="group"
      // biome-ignore lint/a11y/noNoninteractiveTabindex: keyboard users must focus wide code to scroll it
      tabIndex={0}
    >
      <LazyHighlightedCode code={code} language={language?.id} />
    </pre>
  )
}

const HEADING_TAGS: ReadonlySet<string> = new Set(["h1", "h2", "h3", "h4", "h5", "h6"])
const LIST_TAGS: ReadonlySet<string> = new Set(["ol", "ul"])

// Payload's converter renders node.tag as the element with no check. Only allowed tags are kept.
const withTagCheck =
  <T extends SerializedHeadingNode | SerializedListNode>(
    allowedTags: ReadonlySet<string>,
    render: JSXConverter<T> | undefined,
  ): JSXConverter<T> =>
  (args) => {
    if (!allowedTags.has(args.node.tag)) {
      console.error(`richTextConverters: unsupported ${args.node.type} tag`, args.node.tag)
      return null
    }
    return typeof render === "function" ? render(args) : render
  }

/**
 * Payload's default JSX converters for the nodes RichTextEditor supports, with these changes:
 * - Text keeps its font when the font is one the toolbar offers.
 * - Headings and lists with a tag that is not a heading or list tag render nothing.
 * - Code blocks render as `<pre><code>`, coloured by language. Blank ones render nothing.
 * - Other nodes, such as links, uploads and other blocks, are logged and render nothing.
 */
export const richTextConverters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...Object.fromEntries(
    Object.entries(defaultConverters).filter(([type]) => SUPPORTED_NODE_TYPES.has(type)),
  ),
  blocks: { [CODE_BLOCK_TYPE]: CodeBlock },
  heading: withTagCheck(HEADING_TAGS, defaultConverters.heading),
  list: withTagCheck(LIST_TAGS, defaultConverters.list),
  text: withFont(defaultConverters.text),
  unknown: ({ node }) => {
    const { fields, type } = node as Partial<SerializedBlockNode>
    console.error("richTextConverters: unsupported node type", {
      blockType: fields?.blockType,
      type,
    })
    return null
  },
})
