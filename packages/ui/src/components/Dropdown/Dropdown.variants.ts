import { tv, type VariantProps } from "tailwind-variants"

/**
 * Shared dropdown sheet positioning, surface, and transform-origin variants.
 * Used by {@link Dropdown}, {@link Select}, and {@link MultiSelect}.
 */
export const dropdownSheetVariants = tv({
  base: "absolute z-20 flex flex-col",
  variants: {
    surface: {
      panel:
        "min-w-40 overflow-y-auto rounded-lg border border-gray-200 bg-white p-1 text-gray-900 shadow-md",
      floating: "items-stretch gap-1.5",
    },
    side: {
      bottom: "top-full mt-1.5",
      top: "bottom-full mb-1.5",
    },
    align: {
      start: "left-0",
      center: "left-1/2 -translate-x-1/2",
      end: "right-0",
    },
  },
  compoundVariants: [
    { surface: "panel", className: "items-stretch gap-0.5" },
    { side: "bottom", align: "start", className: "origin-top-left" },
    { side: "bottom", align: "center", className: "origin-top" },
    { side: "bottom", align: "end", className: "origin-top-right" },
    { side: "top", align: "start", className: "origin-bottom-left" },
    { side: "top", align: "center", className: "origin-bottom" },
    { side: "top", align: "end", className: "origin-bottom-right" },
  ],
  defaultVariants: {
    surface: "panel",
    side: "bottom",
    align: "end",
  },
})

/**
 * Open (`aria-expanded`) and keyboard focus-visible styles for {@link Dropdown} trigger buttons,
 * keyed by {@link Button} theme so the trigger stays anchored while its menu is open.
 */
export const dropdownTriggerVariants = tv({
  base: "focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-1 focus-visible:outline-hidden",
  variants: {
    theme: {
      primary: "aria-expanded:bg-pink-400",
      ghost: "aria-expanded:bg-gray-200 aria-expanded:text-black",
      dark: "aria-expanded:bg-gray-700",
      light: "aria-expanded:bg-gray-400",
      "dark-primary": "aria-expanded:bg-primary",
      "primary-dark": "aria-expanded:bg-black",
    },
  },
  defaultVariants: {
    theme: "primary",
  },
})

/**
 * Menu item styling for `"panel"` surface dropdowns.
 * Uses concentric `rounded-sm` (4px) corners inside the `rounded-lg` (8px) + `p-1` (4px) sheet.
 */
export const dropdownItemVariants = tv({
  base: "flex w-full cursor-pointer items-center gap-2 rounded-sm px-2.5 py-1.5 text-left text-sm leading-5 font-medium whitespace-nowrap transition-colors duration-100 focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:outline-hidden focus-visible:ring-inset",
  variants: {
    tone: {
      default: "text-gray-800 hover:bg-gray-200/60 focus-visible:bg-gray-200/60 active:bg-gray-200",
      destructive: "text-red-600 hover:bg-red-50 focus-visible:bg-red-50 active:bg-red-100",
    },
    active: {
      true: "",
      false: "",
    },
    disabled: {
      true: "pointer-events-none cursor-not-allowed opacity-45",
      false: "",
    },
  },
  compoundVariants: [
    {
      tone: "default",
      active: true,
      className: "bg-pink-50 text-pink-700 hover:bg-pink-100/80 focus-visible:bg-pink-100/80",
    },
  ],
  defaultVariants: {
    tone: "default",
    active: false,
    disabled: false,
  },
})

/**
 * Shared trigger styling for form select controls ({@link Select} and {@link MultiSelect}),
 * aligned with {@link Input} and {@link TextArea} (`rounded`, `border-gray-300`, `px-3 py-2`).
 */
export const selectTriggerVariants = tv({
  base: "flex min-h-10.5 w-full cursor-pointer items-center gap-2 rounded border border-gray-300 bg-white px-3 py-2 text-left text-base leading-6 text-gray-900 transition-colors duration-150 hover:border-gray-400 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:outline-hidden has-focus-visible:border-primary has-focus-visible:ring-2 has-focus-visible:ring-primary/20",
  variants: {
    open: {
      true: "border-primary ring-2 ring-primary/20 hover:border-primary",
      false: "",
    },
    error: {
      true: "border-red-600 hover:border-red-600 focus-visible:border-red-600 focus-visible:ring-red-600/20 has-focus-visible:border-red-600 has-focus-visible:ring-red-600/20",
      false: "",
    },
    disabled: {
      true: "cursor-not-allowed bg-gray-100 text-gray-400 hover:border-gray-300",
      false: "",
    },
  },
  compoundVariants: [
    {
      open: true,
      error: true,
      className: "border-red-600 ring-red-600/20 hover:border-red-600",
    },
  ],
  defaultVariants: {
    open: false,
    error: false,
    disabled: false,
  },
})

export type DropdownSheetVariantProps = VariantProps<typeof dropdownSheetVariants>
export type DropdownAlign = NonNullable<DropdownSheetVariantProps["align"]>
export type DropdownSurface = NonNullable<DropdownSheetVariantProps["surface"]>
export type DropdownSide = NonNullable<DropdownSheetVariantProps["side"]>
export type DropdownOptionTone = NonNullable<VariantProps<typeof dropdownItemVariants>["tone"]>
