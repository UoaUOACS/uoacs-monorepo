"use client"

import { type ReactNode, useEffect, useState } from "react"
import { cn } from "../../utils"
import { type TooltipVariantProps, tooltipVariants } from "./Tooltip.variants"

/**
 * Props for the {@link Tooltip} component
 */
export type TooltipProps = TooltipVariantProps & {
  /**
   * The text shown in the tooltip, which is also the trigger's accessible name
   */
  content: string
  /**
   * What the tooltip names, such as an icon. Hidden from screen readers, which read `content`.
   */
  children: ReactNode
  className?: string
}

/**
 * Names an icon or other non-text element with a short label that shows above it on hover or
 * keyboard focus. The trigger can be focused, so keyboard users can open it too, and a tap opens it
 * on touch screens. Escape closes it, and the pointer can move onto it without it closing.
 *
 * @param content The label shown in the tooltip.
 * @param children The element the tooltip names.
 * @param align Lines the tooltip up with the trigger's centre (default), left edge or right edge.
 */
export const Tooltip = ({ content, children, align, className }: TooltipProps) => {
  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const isOpen = isHovered || isFocused
  const { root, positioner, bubble, arrow } = tooltipVariants({ align })

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setIsHovered(false)
      setIsFocused(false)
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [isOpen])

  return (
    // An image named by the label, as the trigger is a non-text element such as an icon. Focusable
    // so keyboard users can open the tooltip, and a tap focuses it on touch screens.
    <span
      aria-label={content}
      className={cn(root(), className)}
      onBlur={() => setIsFocused(false)}
      onFocus={() => setIsFocused(true)}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      role="img"
      // biome-ignore lint/a11y/noNoninteractiveTabindex: focus is how keyboard users open a tooltip
      tabIndex={0}
    >
      {children}
      {/* Hidden from screen readers, which already read the label as the trigger's name */}
      <span aria-hidden="true" className={positioner()} data-open={isOpen || undefined}>
        <span className={bubble()}>{content}</span>
      </span>
      <span aria-hidden="true" className={arrow()} data-open={isOpen || undefined} />
    </span>
  )
}
