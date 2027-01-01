import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { CODE_BLOCK_TYPE, CodeLanguages } from "@uoacs/shared"
import type { RichTextValue } from "@uoacs/shared/payload"
import { RichTextEditor } from "@uoacs/ui/rich-text-editor"
import { expect, waitFor } from "storybook/test"
// Real key and mouse input. The simulated events of storybook/test do not show these bugs.
import { userEvent } from "vitest/browser"

const paragraph = (text: string) => ({
  type: "paragraph",
  version: 1,
  children: [{ type: "text", text, version: 1 }],
})

const codeBlock = (code: string, language: string = CodeLanguages.PLAIN_TEXT.id) => ({
  type: "block",
  version: 2,
  fields: { blockType: CODE_BLOCK_TYPE, code, language },
})

const richText = (...children: object[]) =>
  ({ root: { type: "root", version: 1, children } }) as unknown as RichTextValue

const getEditor = (canvasElement: HTMLElement) =>
  canvasElement.querySelector("[data-lexical-editor]") as HTMLElement

/** Checks the text or code of each top-level block, so a block inside a paragraph is an error */
const expectBlocks = (canvasElement: HTMLElement, expected: string[]) =>
  waitFor(() =>
    expect(
      [...getEditor(canvasElement).querySelectorAll(":scope > :not([data-lexical-cursor])")].map(
        (block) => {
          const code = block.querySelector("textarea")?.value
          return code === undefined ? `text: ${block.textContent}` : `code: ${code}`
        },
      ),
    ).toEqual(expected),
  )

/** Cursor tests for the edges of code blocks. They run only in Vitest, so the sidebar hides them. */
const meta: Meta<typeof RichTextEditor> = {
  title: "Tests/RichTextEditor cursor",
  component: RichTextEditor,
  tags: ["!dev"],
}

export default meta
type Story = StoryObj<typeof RichTextEditor>

export const BackspaceOnEmptyFirstLineEntersCode: Story = {
  args: {
    defaultValue: richText(
      paragraph("first"),
      codeBlock("print(1)", CodeLanguages.PYTHON.id),
      codeBlock("let b", CodeLanguages.TYPESCRIPT.id),
      paragraph("one"),
      paragraph("two"),
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.dblClick(canvas.getByText("first"))
    await userEvent.keyboard("{Backspace}{Backspace}")
    await expectBlocks(canvasElement, ["code: print(1)", "code: let b", "text: one", "text: two"])
    await expect(canvas.getByRole("textbox", { name: "Python code" })).toHaveFocus()
    await userEvent.keyboard("{ArrowDown}")
    await expect(canvas.getByRole("textbox", { name: "TypeScript code" })).toHaveFocus()
    await userEvent.keyboard("{ArrowDown}x")
    await expectBlocks(canvasElement, ["code: print(1)", "code: let b", "text: xone", "text: two"])
  },
}

export const UndoOfNewCodeBlockIsOneStep: Story = {
  args: { defaultValue: richText(paragraph("alpha")) },
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByText("alpha"))
    await userEvent.click(canvas.getByRole("button", { name: "Paragraph" }))
    await userEvent.click(await canvas.findByRole("menuitemradio", { name: "Heading 2" }))
    await userEvent.click(await canvas.findByRole("button", { name: "Heading 2" }))
    await userEvent.click(await canvas.findByRole("menuitemradio", { name: "Code block" }))
    const code = await canvas.findByRole("textbox", { name: "Plain text code" })
    await waitFor(() => expect(code).toHaveFocus())
    await userEvent.keyboard("{ControlOrMeta>}z{/ControlOrMeta}")
    await waitFor(() => expect(code).not.toBeInTheDocument())
    await expect(canvas.getByRole("heading", { name: "alpha" })).toBeVisible()
  },
}

export const TypingOverCodeKeepsNextBlocks: Story = {
  args: {
    defaultValue: richText(
      paragraph("alpha"),
      codeBlock("first"),
      codeBlock("second"),
      paragraph("omega"),
    ),
  },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.dblClick(canvas.getByText("alpha"))
    await userEvent.keyboard("{ArrowRight}{Shift>}{ArrowRight}{/Shift}x")
    await expectBlocks(canvasElement, ["text: alphax", "code: second", "text: omega"])
  },
}

export const TypingOverEverythingReplacesIt: Story = {
  args: { defaultValue: richText(codeBlock("first"), paragraph("alpha"), codeBlock("last")) },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByText("alpha"))
    await userEvent.keyboard("{ControlOrMeta>}a{/ControlOrMeta}")
    await waitFor(() => expect(CSS.highlights.has("rich-text-selection")).toBe(true))
    await userEvent.keyboard("x")
    await expectBlocks(canvasElement, ["text: x"])
  },
}

export const ClickOnCodeBarEntersCode: Story = {
  args: { defaultValue: richText(paragraph("alpha"), codeBlock("first")) },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByText("alpha"))
    const bar = canvas.getByRole("button", { name: /^Language/ }).parentElement?.parentElement
    await userEvent.click(bar as HTMLElement)
    await userEvent.keyboard("x")
    await expectBlocks(canvasElement, ["text: alpha", "code: xfirst"])
  },
}

export const ClickBesideCodeMakesLineThere: Story = {
  args: { defaultValue: richText(codeBlock("first"), codeBlock("second"), paragraph("alpha")) },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.dblClick(canvas.getByText("alpha"))
    const editor = getEditor(canvasElement)
    const secondBlock = editor.children[1] as HTMLElement
    const y = secondBlock.getBoundingClientRect().top - editor.getBoundingClientRect().top + 10
    await userEvent.click(editor, { position: { x: 4, y } })
    await userEvent.keyboard("x")
    await expectBlocks(canvasElement, ["code: first", "text: x", "code: second", "text: alpha"])
  },
}

export const CutAndPasteOfEverythingKeepsIt: Story = {
  args: { defaultValue: richText(codeBlock("first"), paragraph("alpha"), codeBlock("last")) },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByText("alpha"))
    await userEvent.keyboard("{ControlOrMeta>}a{/ControlOrMeta}")
    await waitFor(() => expect(CSS.highlights.has("rich-text-selection")).toBe(true))
    await userEvent.keyboard("{ControlOrMeta>}x{/ControlOrMeta}")
    await waitFor(() => expect(getEditor(canvasElement).querySelector("textarea")).toBeNull())
    await userEvent.keyboard("{ControlOrMeta>}v{/ControlOrMeta}")
    await expectBlocks(canvasElement, ["code: first", "text: alpha", "code: last"])
  },
}

export const ArrowAfterSelectAllKeepsText: Story = {
  args: { defaultValue: richText(codeBlock("first"), paragraph("alpha")) },
  play: async ({ canvas, canvasElement }) => {
    await userEvent.click(canvas.getByText("alpha"))
    await userEvent.keyboard("{ControlOrMeta>}a{/ControlOrMeta}{ArrowRight}x")
    await expectBlocks(canvasElement, ["code: first", "text: alphax"])
  },
}
