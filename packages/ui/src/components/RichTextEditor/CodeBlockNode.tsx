import {
  DecoratorBlockNode,
  type SerializedDecoratorBlockNode,
} from "@lexical/react/LexicalDecoratorBlockNode"
import { $setBlocksType } from "@lexical/selection"
import { CODE_BLOCK_TYPE, CODE_LANGUAGE_LIST } from "@uoacs/shared"
import {
  $createLineBreakNode,
  $createNodeSelection,
  $createParagraphNode,
  $createTextNode,
  $getNearestNodeFromDOMNode,
  $getNodeByKey,
  $getSelection,
  $isElementNode,
  $isNodeSelection,
  $isParagraphNode,
  $setSelection,
  type DOMExportOutput,
  type EditorUpdateOptions,
  type ElementFormatType,
  type ElementNode,
  HISTORY_MERGE_TAG,
  type LexicalEditor,
  type LexicalNode,
  type NodeKey,
  type RangeSelection,
  type Spread,
} from "lexical"
import { CodeBlockEditor } from "./CodeBlockEditor"

export type CodeBlockFields = {
  blockName?: string
  blockType: typeof CODE_BLOCK_TYPE
  code: string
  id?: string
  language: string
}

// Payload's block node shape, so Payload can validate and render what the editor saves.
type SerializedCodeBlockNode = Spread<
  { fields: CodeBlockFields; type: "block"; version: 2 },
  SerializedDecoratorBlockNode
>

export type LinePosition = "above" | "below"

const DEFAULT_LANGUAGE = CODE_LANGUAGE_LIST[0].id

/** Tells code edits apart from other HISTORY_MERGE_TAG updates */
export const CODE_EDIT_TAG = "code-block-edit"

export class CodeBlockNode extends DecoratorBlockNode {
  __fields: CodeBlockFields
  // Not saved or cloned, so only a new block takes focus.
  __autoFocus = false

  static getType() {
    return "block"
  }

  static clone(node: CodeBlockNode) {
    return new CodeBlockNode(node.__fields, node.__format, node.__key)
  }

  static importJSON(serializedNode: SerializedCodeBlockNode) {
    const { fields } = serializedNode
    // Payload's code and language fields are optional.
    return new CodeBlockNode({
      ...fields,
      code: fields.code ?? "",
      language: fields.language ?? DEFAULT_LANGUAGE,
    }).updateFromJSON(serializedNode)
  }

  // Lexical warns if a node has exportDOM but no importDOM. Pasted HTML does not make code blocks.
  static importDOM() {
    return null
  }

  constructor(fields: CodeBlockFields, format?: ElementFormatType, key?: NodeKey) {
    super(format, key)
    this.__fields = fields
  }

  exportJSON(): SerializedCodeBlockNode {
    return { ...super.exportJSON(), fields: this.getFields(), type: "block", version: 2 }
  }

  // The HTML that other apps read when the user copies or cuts the block.
  exportDOM(): DOMExportOutput {
    const element = document.createElement("pre")
    const code = document.createElement("code")
    code.textContent = this.getFields().code
    element.append(code)
    return { element }
  }

  getFields() {
    return this.getLatest().__fields
  }

  setFields(fields: Partial<CodeBlockFields>) {
    const writable = this.getWritable()
    writable.__fields = { ...writable.__fields, ...fields }
    return writable
  }

  // The editor treats a value with no text as empty, so the code must count as text.
  getTextContent() {
    return this.getFields().code
  }

  decorate(editor: LexicalEditor) {
    const key = this.__key
    const updateBlock = ($update: (node: CodeBlockNode) => void, options?: EditorUpdateOptions) =>
      editor.update(() => {
        const node = $getNodeByKey(key)
        if ($isCodeBlockNode(node)) $update(node)
      }, options)
    return (
      <CodeBlockEditor
        autoFocus={this.__autoFocus}
        fields={this.__fields}
        onChange={(fields, { mergeWithPreviousUndoStep = false } = {}) =>
          updateBlock((node) => node.setFields(fields), {
            tag: mergeWithPreviousUndoStep ? [CODE_EDIT_TAG, HISTORY_MERGE_TAG] : CODE_EDIT_TAG,
          })
        }
        onExit={(position, options) =>
          updateBlock((node) => $leaveCodeBlock(editor, node, position, options))
        }
        onFocus={() =>
          editor.update(() => {
            const selection = $createNodeSelection()
            selection.add(key)
            $setSelection(selection)
          })
        }
        onInsertLine={(position) =>
          updateBlock((node) => {
            focusText(editor)
            $selectEmptyLine(node, position)
          })
        }
        onRemove={() =>
          updateBlock((node) => {
            focusText(editor)
            node.selectPrevious()
            node.remove()
          })
        }
        onRemoveEmpty={() =>
          updateBlock((node) => {
            focusText(editor)
            $selectEmptyLine(node, "below")
            node.remove()
          })
        }
      />
    )
  }
}

/** A new block, which focuses its code box on mount */
export const $createCodeBlockNode = (fields: Partial<CodeBlockFields> = {}) => {
  const node = new CodeBlockNode({
    blockType: CODE_BLOCK_TYPE,
    code: "",
    language: DEFAULT_LANGUAGE,
    ...fields,
  })
  node.__autoFocus = true
  return node
}

export const $isCodeBlockNode = (node: LexicalNode | null | undefined): node is CodeBlockNode =>
  node instanceof CodeBlockNode

/** The node after the block, made a paragraph if there is none, so the user can type below it */
export const $getOrCreateLineAfter = (node: LexicalNode) =>
  node.getNextSibling() ?? node.insertAfter($createParagraphNode())

export const $getSiblingOn = (node: LexicalNode, position: LinePosition) =>
  position === "above" ? node.getPreviousSibling() : node.getNextSibling()

/** Moves the cursor to the empty paragraph next to the block, made if there is none */
const $selectEmptyLine = (codeBlock: CodeBlockNode, position: LinePosition) => {
  const sibling = $getSiblingOn(codeBlock, position)
  if ($isParagraphNode(sibling) && sibling.isEmpty()) {
    sibling.select()
    return
  }
  const line = $createParagraphNode()
  if (position === "above") codeBlock.insertBefore(line)
  else codeBlock.insertAfter(line)
  line.select()
}

/** Moves the cursor into the code: to its end from below, or to its start from above */
export const focusCode = (
  editor: LexicalEditor,
  codeBlock: CodeBlockNode,
  position: LinePosition,
) => {
  const codeBox = editor.getElementByKey(codeBlock.getKey())?.querySelector("textarea")
  if (!codeBox) return false
  const cursor = position === "above" ? codeBox.value.length : 0
  codeBox.setSelectionRange(cursor, cursor)
  codeBox.focus()
  return true
}

/** Lexical does not move the cursor while focus is in a code box */
const focusText = (editor: LexicalEditor) => editor.getRootElement()?.focus({ preventScroll: true })

/** Moves the cursor to the text or code next to the block */
const $leaveCodeBlock = (
  editor: LexicalEditor,
  codeBlock: CodeBlockNode,
  position: LinePosition,
  { addLineIfNone }: { addLineIfNone: boolean },
) => {
  const sibling = $getSiblingOn(codeBlock, position)
  if ($isCodeBlockNode(sibling)) {
    focusCode(editor, sibling, position)
  } else if ($isElementNode(sibling)) {
    focusText(editor)
    if (position === "above") sibling.selectEnd()
    else sibling.selectStart()
  } else if (addLineIfNone) {
    focusText(editor)
    $selectEmptyLine(codeBlock, position)
  }
}

export const $replaceWithCodeBlock = (node: ElementNode, fields: Partial<CodeBlockFields> = {}) => {
  const codeBlock = $createCodeBlockNode(fields)
  node.replace(codeBlock)
  // The replaced block held the cursor, so it must move or Lexical rejects the update.
  $getOrCreateLineAfter(codeBlock).selectStart()
}

/** Replaces the selected text and code with one code block, one line per line of text */
export const $replaceSelectionWithCodeBlock = (selection: RangeSelection) => {
  // This also takes the selected items out of their list, so the rest of the list stays.
  $setBlocksType(selection, $createParagraphNode)
  const blocks = [
    ...new Set(
      $getSelection()
        ?.getNodes()
        .map((node) => node.getTopLevelElement()),
    ),
  ].filter((block) => block !== null)
  const codeBlock = $createCodeBlockNode({
    ...blocks.find($isCodeBlockNode)?.getFields(),
    code: blocks.map((block) => block.getTextContent()).join("\n"),
  })
  blocks[0].insertBefore(codeBlock)
  for (const block of blocks) block.remove()
  $getOrCreateLineAfter(codeBlock).selectStart()
}

/** The selected code block, or the one with focus */
export const $getSelectedCodeBlock = () => {
  const selection = $getSelection()
  const [selected] = $isNodeSelection(selection) ? selection.getNodes() : []
  if ($isCodeBlockNode(selected)) return selected
  // Lexical can move its selection to other text while focus stays in the code box.
  const focused = document.activeElement?.closest("[data-slot='code-block']")
  const node = focused ? $getNearestNodeFromDOMNode(focused) : null
  return $isCodeBlockNode(node) ? node : null
}

/** Replaces a code block with a text block, one line per line of code */
export const $replaceCodeBlockWith = (codeBlock: CodeBlockNode, block: ElementNode) => {
  for (const [index, line] of codeBlock.getFields().code.split("\n").entries()) {
    if (index > 0) block.append($createLineBreakNode())
    if (line) block.append($createTextNode(line))
  }
  codeBlock.replace(block)
  block.selectEnd()
}
