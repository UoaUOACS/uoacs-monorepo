import { createHighlighter, type HighlightRenderNode, renderTokens } from "@tanstack/highlight/core"
import { cpp } from "@tanstack/highlight/languages/cpp"
import { csharp } from "@tanstack/highlight/languages/csharp"
import { css } from "@tanstack/highlight/languages/css"
import { go } from "@tanstack/highlight/languages/go"
import { html } from "@tanstack/highlight/languages/html"
import { java } from "@tanstack/highlight/languages/java"
import { js } from "@tanstack/highlight/languages/js"
import { json } from "@tanstack/highlight/languages/json"
import { markdown } from "@tanstack/highlight/languages/markdown"
import { python } from "@tanstack/highlight/languages/python"
import { rust } from "@tanstack/highlight/languages/rust"
import { shell } from "@tanstack/highlight/languages/shell"
import { sql } from "@tanstack/highlight/languages/sql"
import { ts } from "@tanstack/highlight/languages/ts"
import { yaml } from "@tanstack/highlight/languages/yaml"
import type { ReactNode } from "react"

// One per CodeLanguages id. Ids match these names or their aliases, and others render as plain text.
const highlighter = createHighlighter({
  languages: [
    cpp,
    csharp,
    css,
    go,
    html,
    java,
    js,
    json,
    markdown,
    python,
    rust,
    shell,
    sql,
    ts,
    yaml,
  ],
})

const toReact = (nodes: HighlightRenderNode[]): ReactNode[] =>
  nodes.map((node, index) =>
    node.type === "text" ? (
      node.value
    ) : (
      // biome-ignore lint/suspicious/noArrayIndexKey: tokens never reorder
      <span className={node.classNames.join(" ")} key={index}>
        {toReact(node.children)}
      </span>
    ),
  )

/** Token colours are in rich-text.css */
export const highlightCode = (code: string, language?: string) =>
  toReact(renderTokens(highlighter.tokenize(code, { lang: language }).tokens))

export const HighlightedCode = ({ code, language }: { code: string; language?: string }) => (
  <code>{highlightCode(code, language)}</code>
)
