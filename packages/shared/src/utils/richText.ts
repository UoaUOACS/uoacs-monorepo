type LexicalNode = { text?: unknown; children?: unknown; fields?: { code?: unknown } }

// Saved in code blocks, so renaming it breaks saved blocks.
export const CODE_BLOCK_TYPE = "Code"

interface CodeLanguage {
  /** Saved in code blocks, so renaming one breaks saved blocks */
  id: string
  label: string
  aliases: readonly string[]
  indentWidth: number
}

// The first language is the default for a new code block.
export const CodeLanguages = {
  PLAIN_TEXT: { id: "plaintext", label: "Plain text", aliases: ["text", "txt"], indentWidth: 2 },
  TYPESCRIPT: { id: "typescript", label: "TypeScript", aliases: ["ts", "tsx"], indentWidth: 2 },
  JAVASCRIPT: { id: "javascript", label: "JavaScript", aliases: ["js", "jsx"], indentWidth: 2 },
  PYTHON: { id: "python", label: "Python", aliases: ["py"], indentWidth: 4 },
  JAVA: { id: "java", label: "Java", aliases: [], indentWidth: 4 },
  CPP: { id: "cpp", label: "C/C++", aliases: ["c", "c++"], indentWidth: 4 },
  CSHARP: { id: "csharp", label: "C#", aliases: ["cs", "c#"], indentWidth: 4 },
  GO: { id: "go", label: "Go", aliases: ["golang"], indentWidth: 4 },
  RUST: { id: "rust", label: "Rust", aliases: ["rs"], indentWidth: 4 },
  HTML: { id: "html", label: "HTML", aliases: [], indentWidth: 2 },
  CSS: { id: "css", label: "CSS", aliases: [], indentWidth: 2 },
  SQL: { id: "sql", label: "SQL", aliases: [], indentWidth: 2 },
  SHELL: { id: "shell", label: "Shell", aliases: ["sh", "bash", "zsh"], indentWidth: 2 },
  YAML: { id: "yaml", label: "YAML", aliases: ["yml"], indentWidth: 2 },
  JSON: { id: "json", label: "JSON", aliases: [], indentWidth: 2 },
  MARKDOWN: { id: "markdown", label: "Markdown", aliases: ["md"], indentWidth: 2 },
} as const satisfies Record<string, CodeLanguage>

export const CODE_LANGUAGE_LIST: readonly CodeLanguage[] = Object.values(CodeLanguages)

export const findCodeLanguage = (id: string) =>
  CODE_LANGUAGE_LIST.find((language) => language.id === id)

/** The accessible name of code in a language, such as "Python code" */
export const getCodeLabel = (languageId = "") => {
  const language = findCodeLanguage(languageId)
  return language ? `${language.label} code` : "Code"
}

export const findCodeLanguageByIdOrAlias = (name: string) => {
  const lowerCaseName = name.toLowerCase()
  return CODE_LANGUAGE_LIST.find(
    (language) => language.id === lowerCaseName || language.aliases.includes(lowerCaseName),
  )
}

/**
 * Counts the characters of text and code in saved rich text. Line breaks count in code, but not in
 * text, and formatting does not count.
 *
 * Safe for any input: skips nodes that are not objects, and loops rather than recurses so deep
 * nesting cannot overflow the stack. Has no imports, so client code can use it.
 */
export const countRichTextCharacters = (value: object): number => {
  let total = 0
  const stack: unknown[] = ["root" in value ? value.root : undefined]
  while (stack.length > 0) {
    const node = stack.pop()
    if (typeof node !== "object" || node === null) continue
    const { text, children, fields } = node as LexicalNode
    if (typeof text === "string") total += text.length
    if (typeof fields?.code === "string") total += fields.code.length
    if (Array.isArray(children)) for (const child of children) stack.push(child)
  }
  return total
}
