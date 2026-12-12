"use client"

import { ChevronDownIcon } from "@heroicons/react/20/solid"
import { motion, useReducedMotion } from "motion/react"
import { type ReactNode, useId } from "react"
import { usePopover } from "../../hooks/usePopover"
import { cn } from "../../utils"
import { Button } from "../Button/Button"
import type { ButtonVariantProps } from "../Button/variants"
import {
  type DropdownAlign,
  type DropdownOptionTone,
  type DropdownSurface,
  dropdownTriggerVariants,
} from "./Dropdown.variants"
import { type DropdownOption, DropdownOptionItem } from "./DropdownOption"
import {
  DropdownSheet,
  SHEET_ENTER_EASE,
  SHEET_EXIT_EASE,
  useDropdownSheetSide,
} from "./DropdownSheet"

export type { DropdownAlign, DropdownOption, DropdownOptionTone, DropdownSurface }

/**
 * Props for the {@link Dropdown} component.
 */
export interface DropdownProps extends ButtonVariantProps {
  /**
   * Content shown inside the trigger button.
   */
  label: ReactNode
  /**
   * Menu items displayed when the dropdown is open.
   */
  options: DropdownOption[]
  /**
   * Visual style of the dropdown sheet:
   * - `"panel"` (default): elevated card menu with full-width rows.
   * - `"floating"`: transparent container showing each option as a standalone floating button
   *   (useful in navbars or over imagery).
   */
  surface?: DropdownSurface
  /**
   * Horizontal alignment of the dropdown sheet relative to the trigger. Defaults to `"end"`.
   */
  align?: DropdownAlign
  /**
   * Trailing indicator icon on the trigger button:
   * - omitted / `true`: animated chevron that rotates when open (default).
   * - `false`: hides the trailing icon (useful for icon-only triggers).
   * - `ReactNode`: renders a custom trailing icon.
   */
  indicator?: boolean | ReactNode
  /**
   * Accessible name for the trigger button when `label` is icon-only.
   */
  "aria-label"?: string
  /**
   * Disables the trigger button and prevents the menu from opening.
   */
  disabled?: boolean
  /**
   * Keeps focus where it is on pointer clicks (e.g. inside a rich-text toolbar), while still
   * supporting keyboard navigation when tabbed to.
   */
  keepFocus?: boolean
  /**
   * Additional class names for the trigger button.
   */
  className?: string
  /**
   * Additional class names for the outer wrapper element (e.g. responsive visibility like `hidden lg:inline-flex`).
   */
  containerClassName?: string
  /**
   * Additional class names for the dropdown sheet container (e.g. width or max-height).
   */
  menuClassName?: string
  /**
   * @deprecated Use `menuClassName` and `align` instead. Removed once consumers migrate.
   */
  popoverClassName?: string
  /**
   * @deprecated Use `indicator` and `className` instead. Removed once consumers migrate.
   */
  trigger?: false | { triggerClassName?: string; triggerIcon?: ReactNode }
  /**
   * @deprecated Animations are now crisp by default. Removed once consumers migrate.
   */
  fast?: boolean
}

const FloatingMenuItem = ({ children }: { children: ReactNode }) => {
  const prefersReducedMotion = useReducedMotion()
  const side = useDropdownSheetSide()
  const enterY = prefersReducedMotion ? 0 : side === "bottom" ? -4 : 4
  const exitY = prefersReducedMotion ? 0 : side === "bottom" ? -3 : 3

  return (
    <motion.div
      className="flex flex-col"
      role="none"
      variants={{
        hidden: { opacity: 0 },
        open: {
          opacity: [0, 1],
          y: [enterY, 0],
          transition: { duration: prefersReducedMotion ? 0.08 : 0.14, ease: SHEET_ENTER_EASE },
        },
        exit: {
          opacity: 0,
          y: exitY,
          transition: { duration: prefersReducedMotion ? 0.06 : 0.1, ease: SHEET_EXIT_EASE },
        },
      }}
    >
      {children}
    </motion.div>
  )
}

/**
 * A Dropdown menu component with a trigger button, animated sheet, viewport-aware positioning,
 * and WAI-ARIA keyboard navigation.
 */
export const Dropdown = ({
  label,
  options,
  surface = "panel",
  align = "end",
  indicator,
  "aria-label": ariaLabel,
  disabled = false,
  keepFocus = false,
  className,
  containerClassName,
  menuClassName,
  popoverClassName,
  trigger,
  fast: _fast,
  theme,
  size,
  shape,
  font,
}: DropdownProps) => {
  const triggerId = useId()
  const menuId = useId()
  const {
    open,
    isRaised,
    containerRef,
    triggerRef,
    itemRefs: optionRefs,
    close: closeMenu,
    onExitComplete,
    onTriggerClick,
    onKeyDown,
  } = usePopover({ disabled, keepFocus })

  const reserveIconSlot = surface === "panel" && options.some((option) => Boolean(option.icon))

  const handleOptionSelect = (option: DropdownOption) => {
    if (option.disabled) return
    option.onClick?.()
    closeMenu()
    // Restore focus to the trigger when an action item closes the menu without moving focus elsewhere
    if (!keepFocus && !option.href && containerRef.current?.contains(document.activeElement)) {
      triggerRef.current?.focus({ preventScroll: true })
    }
  }

  const resolvedIndicator =
    indicator !== undefined ? indicator : trigger === false ? false : (trigger?.triggerIcon ?? true)
  const resolvedClassName = cn(trigger !== false ? trigger?.triggerClassName : undefined, className)
  const resolvedMenuClassName = cn(popoverClassName, menuClassName)

  const triggerIndicator =
    resolvedIndicator === false ? undefined : resolvedIndicator === true ? (
      <ChevronDownIcon
        aria-hidden="true"
        className={cn(
          "size-4 transition-transform duration-200 ease-out motion-reduce:transition-none",
          open && "rotate-180",
        )}
      />
    ) : (
      resolvedIndicator
    )

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: delegates keyboard nav from the trigger/items below, and mousedown when keepFocus is set
    <div
      className={cn("relative inline-flex", (open || isRaised) && "z-30", containerClassName)}
      onKeyDown={onKeyDown}
      onMouseDown={keepFocus ? (event) => event.preventDefault() : undefined}
      ref={containerRef}
    >
      <Button
        aria-controls={open ? menuId : undefined}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={ariaLabel}
        className={cn(dropdownTriggerVariants({ theme }), resolvedClassName)}
        disabled={disabled}
        font={font}
        id={triggerId}
        onClick={onTriggerClick}
        ref={triggerRef}
        right={triggerIndicator}
        shape={shape}
        size={size}
        theme={theme}
      >
        {label}
      </Button>

      <DropdownSheet
        align={align}
        anchorRef={triggerRef}
        aria-labelledby={triggerId}
        className={resolvedMenuClassName}
        id={menuId}
        isOpen={open}
        onExitComplete={onExitComplete}
        role="menu"
        surface={surface}
      >
        {options.map((option, i) => {
          const key =
            option.id ??
            (typeof option.label === "string"
              ? `${option.label}-${i}`
              : option.href
                ? `${option.href}-${i}`
                : i)
          const item = (
            <DropdownOptionItem
              {...option}
              defaultFont={font}
              defaultShape={shape}
              defaultTheme={theme}
              key={surface === "floating" ? undefined : key}
              onClick={() => handleOptionSelect(option)}
              ref={(el) => {
                optionRefs.current[i] = el
              }}
              reserveIconSlot={reserveIconSlot}
              surface={surface}
            />
          )

          if (surface === "floating") {
            return <FloatingMenuItem key={key}>{item}</FloatingMenuItem>
          }

          return item
        })}
      </DropdownSheet>
    </div>
  )
}
