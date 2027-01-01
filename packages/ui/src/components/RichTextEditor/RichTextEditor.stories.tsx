import { RichText } from "@payloadcms/richtext-lexical/react"
import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { CODE_BLOCK_TYPE, CodeLanguages } from "@uoacs/shared"
import type { RichTextValue } from "@uoacs/shared/payload"
import { useState } from "react"
import { richTextConverters } from "./converters"
import { RichTextEditor } from "./RichTextEditor"

const text = (value: string, format = 0) => ({
  detail: 0,
  format,
  mode: "normal",
  style: "",
  text: value,
  type: "text",
  version: 1,
})

const element = { direction: "ltr", format: "", indent: 0, version: 1 } as const

const codeBlock = (language: string, code: string) => ({
  type: "block",
  format: "",
  version: 2,
  fields: { blockType: CODE_BLOCK_TYPE, language, code },
})

const sample = {
  root: {
    ...element,
    type: "root",
    children: [
      { ...element, type: "heading", tag: "h2", children: [text("Project goals")] },
      {
        ...element,
        type: "paragraph",
        textFormat: 0,
        textStyle: "",
        children: [text("Build a "), text("working prototype", 1), text(" by week 8.")],
      },
      {
        ...element,
        type: "paragraph",
        textFormat: 0,
        textStyle: "",
        children: [text("Run "), text("pnpm dev", 16), text(" to start it.")],
      },
      codeBlock(
        CodeLanguages.TYPESCRIPT.id,
        'const greet = (name: string) => "Hello, " + name\nconsole.log(greet("UOACS"))',
      ),
      {
        ...element,
        type: "list",
        listType: "bullet",
        start: 1,
        tag: "ul",
        children: [
          { ...element, type: "listitem", value: 1, children: [text("User research")] },
          { ...element, type: "listitem", value: 2, children: [text("Prototype")] },
        ],
      },
      { ...element, type: "quote", children: [text("Ship early, ship often.")] },
      codeBlock(
        CodeLanguages.PYTHON.id,
        'def greet(name):\n    # Say hello\n    return f"Hello, {name}!"',
      ),
    ],
  },
} as unknown as RichTextValue

const onlyCodeBlocks = {
  root: {
    ...element,
    type: "root",
    children: [
      codeBlock(CodeLanguages.SHELL.id, "pnpm install\npnpm dev"),
      codeBlock(
        CodeLanguages.TYPESCRIPT.id,
        `const members = ${JSON.stringify(Array.from({ length: 20 }, (_, index) => `Member ${index + 1}`))}\nconsole.log(members.length)`,
      ),
    ],
  },
} as unknown as RichTextValue

const meta: Meta<typeof RichTextEditor> = {
  title: "Primitive Components/RichTextEditor",
  component: RichTextEditor,
  args: {
    placeholder: "Describe your project…",
  },
}

export default meta
type Story = StoryObj<typeof RichTextEditor>

export const Empty: Story = {}

export const WithContent: Story = {
  args: { defaultValue: sample },
}

/** Wide code scrolls sideways, and there is no text before, between or after the blocks */
export const OnlyCodeBlocks: Story = {
  args: { defaultValue: onlyCodeBlocks },
}

export const Disabled: Story = {
  args: { defaultValue: sample, disabled: true },
}

export const Invalid: Story = {
  args: { "aria-invalid": true },
}

export const JsonPreview: Story = {
  render: (args) => {
    const [value, setValue] = useState<RichTextValue | null>(sample)
    return (
      <div className="flex flex-col gap-4">
        <RichTextEditor {...args} defaultValue={sample} onChange={setValue} />
        <pre className="max-h-96 overflow-auto rounded bg-gray-100 p-3 text-xs">
          {JSON.stringify(value, null, 2)}
        </pre>
      </div>
    )
  },
}

export const RenderedPreview: Story = {
  render: (args) => {
    const [value, setValue] = useState<RichTextValue | null>(sample)
    return (
      <div className="flex flex-col gap-4">
        <RichTextEditor {...args} defaultValue={sample} onChange={setValue} />
        {value && (
          <RichText className="rich-text text-sm" converters={richTextConverters} data={value} />
        )}
      </div>
    )
  },
}
