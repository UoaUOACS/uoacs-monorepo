import { CheckIcon } from "@heroicons/react/20/solid"
import Link from "next/link"
import type { ReactNode, Ref } from "react"
import { cn } from "../../utils"
import { type ButtonVariantProps, buttonVariants } from "../Button/variants"
import {
  type DropdownOptionTone,
  type DropdownSurface,
  dropdownItemVariants,
} from "./Dropdown.variants"

/**
 * Option configuration for an item inside a {@link Dropdown} menu.
 */
export interface DropdownOption {
  /**
   * Optional stable key. Useful when `label` is a React element without an `href`.
   */
  id?: string
  /**
   * Visible label for the option.
   */
  label: ReactNode
  /**
   * Optional leading icon shown before the label.
   */
  icon?: ReactNode
  /**
   * Optional trailing icon or element shown after the label.
   * In `"panel"` menus, defaults to a checkmark when `active` is true.
   */
  trailing?: ReactNode
  /**
   * Destination URL. When set, the option renders as a link instead of a button.
   */
  href?: string
  /**
   * Whether following the option's link scrolls the page. Defaults to `true`.
   */
  scroll?: boolean
  /**
   * Called when the option is activated (also runs before navigation when `href` is set).
   */
  onClick?: () => void
  /**
   * Called when the option's link is about to navigate in this tab, but not when it opens in a
   * new tab, e.g. on Ctrl or Cmd click
   */
  onNavigate?: (event: { preventDefault: () => void }) => void
  /**
   * Marks this option as part of a selectable group (exposes `role="menuitemradio"` and
   * `aria-checked`, plus active styling and checkmark on `surface="panel"`).
   */
  active?: boolean
  /**
   * Semantic tone for the option (`"default"` or `"destructive"`). Applies to `surface="panel"`.
   */
  tone?: DropdownOptionTone
  /**
   * Disables the option and skips it during keyboard navigation.
   */
  disabled?: boolean
  /**
   * Visual button theme override. Applies to `surface="floating"`, where each option renders as a
   * standalone button inheriting the dropdown's theme by default.
   */
  theme?: ButtonVariantProps["theme"]
  /**
   * Button size override (applies to `surface="floating"`).
   */
  size?: ButtonVariantProps["size"]
  /**
   * Button shape override (applies to `surface="floating"`).
   */
  shape?: ButtonVariantProps["shape"]
  /**
   * Button font override (applies to `surface="floating"`).
   */
  font?: ButtonVariantProps["font"]
  /**
   * Additional class names for the option element.
   */
  className?: string
}

export interface DropdownOptionItemProps extends DropdownOption {
  surface: DropdownSurface
  defaultTheme?: ButtonVariantProps["theme"]
  defaultShape?: ButtonVariantProps["shape"]
  defaultFont?: ButtonVariantProps["font"]
  /**
   * Reserves a fixed leading icon column in `"panel"` menus so labels stay aligned when mixing
   * icon and non-icon items.
   */
  reserveIconSlot?: boolean
  ref?: Ref<HTMLElement>
}

/**
 * Renders a single link or button item inside a {@link Dropdown} menu.
 * Items use `tabIndex={-1}` for WAI-ARIA roving keyboard navigation so `Tab` leaves the menu cleanly.
 */
export const DropdownOptionItem = ({
  label,
  icon,
  trailing,
  href,
  scroll,
  onClick,
  onNavigate,
  active,
  tone = "default",
  disabled = false,
  theme,
  size,
  shape,
  font,
  className,
  surface,
  defaultTheme,
  defaultShape,
  defaultFont,
  reserveIconSlot = false,
  ref,
}: DropdownOptionItemProps) => {
  const setRef = (el: HTMLElement | null) => {
    if (typeof ref === "function") ref(el)
    else if (ref) ref.current = el
  }

  const ariaRoleProps =
    active !== undefined
      ? ({ role: "menuitemradio", "aria-checked": active } as const)
      : ({ role: "menuitem" } as const)

  const leadingSlot =
    surface === "panel" ? (
      icon ? (
        <span className="flex size-4 shrink-0 items-center justify-center">{icon}</span>
      ) : reserveIconSlot ? (
        <span aria-hidden="true" className="size-4 shrink-0" />
      ) : null
    ) : icon ? (
      <span className="shrink-0">{icon}</span>
    ) : null

  const content = (
    <>
      {leadingSlot}
      <span className="truncate">{label}</span>
      {trailing ? (
        <span className="ml-auto shrink-0">{trailing}</span>
      ) : surface === "panel" && active ? (
        <CheckIcon aria-hidden="true" className="ml-auto size-4 shrink-0 text-primary" />
      ) : null}
    </>
  )

  const itemClasses =
    surface === "floating"
      ? cn(
          buttonVariants({
            theme: theme ?? defaultTheme,
            size,
            shape: shape ?? defaultShape,
            font: font ?? defaultFont,
          }),
          "w-full whitespace-nowrap focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-1 focus-visible:outline-hidden",
          (icon || trailing) && "justify-start",
          disabled && "pointer-events-none opacity-45",
          className,
        )
      : cn(dropdownItemVariants({ tone, active: Boolean(active), disabled }), className)

  if (href) {
    const isExternal = href.startsWith("http")
    return (
      <Link
        {...ariaRoleProps}
        aria-disabled={disabled || undefined}
        className={itemClasses}
        href={href}
        onClick={disabled ? (e) => e.preventDefault() : onClick}
        onNavigate={onNavigate}
        ref={setRef}
        rel={isExternal ? "noopener noreferrer" : undefined}
        scroll={scroll}
        tabIndex={-1}
        target={isExternal ? "_blank" : undefined}
      >
        {content}
      </Link>
    )
  }

  return (
    <button
      {...ariaRoleProps}
      className={itemClasses}
      disabled={disabled}
      onClick={onClick}
      ref={setRef}
      tabIndex={-1}
      type="button"
    >
      {content}
    </button>
  )
}
