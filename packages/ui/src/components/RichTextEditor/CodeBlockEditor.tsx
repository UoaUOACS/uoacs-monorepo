"use client"

import { PlusIcon, TrashIcon } from "@heroicons/react/24/outline"
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext"
import { useLexicalEditable } from "@lexical/react/useLexicalEditable"
import { CODE_LANGUAGE_LIST, findCodeLanguage, getCodeLabel } from "@uoacs/shared"
import { REDO_COMMAND, UNDO_COMMAND } from "lexical"
import { type KeyboardEvent, useEffect, useId, useLayoutEffect, useRef, useState } from "react"
import EditorExport from "react-simple-code-editor"
import { cn } from "../../utils"
import { Button } from "../Button/Button"
import { Dropdown } from "../Dropdown/Dropdown"
import type { CodeBlockFields, LinePosition } from "./CodeBlockNode"

// The same import as LazyHighlightedCode, so the editor and the preview share one chunk.
const loadHighlighter = () => import("./HighlightedCode")

// CommonJS only: Vite gives the whole `exports` object as the default import.
const Editor =
  (EditorExport as unknown as { default?: typeof EditorExport }).default ?? EditorExport

// Lexical handles these at its root as edits to its own text, so they must not reach it.
const EVENTS_KEPT_FROM_LEXICAL = [
  "beforeinput",
  "compositionend",
  "compositionstart",
  "copy",
  "cut",
  "dragend",
  "dragover",
  "dragstart",
  "drop",
  "input",
  "keydown",
  "paste",
]

// The default delay of Lexical's HistoryPlugin.
const UNDO_MERGE_WINDOW_MS = 1000

const getHistoryCommand = (event: KeyboardEvent) => {
  if (!(event.metaKey || event.ctrlKey) || event.altKey) return null
  const key = event.key.toLowerCase()
  if (key === "z") return event.shiftKey ? REDO_COMMAND : UNDO_COMMAND
  if (key === "y" && !event.shiftKey) return REDO_COMMAND
  return null
}

/** The side an arrow key leaves the code by, or null if the cursor stays in the code */
const getArrowExit = (event: KeyboardEvent): LinePosition | null => {
  const { altKey, ctrlKey, key, metaKey, shiftKey, target } = event
  if (altKey || ctrlKey || metaKey || shiftKey) return null
  if (!(target instanceof HTMLTextAreaElement)) return null
  const { selectionEnd, selectionStart, value } = target
  if (selectionStart !== selectionEnd) return null
  if (key === "ArrowUp" && !value.slice(0, selectionStart).includes("\n")) return "above"
  if (key === "ArrowDown" && !value.slice(selectionEnd).includes("\n")) return "below"
  if (key === "ArrowLeft" && selectionStart === 0) return "above"
  if (key === "ArrowRight" && selectionEnd === value.length) return "below"
  return null
}

/** The offset in `next` just after the text that differs from `previous` */
const getChangeEnd = (previous: string, next: string) => {
  const shorterLength = Math.min(previous.length, next.length)
  let start = 0
  while (start < shorterLength && previous[start] === next[start]) start++
  let sameAtEnd = 0
  while (
    sameAtEnd < shorterLength - start &&
    previous.at(-1 - sameAtEnd) === next.at(-1 - sameAtEnd)
  ) {
    sameAtEnd++
  }
  return next.length - sameAtEnd
}

/** Scrolls to the cursor. A textarea cannot give its position, so this measures a copy of the text. */
const scrollToCursor = (textArea: HTMLTextAreaElement) => {
  const textBeforeCursor = document.createElement("div")
  textBeforeCursor.className = "invisible absolute top-0 left-0 px-3 py-2 whitespace-pre"
  const cursor = document.createElement("span")
  textBeforeCursor.append(textArea.value.slice(0, textArea.selectionEnd), cursor)
  textArea.after(textBeforeCursor)
  cursor.scrollIntoView({ block: "nearest", inline: "nearest" })
  textBeforeCursor.remove()
}

export const CodeBlockEditor = ({
  autoFocus,
  fields,
  onChange,
  onExit,
  onFocus,
  onInsertLine,
  onRemove,
  onRemoveEmpty,
}: {
  autoFocus: boolean
  fields: CodeBlockFields
  onChange: (
    fields: Partial<CodeBlockFields>,
    options?: { mergeWithPreviousUndoStep?: boolean },
  ) => void
  /** Moves the cursor to the text or code next to the block */
  onExit: (position: LinePosition, options: { addLineIfNone: boolean }) => void
  /** Selects the block so the toolbar acts on it */
  onFocus: () => void
  /** Moves the cursor to an empty line next to the block */
  onInsertLine: (position: LinePosition) => void
  onRemove: () => void
  /** Removes the block and moves the cursor to an empty line in its place */
  onRemoveEmpty: () => void
}) => {
  const [editor] = useLexicalComposerContext()
  const isEditable = useLexicalEditable()
  const language = findCodeLanguage(fields.language)
  const languageLabel = language?.label ?? fields.language
  const codeLabel = getCodeLabel(fields.language)
  const containerRef = useRef<HTMLFieldSetElement>(null)
  const codeEndRef = useRef<HTMLDivElement>(null)
  const codeId = useId()
  const keyboardHintId = useId()

  const lastCodeEdit = useRef({ code: fields.code, time: 0 })

  // Lexical's Suspense fallback for decorators is empty, so show plain code instead of suspending.
  const [highlighter, setHighlighter] = useState<typeof import("./HighlightedCode") | null>(null)
  useEffect(() => {
    loadHighlighter()
      .then(setHighlighter)
      .catch((error) => console.error("CodeBlockEditor: the highlighter failed to load", error))
  }, [])

  // Local copy, because the node's fields update only after Lexical commits.
  const [edit, setEdit] = useState<{ code: string; cursorToRestore?: number }>({
    code: fields.code,
  })
  const { code } = edit
  const [lastFieldsCode, setLastFieldsCode] = useState(fields.code)
  // Outside changes, such as undo, replace the local copy.
  if (fields.code !== lastFieldsCode) {
    setLastFieldsCode(fields.code)
    if (fields.code !== code) {
      setEdit({ code: fields.code, cursorToRestore: getChangeEnd(code, fields.code) })
    }
  }

  useLayoutEffect(() => {
    const textArea = document.getElementById(codeId)
    if (!(textArea instanceof HTMLTextAreaElement) || textArea !== document.activeElement) return
    // A value set from outside moves the cursor to the end of the code.
    const { cursorToRestore } = edit
    if (cursorToRestore !== undefined) textArea.setSelectionRange(cursorToRestore, cursorToRestore)
    scrollToCursor(textArea)
  }, [codeId, edit])

  // React listens on this element, so stopping events here still lets React handle them.
  useEffect(() => {
    const blockElement = containerRef.current?.parentElement
    if (!blockElement) return
    const stop = (event: Event) => {
      // An Escape with nothing to close or leave here goes on, so the page can use it.
      if ("key" in event && event.key === "Escape" && !event.defaultPrevented) return
      event.stopPropagation()
    }
    for (const name of EVENTS_KEPT_FROM_LEXICAL) blockElement.addEventListener(name, stop)
    return () => {
      for (const name of EVENTS_KEPT_FROM_LEXICAL) blockElement.removeEventListener(name, stop)
    }
  }, [])

  useEffect(() => {
    if (autoFocus) document.getElementById(codeId)?.focus()
  }, [autoFocus, codeId])

  // The editor does not pass aria attributes to its textarea.
  useEffect(() => {
    const textArea = document.getElementById(codeId)
    if (isEditable) textArea?.setAttribute("aria-describedby", keyboardHintId)
    else textArea?.removeAttribute("aria-describedby")
  }, [codeId, isEditable, keyboardHintId])

  return (
    <fieldset
      aria-label={`${codeLabel} block`}
      // The margins make room for the buttons that add text before a first block or after a last one.
      // The ring colour is separate because Firefox drops a declaration that contains it.
      className="relative min-w-0 rounded-lg border border-gray-300 bg-gray-100 has-[textarea:focus-visible]:[outline:auto_1px] has-[textarea:focus-visible]:[outline-color:-webkit-focus-ring-color] [[contenteditable=true]>:first-child>&]:mt-4 [[contenteditable=true]>:last-child>&]:mb-4"
      data-slot="code-block"
      onFocus={onFocus}
      // In the capture phase, so it runs before the editor's own key edits.
      onKeyDownCapture={(event) => {
        // The editor edits the code on some keys even when it is read-only, or the keys are for an input method.
        if (!isEditable || event.nativeEvent.isComposing) {
          event.stopPropagation()
          return
        }
        // Use Lexical's history so there is one undo stack.
        const command = getHistoryCommand(event)
        if (!command) return
        event.preventDefault()
        // The command can remove the block and its listeners, and then Lexical would run the key too.
        event.stopPropagation()
        editor.dispatchCommand(command, undefined)
      }}
      onMouseDown={(event) => {
        if (!isEditable) return
        const codeBox = document.getElementById(codeId)
        // Shift extends the selection of the text into the code box, and then neither has a cursor.
        const extendsText = event.shiftKey && document.activeElement !== codeBox
        const control = (event.target as Element).closest("button, textarea")
        if (control && !(control === codeBox && extendsText)) return
        // A press on the bar or the border would focus the text editor, with no cursor in it.
        event.preventDefault()
        codeBox?.focus({ preventScroll: true })
      }}
      ref={containerRef}
    >
      {isEditable && (
        <>
          <InsertLineButton
            // Shows only when the block above is a code block. It covers the gap and a little of each block.
            className="-top-4.75 [[data-lexical-decorator]+[data-lexical-decorator]_&]:flex"
            label="Add text between code blocks"
            onClick={() => onInsertLine("above")}
          />
          <InsertLineButton
            className="bottom-full [:first-child>fieldset>&]:flex"
            label="Add text above code block"
            onClick={() => onInsertLine("above")}
          />
        </>
      )}
      <div className="flex items-center justify-between gap-2 border-b border-gray-300 p-1">
        <Dropdown
          align="start"
          aria-label={`Language: ${languageLabel}`}
          className="h-8 px-2 text-sm md:h-8"
          disabled={!isEditable}
          label={languageLabel}
          menuClassName="max-h-64"
          options={CODE_LANGUAGE_LIST.map(({ id, label }) => ({
            active: id === fields.language,
            label,
            onClick: () => onChange({ language: id }),
          }))}
          theme="ghost"
        />
        {isEditable && (
          <Button
            aria-label="Remove code block"
            className="h-8 px-1 md:h-8"
            onClick={onRemove}
            theme="ghost"
            title="Remove code block"
          >
            <TrashIcon aria-hidden="true" className="h-5 w-5" />
          </Button>
        )}
      </div>
      <label className="sr-only" htmlFor={codeId}>
        {codeLabel}
      </label>
      <div className="scroll-px-3 overflow-x-auto">
        <Editor
          // As wide as its longest line, so the textarea and the colours scroll together.
          className="min-h-20 w-max min-w-full font-mono text-sm"
          // The editor adds a trailing <br> only to string output, and an empty last line needs one.
          highlight={(value) => (
            <>
              {highlighter ? highlighter.highlightCode(value, fields.language) : value}
              <br />
            </>
          )}
          insertSpaces
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault()
              onInsertLine(event.shiftKey ? "above" : "below")
              return
            }
            if (event.key === "Backspace" && code === "") {
              event.preventDefault()
              // This removes the block too, so Lexical must not get the key.
              event.stopPropagation()
              onRemoveEmpty()
              return
            }
            if (event.key === "Escape") {
              event.preventDefault()
              codeEndRef.current?.focus()
              return
            }
            const exit = getArrowExit(event)
            if (!exit) return
            event.preventDefault()
            const isVertical = event.key === "ArrowUp" || event.key === "ArrowDown"
            onExit(exit, { addLineIfNone: isVertical })
          }}
          onValueChange={(nextCode) => {
            const now = Date.now()
            const previous = lastCodeEdit.current
            // Quick successive edits are one undo step.
            const mergeWithPreviousUndoStep =
              previous.code === fields.code && now - previous.time < UNDO_MERGE_WINDOW_MS
            lastCodeEdit.current = { code: nextCode, time: now }
            setEdit({ code: nextCode })
            onChange({ code: nextCode }, { mergeWithPreviousUndoStep })
          }}
          padding={{ bottom: 8, left: 12, right: 12, top: 8 }}
          preClassName="whitespace-pre!"
          readOnly={!isEditable}
          tabSize={language?.indentWidth ?? 2}
          textareaClassName="whitespace-pre! outline-none"
          textareaId={codeId}
          value={code}
        />
      </div>
      {isEditable && (
        <>
          <span className="sr-only" id={keyboardHintId}>
            Tab inserts an indent. To leave the code, press Escape and then Tab, or press Up on the
            first line or Down on the last line. To add text below the block, press Control or
            Command and Enter. Add Shift for text above.
          </span>
          {/* Takes focus on Escape. It is after the code, so Tab moves on from the block. */}
          <div
            className="pointer-events-none absolute -inset-1 rounded-xl"
            ref={codeEndRef}
            tabIndex={-1}
          >
            <span className="sr-only">End of {codeLabel}</span>
          </div>
          <InsertLineButton
            className="top-full [:last-child>fieldset>&]:flex"
            label="Add text below code block"
            onClick={() => onInsertLine("below")}
          />
        </>
      )}
    </fieldset>
  )
}

const InsertLineButton = ({
  className,
  label,
  onClick,
}: {
  className: string
  label: string
  onClick: () => void
}) => (
  <button
    aria-label={label}
    className={cn(
      "group/gap absolute inset-x-0 z-10 hidden h-6 cursor-pointer items-center outline-none",
      className,
    )}
    onClick={onClick}
    type="button"
  >
    <span className="flex w-full items-center opacity-0 transition-opacity group-hover/gap:opacity-100 group-focus-visible/gap:opacity-100 pointer-coarse:opacity-100">
      <span className="h-0.5 flex-1 rounded-full bg-gray-500" />
      <PlusIcon aria-hidden="true" className="size-4 rounded-full bg-gray-500 p-0.5 text-white" />
      <span className="h-0.5 flex-1 rounded-full bg-gray-500" />
    </span>
  </button>
)
