"use client"

import { AnimatePresence, motion, stagger, useReducedMotion } from "motion/react"
import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react"
import { cn } from "../../utils"
import {
  type DropdownAlign,
  type DropdownSide,
  type DropdownSurface,
  dropdownSheetVariants,
} from "./Dropdown.variants"

const VIEWPORT_MARGIN = 12
// Matches Tailwind's `mt-1.5` / `mb-1.5` (6px) gap between trigger and sheet
const SHEET_OFFSET = 6

/**
 * Expo-out curve for crisp, zero-overshoot entry motion.
 */
export const SHEET_ENTER_EASE = [0.16, 1, 0.3, 1] as const

/**
 * Accelerate-out curve for fast, decisive dismissal.
 */
export const SHEET_EXIT_EASE = [0.4, 0, 1, 1] as const

const DropdownSheetSideContext = createContext<DropdownSide>("bottom")

/**
 * Exposes the resolved side (`"bottom"` or `"top"`) to items inside a {@link DropdownSheet}.
 */
export function useDropdownSheetSide() {
  return useContext(DropdownSheetSideContext)
}

interface ResolvedPlacement {
  side: DropdownSide
  align: DropdownAlign
  /**
   * Viewport-clamped max-height when the sheet would otherwise overflow the available space.
   * `undefined` when the sheet's natural or CSS max-height already fits.
   */
  maxHeight?: number
}

export interface DropdownSheetProps {
  isOpen: boolean
  anchorRef: RefObject<HTMLElement | null>
  align?: DropdownAlign
  surface?: DropdownSurface
  id?: string
  role?: "menu" | "listbox"
  "aria-labelledby"?: string
  /**
   * Called after the exit animation finishes so callers can lower container stacking contexts.
   */
  onExitComplete?: () => void
  className?: string
  children: ReactNode
}

/**
 * Shared animated popover sheet for {@link Dropdown}, {@link Select}, and {@link MultiSelect}.
 * Measures viewport space before paint so flipped sheets enter from the correct direction,
 * constrains height only when needed to stay on screen, disables interaction during exit, and
 * honors `prefers-reduced-motion`.
 */
export const DropdownSheet = ({
  isOpen,
  anchorRef,
  align = "end",
  surface = "panel",
  id,
  role,
  "aria-labelledby": ariaLabelledBy,
  onExitComplete,
  className,
  children,
}: DropdownSheetProps) => {
  const prefersReducedMotion = useReducedMotion()
  const sheetRef = useRef<HTMLDivElement>(null)
  const [placement, setPlacement] = useState<ResolvedPlacement | null>(null)

  const measure = useEffectEvent((targetAlign: DropdownAlign) => {
    const anchor = anchorRef.current
    const sheet = sheetRef.current
    if (!anchor || !sheet) return

    const { scrollTop } = sheet
    // Clear any prior inline clamp before reading natural/CSS-capped layout dimensions
    sheet.style.maxHeight = ""
    const sheetHeight = sheet.offsetHeight
    const sheetWidth = sheet.offsetWidth

    const anchorRect = anchor.getBoundingClientRect()
    const spaceBelow = Math.max(
      0,
      window.innerHeight - anchorRect.bottom - VIEWPORT_MARGIN - SHEET_OFFSET,
    )
    const spaceAbove = Math.max(0, anchorRect.top - VIEWPORT_MARGIN - SHEET_OFFSET)
    const side: DropdownSide =
      spaceBelow < sheetHeight && spaceAbove > spaceBelow ? "top" : "bottom"

    const availableSpace = Math.max(120, Math.floor(side === "top" ? spaceAbove : spaceBelow))
    const maxHeight = sheetHeight > availableSpace ? availableSpace : undefined
    // Applied here too, because the popover scrolls to the selected item before the next render
    sheet.style.maxHeight = maxHeight ? `${maxHeight}px` : ""
    // Without the clamp, the sheet can scroll less far
    sheet.scrollTop = scrollTop

    let resolvedAlign: DropdownAlign = targetAlign
    if (
      targetAlign === "start" &&
      anchorRect.left + sheetWidth > window.innerWidth - VIEWPORT_MARGIN &&
      anchorRect.right - sheetWidth >= VIEWPORT_MARGIN
    ) {
      resolvedAlign = "end"
    } else if (
      targetAlign === "end" &&
      anchorRect.right - sheetWidth < VIEWPORT_MARGIN &&
      anchorRect.left + sheetWidth <= window.innerWidth - VIEWPORT_MARGIN
    ) {
      resolvedAlign = "start"
    } else if (targetAlign === "center") {
      const center = anchorRect.left + anchorRect.width / 2
      if (center - sheetWidth / 2 < VIEWPORT_MARGIN) resolvedAlign = "start"
      else if (center + sheetWidth / 2 > window.innerWidth - VIEWPORT_MARGIN) resolvedAlign = "end"
    }

    setPlacement((prev) =>
      prev && prev.side === side && prev.align === resolvedAlign && prev.maxHeight === maxHeight
        ? prev
        : { side, align: resolvedAlign, maxHeight },
    )
  })

  // Measure synchronously before paint so the entry keyframes use the true resolved side & origin
  useLayoutEffect(() => {
    if (!isOpen) return
    measure(align)
  }, [isOpen, align])

  useEffect(() => {
    if (!isOpen) return
    const onResize = () => measure(align)
    window.addEventListener("resize", onResize, { passive: true })

    const anchor = anchorRef.current
    const observer =
      anchor && typeof ResizeObserver !== "undefined" ? new ResizeObserver(onResize) : null
    if (anchor && observer) observer.observe(anchor)

    return () => {
      window.removeEventListener("resize", onResize)
      observer?.disconnect()
    }
  }, [isOpen, align, anchorRef])

  const side = placement?.side ?? "bottom"
  const resolvedAlign = placement?.align ?? align
  const enterY = prefersReducedMotion ? 0 : side === "bottom" ? -6 : 6
  const exitY = prefersReducedMotion ? 0 : side === "bottom" ? -4 : 4
  const enterScale = prefersReducedMotion ? 1 : 0.96
  const exitScale = prefersReducedMotion ? 1 : 0.97

  // Floating menus delegate opacity/glide to each pill item to avoid double-fading; panel sheets
  // animate as one cohesive surface with keyframes anchored to the measured side.
  const variants =
    surface === "floating"
      ? {
          hidden: { opacity: 0 },
          open: {
            opacity: 1,
            transition: {
              duration: 0.01,
              ...(prefersReducedMotion ? {} : { delayChildren: stagger(0.025) }),
            },
          },
          exit: {
            opacity: 0,
            pointerEvents: "none" as const,
            transition: {
              duration: prefersReducedMotion ? 0.06 : 0.11,
              ease: SHEET_EXIT_EASE,
            },
          },
        }
      : {
          hidden: { opacity: 0 },
          open: {
            opacity: [0, 1],
            scale: [enterScale, 1],
            y: [enterY, 0],
            transition: {
              duration: prefersReducedMotion ? 0.08 : 0.16,
              ease: SHEET_ENTER_EASE,
            },
          },
          exit: {
            opacity: 0,
            scale: exitScale,
            y: exitY,
            pointerEvents: "none" as const,
            transition: {
              duration: prefersReducedMotion ? 0.06 : 0.11,
              ease: SHEET_EXIT_EASE,
            },
          },
        }

  const sheetClassName = cn(
    dropdownSheetVariants({ surface, side, align: resolvedAlign }),
    className,
  )

  return (
    <AnimatePresence
      onExitComplete={() => {
        setPlacement(null)
        onExitComplete?.()
      }}
    >
      {isOpen && (
        <DropdownSheetSideContext.Provider value={side}>
          <motion.div
            animate={placement ? "open" : "hidden"}
            aria-labelledby={ariaLabelledBy}
            className={sheetClassName}
            exit="exit"
            id={id}
            initial="hidden"
            ref={sheetRef}
            role={role}
            style={
              surface === "panel" && placement?.maxHeight
                ? { maxHeight: `${placement.maxHeight}px` }
                : undefined
            }
            variants={variants}
          >
            {children}
          </motion.div>
        </DropdownSheetSideContext.Provider>
      )}
    </AnimatePresence>
  )
}
