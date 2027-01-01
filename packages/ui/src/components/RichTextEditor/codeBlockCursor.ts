import { $sliceSelectedTextNodeContent } from "@lexical/selection"
import { mergeRegister } from "@lexical/utils"
import {
  $createRangeSelectionFromDom,
  $findMatchingParent,
  $getRoot,
  $getSelection,
  $isBlockElementNode,
  $isElementNode,
  $isNodeSelection,
  $isRangeSelection,
  $isRootNode,
  $isTextNode,
  $setSelection,
  CLICK_COMMAND,
  COMMAND_PRIORITY_LOW,
  CONTROLLED_TEXT_INSERTION_COMMAND,
  COPY_COMMAND,
  CUT_COMMAND,
  DELETE_CHARACTER_COMMAND,
  DELETE_LINE_COMMAND,
  DELETE_WORD_COMMAND,
  FOCUS_COMMAND,
  HISTORIC_TAG,
  INSERT_LINE_BREAK_COMMAND,
  INSERT_PARAGRAPH_COMMAND,
  KEY_ARROW_DOWN_COMMAND,
  KEY_ARROW_LEFT_COMMAND,
  KEY_ARROW_RIGHT_COMMAND,
  KEY_ARROW_UP_COMMAND,
  KEY_DOWN_COMMAND,
  type LexicalCommand,
  type LexicalEditor,
  type LexicalNode,
  PASTE_COMMAND,
  type PointType,
} from "lexical"
import { $getSiblingOn, $isCodeBlockNode, focusCode, type LinePosition } from "./CodeBlockNode"

/** Whether the cursor is on the first or last line of the element, and wrapped lines count */
const isCursorOnEdgeLine = (element: HTMLElement, edge: "first" | "last") => {
  const domSelection = window.getSelection()
  if (!domSelection?.rangeCount) return false
  const range = domSelection.getRangeAt(0)
  const { startContainer, startOffset } = range
  // A cursor on an empty line has no rect, so measure the element that makes the line.
  const lineElement = startContainer.childNodes[startOffset] ?? startContainer
  const cursor =
    range.getClientRects()[0] ??
    (lineElement instanceof Element ? lineElement.getBoundingClientRect() : null)
  if (!cursor) return false
  const { bottom, top } = element.getBoundingClientRect()
  return (edge === "first" ? cursor.top - top : bottom - cursor.bottom) < cursor.height
}

/** Whether the cursor is before the first or after the last character of the block */
const $isCursorAtEdge = (cursor: PointType, block: LexicalNode, position: LinePosition) => {
  let node: LexicalNode = cursor.getNode()
  const size = $isElementNode(node) ? node.getChildrenSize() : node.getTextContentSize()
  if (cursor.offset !== (position === "above" ? 0 : size)) return false
  while (!node.is(block)) {
    if ($getSiblingOn(node, position)) return false
    node = node.getParentOrThrow()
  }
  return true
}

/** The cursor and the code block next to it, or null. There is no `block` when the cursor is between blocks. */
const $getCursorNextToCodeBlock = (position: LinePosition) => {
  const selection = $getSelection()
  if (!$isRangeSelection(selection) || !selection.isCollapsed()) return null
  const cursor = selection.anchor
  const block = cursor.getNode().getTopLevelElement()
  const codeBlock = block
    ? $getSiblingOn(block, position)
    : $getRoot().getChildAtIndex(position === "above" ? cursor.offset - 1 : cursor.offset)
  return $isCodeBlockNode(codeBlock) ? { block, codeBlock, cursor } : null
}

/** Moves the cursor from the text next to a code block into its code. Lexical skips the block. */
const $enterAdjacentCodeBlock = (
  editor: LexicalEditor,
  event: KeyboardEvent,
  position: LinePosition,
) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return false
  const adjacent = $getCursorNextToCodeBlock(position)
  if (!adjacent) return false
  const { block, codeBlock, cursor } = adjacent
  if (block && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
    if (!$isCursorAtEdge(cursor, block, position)) return false
  } else if (block) {
    const element = editor.getElementByKey(block.getKey())
    if (!element || !isCursorOnEdgeLine(element, position === "above" ? "first" : "last")) {
      return false
    }
  }
  if (!focusCode(editor, codeBlock, position)) return false
  event.preventDefault()
  return true
}

/** Moves the cursor, or with Shift the selection, to the start or end of the document when a code block is there */
const $moveToDocumentEdge = (editor: LexicalEditor, event: KeyboardEvent) => {
  if (event.altKey) return false
  const isStart = event.metaKey ? event.key === "ArrowUp" : event.ctrlKey && event.key === "Home"
  const isEnd = event.metaKey ? event.key === "ArrowDown" : event.ctrlKey && event.key === "End"
  if (!isStart && !isEnd) return false
  const edgeBlock = isStart ? $getRoot().getFirstChild() : $getRoot().getLastChild()
  if (!$isCodeBlockNode(edgeBlock)) return false
  event.preventDefault()
  const selection = $getSelection()
  if (event.shiftKey && $isRangeSelection(selection)) {
    selection.focus.set("root", isStart ? 0 : $getRoot().getChildrenSize(), "element")
    return true
  }
  return focusCode(editor, edgeBlock, isStart ? "below" : "above")
}

/** Moves the cursor into the code when a delete key would remove the code block next to the text */
const $deleteTowardsCodeBlock = (editor: LexicalEditor, position: LinePosition) => {
  const adjacent = $getCursorNextToCodeBlock(position)
  if (!adjacent) return $deleteEdgeLine(editor, position)
  const { block, codeBlock, cursor } = adjacent
  if (block && !$isCursorAtEdge(cursor, block, position)) return false
  if (!focusCode(editor, codeBlock, position)) return false
  const line = cursor.getNode()
  if (block && $isElementNode(line) && line.isEmpty()) line.remove()
  return true
}

/** Removes an empty first or last line and moves the cursor into the code on its other side */
const $deleteEdgeLine = (editor: LexicalEditor, position: LinePosition) => {
  const otherSide = position === "above" ? "below" : "above"
  const adjacent = $getCursorNextToCodeBlock(otherSide)
  if (!adjacent) return false
  const { block, codeBlock } = adjacent
  if (block && (!block.isEmpty() || $getSiblingOn(block, position))) return false
  if (!focusCode(editor, codeBlock, otherSide)) return false
  block?.remove()
  return true
}

/**
 * Moves the cursor to a place where it shows, when the editor has focus. Between two blocks, or
 * before a first or after a last block, Lexical shows the cursor as a line.
 */
const $showCursor = (editor: LexicalEditor, click?: MouseEvent) => {
  const rootElement = editor.getRootElement()
  if (!rootElement || document.activeElement !== rootElement) return
  // During a mouse press, the browser is about to place the cursor.
  if (!click && rootElement.matches(":active")) return
  const current = $getSelection()
  // The browser's selection is correct when Lexical's is missing, or old after a click.
  const browserSelection =
    click || !$isRangeSelection(current)
      ? $createRangeSelectionFromDom(window.getSelection(), editor)
      : null
  const selection = browserSelection ?? (click ? null : current)
  const isRange = $isRangeSelection(selection)
  if (isRange && !(selection.isCollapsed() && $isRootNode(selection.anchor.getNode()))) {
    if (!selection.is(current)) $setSelection(selection)
    return
  }
  const blocks = $getRoot().getChildren()
  let index = 0
  if (click) index = blocks.filter((block) => isAbove(editor, block, click.clientY)).length
  else if (isRange) index = selection.anchor.offset
  else if ($isNodeSelection(selection)) index = selection.getNodes()[0]?.getIndexWithinParent() ?? 0
  const above = blocks[index - 1]
  const below = blocks[index]
  if ($isElementNode(above)) above.selectEnd()
  else if ($isElementNode(below)) below.selectStart()
  else if (click || !isRange) $getRoot().select(index, index)
}

const isAbove = (editor: LexicalEditor, block: LexicalNode, y: number) => {
  const rect = editor.getElementByKey(block.getKey())?.getBoundingClientRect()
  return rect !== undefined && (rect.top + rect.bottom) / 2 < y
}

/** After an undo that selects a code block, moves the cursor from the text into its code */
const $focusSelectedCodeBlock = (editor: LexicalEditor) => {
  const selection = $getSelection()
  const [selected] = $isNodeSelection(selection) ? selection.getNodes() : []
  if (!$isCodeBlockNode(selected) || document.activeElement !== editor.getRootElement()) return
  focusCode(editor, selected, "above")
}

/**
 * The selection when any or both of its ends are on the root, at blocks. The browser cannot show,
 * copy or type over a selection with both ends there, because it has no text position.
 */
const $getSelectionOnRoot = (ends: "any" | "both") => {
  const selection = $getSelection()
  if (!$isRangeSelection(selection)) return null
  const points = [selection.anchor, selection.focus]
  const pointsOnRoot = points.filter((point) => $isRootNode(point.getNode()))
  return pointsOnRoot.length >= (ends === "both" ? 2 : 1) ? selection : null
}

const HIGHLIGHT_NAME = "rich-text-selection"

/** Marks a selection between blocks. rich-text.css shows it while the editor has focus. */
const $highlightSelectionBetweenBlocks = (editor: LexicalEditor) => {
  CSS.highlights?.delete(HIGHLIGHT_NAME)
  const rootElement = editor.getRootElement()
  const selection = $getSelectionOnRoot("both")
  if (!selection || selection.isCollapsed() || !rootElement) return
  if (document.activeElement !== rootElement) return
  const offsets = [selection.anchor.offset, selection.focus.offset]
  const range = document.createRange()
  range.setStart(rootElement, Math.min(...offsets))
  range.setEnd(rootElement, Math.max(...offsets))
  CSS.highlights?.set(HIGHLIGHT_NAME, new Highlight(range))
}

/** Types over a selection that starts or ends at a block, or at a cursor between blocks */
const $typeAtBlock = (editor: LexicalEditor, event: KeyboardEvent) => {
  const selection = $getSelectionOnRoot("any")
  if (!selection || event.ctrlKey || event.metaKey) return false
  // An input method needs a real cursor, so only make room for its text.
  if (event.keyCode === 229 || event.key === "Dead") {
    selection.removeText()
    return false
  }
  if (event.key.length !== 1) return false
  event.preventDefault()
  return editor.dispatchCommand(CONTROLLED_TEXT_INSERTION_COMMAND, event.key)
}

/**
 * Copies plain text with each block on its own line. Next to a code block, Lexical adds no line
 * break, and it copies the wrong part of a line when the selection ends at the block.
 */
const $copyAsLines = (event: ClipboardEvent | KeyboardEvent | null) => {
  const selection = $getSelection()
  if (!(event instanceof ClipboardEvent) || !$isRangeSelection(selection)) return
  const nodes = selection.getNodes()
  if (!nodes.some($isCodeBlockNode) && !$getSelectionOnRoot("any")) return
  const lines = new Map<string, string>()
  for (const node of nodes) {
    if ($isElementNode(node) && !node.isEmpty()) continue
    const { __key: key } = $findMatchingParent(node, $isBlockElementNode) ?? node
    const part = $isTextNode(node) ? $sliceSelectedTextNodeContent(selection, node, "clone") : node
    lines.set(key, (lines.get(key) ?? "") + part.getTextContent())
  }
  // After Lexical's own handler, which sets the text too.
  queueMicrotask(() => event.clipboardData?.setData("text/plain", [...lines.values()].join("\n")))
}

const KEYS_TO_START = ["ArrowLeft", "ArrowUp", "Home"]
const KEYS_TO_END = ["ArrowRight", "ArrowDown", "End"]

/** Ends a selection at or next to a code block, where the browser does not move the cursor */
const $leaveSelectionAtBlock = ({ altKey, ctrlKey, key, metaKey, shiftKey }: KeyboardEvent) => {
  const selection = $getSelection()
  const isToStart = KEYS_TO_START.includes(key)
  if (shiftKey || (!isToStart && !KEYS_TO_END.includes(key))) return false
  if (!$isRangeSelection(selection) || selection.isCollapsed()) return false
  const { anchor, focus } = selection
  const [kept, moved] = selection.isBackward() === isToStart ? [focus, anchor] : [anchor, focus]
  const line = kept.getNode().getTopLevelElement()
  const nextBlock = line && $getSiblingOn(line, isToStart ? "above" : "below")
  if (!$isCodeBlockNode(nextBlock) && !$getSelectionOnRoot("any")) return false
  moved.set(kept.key, kept.offset, kept.type)
  // The browser then moves the cursor further for other keys, such as Home.
  return key.startsWith("Arrow") && !altKey && !ctrlKey && !metaKey
}

const ARROW_KEYS = [
  { command: KEY_ARROW_UP_COMMAND, position: "above" },
  { command: KEY_ARROW_LEFT_COMMAND, position: "above" },
  { command: KEY_ARROW_DOWN_COMMAND, position: "below" },
  { command: KEY_ARROW_RIGHT_COMMAND, position: "below" },
] as const

const DELETE_COMMANDS = [DELETE_CHARACTER_COMMAND, DELETE_LINE_COMMAND, DELETE_WORD_COMMAND]

const INSERT_COMMANDS = [
  CONTROLLED_TEXT_INSERTION_COMMAND,
  INSERT_LINE_BREAK_COMMAND,
  INSERT_PARAGRAPH_COMMAND,
  PASTE_COMMAND,
]

const CLIPBOARD_EVENTS = [
  { command: COPY_COMMAND, name: "copy" },
  { command: CUT_COMMAND, name: "cut" },
  { command: PASTE_COMMAND, name: "paste" },
] as const

/** Makes the cursor, selections and keys work at the edges of code blocks, where Lexical has no text */
export const registerCodeBlockCursor = (editor: LexicalEditor) => {
  const register = <Payload>(
    command: LexicalCommand<Payload>,
    $handle: (payload: Payload) => boolean,
  ) => editor.registerCommand(command, $handle, COMMAND_PRIORITY_LOW)

  return mergeRegister(
    ...ARROW_KEYS.map(({ command, position }) =>
      register(command, (event) => $enterAdjacentCodeBlock(editor, event, position)),
    ),
    ...DELETE_COMMANDS.map((command) =>
      register(command, (isBackward) =>
        $deleteTowardsCodeBlock(editor, isBackward ? "above" : "below"),
      ),
    ),
    ...INSERT_COMMANDS.map((command) =>
      register<unknown>(command, () => {
        // Lexical's own insert would move the blocks after the selection into the paragraph.
        $getSelectionOnRoot("any")?.removeText()
        return false
      }),
    ),
    register(KEY_DOWN_COMMAND, (event) => {
      if ($leaveSelectionAtBlock(event)) {
        event.preventDefault()
        return true
      }
      return $moveToDocumentEdge(editor, event) || $typeAtBlock(editor, event)
    }),
    ...[COPY_COMMAND, CUT_COMMAND].map((command) =>
      register(command, (event) => {
        $copyAsLines(event)
        return false
      }),
    ),
    register(FOCUS_COMMAND, () => {
      $showCursor(editor)
      return false
    }),
    register(CLICK_COMMAND, (event) => {
      const selectionAtClick = $getSelection()
      // Lexical is about to clear a selected block, and the browser's cursor with it.
      if (!$isRangeSelection(selectionAtClick)) {
        $showCursor(editor, event)
        return false
      }
      // The browser can change its selection after the click, and then Lexical follows it.
      setTimeout(() =>
        editor.update(() => {
          if (selectionAtClick.is($getSelection())) $showCursor(editor, event)
        }),
      )
      return false
    }),
    editor.registerUpdateListener(({ tags }) => {
      editor.update(() => {
        if (tags.has(HISTORIC_TAG)) $focusSelectedCodeBlock(editor)
        $showCursor(editor)
        $highlightSelectionBetweenBlocks(editor)
      })
    }),
    ...CLIPBOARD_EVENTS.map(({ command, name }) => {
      // When a selection ends at a block, the browser sends these to the page or into the block.
      const forward = (event: ClipboardEvent) => {
        const rootElement = editor.getRootElement()
        if (!rootElement || document.activeElement !== rootElement) return
        const target = event.target as Element
        if (!rootElement.contains(target) || target.closest("[data-lexical-decorator]")) {
          editor.dispatchCommand(command, event)
        }
      }
      // In the capture phase, because a paste removes its own target.
      document.addEventListener(name, forward, true)
      return () => document.removeEventListener(name, forward, true)
    }),
  )
}
