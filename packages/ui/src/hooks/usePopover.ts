"use client"

import {
  type KeyboardEvent,
  type MouseEvent,
  type RefObject,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react"

export type PopoverFocusTarget = "first" | "last" | "selected"

export interface UsePopoverOptions {
  disabled?: boolean
  keepFocus?: boolean
  /**
   * Which item to focus when keyboard activation or ArrowDown opens a closed trigger.
   * Defaults to `"first"`. With `"selected"`, a pointer open also scrolls to that item.
   */
  openFocusTarget?: PopoverFocusTarget
  /**
   * Optional focusable element below the item list (e.g. MultiSelect's custom text input)
   * that participates in ArrowDown / ArrowUp navigation across the list boundaries.
   */
  trailingFocusRef?: RefObject<HTMLElement | null>
}

const TYPEAHEAD_RESET_MS = 500
const SELECTED_SELECTOR = '[aria-selected="true"], [aria-checked="true"]'

const isEnabledItem = (el: HTMLElement | null): el is HTMLElement => {
  if (!el) return false
  if (el instanceof HTMLButtonElement && el.disabled) return false
  if (el.getAttribute("aria-disabled") === "true") return false
  return true
}

const isEditableTarget = (target: EventTarget | null) =>
  target instanceof HTMLInputElement ||
  target instanceof HTMLTextAreaElement ||
  (target instanceof HTMLElement && target.isContentEditable)

const focusAndReveal = (el: HTMLElement | null | undefined) => {
  if (!el) return
  el.focus({ preventScroll: true })
  el.scrollIntoView({ block: "nearest" })
}

/**
 * Shared state, dismissal, focus management, and WAI-ARIA keyboard navigation for
 * {@link Dropdown}, {@link Select}, and {@link MultiSelect}.
 */
export function usePopover({
  disabled = false,
  keepFocus = false,
  openFocusTarget = "first",
  trailingFocusRef,
}: UsePopoverOptions = {}) {
  const [isOpen, setIsOpen] = useState(false)
  const [isRaised, setIsRaised] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const itemRefs = useRef<(HTMLElement | null)[]>([])
  const pendingFocusRef = useRef<PopoverFocusTarget | null>(null)
  const typeaheadQuery = useRef("")
  const typeaheadTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const open = isOpen && !disabled

  const openPopover = (target: PopoverFocusTarget | null) => {
    if (disabled) return
    pendingFocusRef.current = target
    setIsRaised(true)
    setIsOpen(true)
  }

  const close = () => setIsOpen(false)
  const onExitComplete = () => setIsRaised(false)

  useEffect(() => {
    if (disabled) setIsOpen(false)
  }, [disabled])

  useEffect(
    () => () => {
      if (typeaheadTimer.current) clearTimeout(typeaheadTimer.current)
    },
    [],
  )

  // Close on outside pointer/focus or Escape anywhere (including keepFocus toolbars)
  useEffect(() => {
    if (!open) return

    const isOutside = (target: EventTarget | null) =>
      !containerRef.current || !(target instanceof Node) || !containerRef.current.contains(target)

    const onPointerDown = (event: PointerEvent) => {
      if (isOutside(event.target)) setIsOpen(false)
    }

    const onFocusIn = (event: FocusEvent) => {
      if (isOutside(event.target)) setIsOpen(false)
    }

    const onDocumentKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return
      event.preventDefault()
      const focusWasInside = Boolean(containerRef.current?.contains(document.activeElement))
      setIsOpen(false)
      if (focusWasInside) {
        triggerRef.current?.focus({ preventScroll: true })
      }
    }

    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("focusin", onFocusIn)
    // Capture, because a rich text code block stops keydown from bubbling to the document
    document.addEventListener("keydown", onDocumentKeyDown, true)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("focusin", onFocusIn)
      document.removeEventListener("keydown", onDocumentKeyDown, true)
    }
  }, [open])

  // Move focus into the menu on keyboard opens; keep focus on the trigger on pointer opens
  const focusOnOpen = useEffectEvent(() => {
    const target = pendingFocusRef.current
    pendingFocusRef.current = null

    if (!target) {
      if (openFocusTarget === "selected") {
        const selected = itemRefs.current.find((el) => el?.matches(SELECTED_SELECTOR))
        selected?.scrollIntoView({ block: "nearest" })
      }
      if (!keepFocus) triggerRef.current?.focus({ preventScroll: true })
      return
    }

    const enabled = itemRefs.current.filter(isEnabledItem)
    const trailing = trailingFocusRef?.current ?? null

    if (target === "last") {
      focusAndReveal(trailing ?? enabled.at(-1))
      return
    }

    if (enabled.length === 0) {
      focusAndReveal(trailing)
      return
    }

    if (target === "selected") {
      const selected = enabled.find((el) => el.matches(SELECTED_SELECTOR))
      focusAndReveal(selected ?? enabled[0])
      return
    }

    focusAndReveal(enabled[0])
  })

  useEffect(() => {
    if (!open) return
    focusOnOpen()
  }, [open])

  const onTriggerClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (disabled) return
    if (open) {
      close()
      return
    }
    // Keyboard activation (Enter / Space) fires a click with detail === 0
    openPopover(event.detail === 0 ? openFocusTarget : null)
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (!open) {
      if (document.activeElement !== triggerRef.current) return
      if (e.key === "ArrowDown") {
        e.preventDefault()
        openPopover(openFocusTarget)
      } else if (e.key === "ArrowUp") {
        e.preventDefault()
        openPopover("last")
      }
      return
    }

    const items = itemRefs.current.filter(isEnabledItem)
    const trailing = trailingFocusRef?.current ?? null

    // Allow ArrowUp / ArrowDown to step out of an embedded input without interfering with text editing
    if (trailing && document.activeElement === trailing) {
      if (e.key === "ArrowUp" && items.length > 0) {
        e.preventDefault()
        focusAndReveal(items.at(-1))
      } else if (e.key === "ArrowDown" && items.length > 0) {
        e.preventDefault()
        focusAndReveal(items[0])
      }
      return
    }

    if (isEditableTarget(e.target)) return

    const cycle = trailing ? [...items, trailing] : items
    if (cycle.length === 0) return

    const activeEl = document.activeElement as HTMLElement
    const cycleIndex = cycle.indexOf(activeEl)
    if (cycleIndex === -1 && activeEl !== triggerRef.current) return

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault()
        focusAndReveal(cycle[cycleIndex === -1 ? 0 : (cycleIndex + 1) % cycle.length])
        return
      case "ArrowUp":
        e.preventDefault()
        focusAndReveal(
          cycle[
            cycleIndex === -1 ? cycle.length - 1 : (cycleIndex - 1 + cycle.length) % cycle.length
          ],
        )
        return
      case "Home":
        if (items.length > 0) {
          e.preventDefault()
          focusAndReveal(items[0])
        }
        return
      case "End":
        if (items.length > 0) {
          e.preventDefault()
          focusAndReveal(items.at(-1))
        }
        return
      default:
        break
    }

    if (items.length === 0) return

    // Allow space mid-query for multi-word labels (e.g. "Move down"), while preserving Space activation
    const isTypeaheadChar =
      e.key.length === 1 &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      (e.key !== " " || typeaheadQuery.current.length > 0)

    if (isTypeaheadChar) {
      const char = e.key.toLowerCase()
      const nextQuery = typeaheadQuery.current + char
      typeaheadQuery.current = nextQuery

      if (typeaheadTimer.current) clearTimeout(typeaheadTimer.current)
      typeaheadTimer.current = setTimeout(() => {
        typeaheadQuery.current = ""
      }, TYPEAHEAD_RESET_MS)

      const itemIndex = items.indexOf(activeEl)
      const isRepeatedChar = nextQuery.length > 1 && nextQuery.split("").every((c) => c === char)
      const searchFrom = (start: number, query: string) => {
        for (let offset = 0; offset < items.length; offset++) {
          const item = items[(start + offset) % items.length]
          if (item.textContent?.trim().toLowerCase().startsWith(query)) return item
        }
        return null
      }

      const nextIndex = itemIndex === -1 ? 0 : (itemIndex + 1) % items.length
      const currentOrZero = itemIndex === -1 ? 0 : itemIndex

      const match = isRepeatedChar
        ? searchFrom(nextIndex, char)
        : nextQuery.length > 1
          ? (searchFrom(currentOrZero, nextQuery) ?? searchFrom(nextIndex, char))
          : searchFrom(nextIndex, char)

      // Block Space even with no match, or it activates the focused item mid-query
      if (match || e.key === " ") e.preventDefault()
      if (match) focusAndReveal(match)
    }
  }

  return {
    open,
    isRaised,
    containerRef,
    triggerRef,
    itemRefs,
    close,
    onExitComplete,
    onTriggerClick,
    onKeyDown,
  }
}
