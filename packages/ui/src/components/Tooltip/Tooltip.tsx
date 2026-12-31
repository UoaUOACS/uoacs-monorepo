"use client"

import { type ReactNode, useEffect, useId, useRef, useState } from "react"
import { cn } from "../../utils"
import { type TooltipVariantProps, tooltipVariants } from "./Tooltip.variants"

/**
 * Props for the {@link Tooltip} component
 */
export type TooltipProps = TooltipVariantProps & {
  /**
   * What the tooltip shows. Its text is also the trigger's accessible name.
   */
  content: ReactNode
  /**
   * What the tooltip names, such as an icon. Hidden from screen readers, which read `content`.
   */
  children: ReactNode
  className?: string
}

/**
 * Names an icon or other non-text element with a tooltip above it. Opens on hover, keyboard focus
 * or tap, and closes on Escape or a press elsewhere.
 *
 * @param content The text or elements shown in the tooltip.
 * @param children The element the tooltip names.
 * @param align Lines the tooltip up with the trigger's centre (default), left edge or right edge.
 */
export const Tooltip = ({ content, children, align, className }: TooltipProps) => {
  const contentID = useId()
  const triggerRef = useRef<HTMLSpanElement>(null)
  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const isOpen = isHovered || isFocused
  const { root, positioner, bubble, arrow } = tooltipVariants({ align })

  useEffect(() => {
    if (!isOpen) return
    const close = () => {
      setIsHovered(false)
      setIsFocused(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close()
    }
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !triggerRef.current?.contains(event.target)) close()
    }
    document.addEventListener("keydown", onKeyDown)
    document.addEventListener("pointerdown", onPointerDown)
    return () => {
      document.removeEventListener("keydown", onKeyDown)
      document.removeEventListener("pointerdown", onPointerDown)
    }
  }, [isOpen])

  return (
    <span
      aria-labelledby={contentID}
      className={cn(root(), className)}
      onBlur={() => setIsFocused(false)}
      onFocus={() => setIsFocused(true)}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={(event) => {
        setIsHovered(false)
        // A mouse click also focuses the trigger, but a tap should keep it open
        if (event.pointerType === "mouse") setIsFocused(false)
      }}
      onPointerUp={(event) => {
        // iOS does not focus the trigger on tap, so open it here
        if (event.pointerType === "touch") setIsFocused(true)
      }}
      ref={triggerRef}
      role="img"
      // biome-ignore lint/a11y/noNoninteractiveTabindex: focus is how keyboard users open a tooltip
      tabIndex={0}
    >
      {children}
      {/* Hidden from screen readers, which already read it as the trigger's name */}
      <span
        aria-hidden="true"
        className={positioner()}
        data-open={isOpen || undefined}
        id={contentID}
      >
        <span className={bubble()}>{content}</span>
      </span>
      <span aria-hidden="true" className={arrow()} data-open={isOpen || undefined} />
    </span>
  )
}
