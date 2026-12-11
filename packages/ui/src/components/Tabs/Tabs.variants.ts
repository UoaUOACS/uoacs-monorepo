import { tv, type VariantProps } from "tailwind-variants"

/**
 * Tabs variant configurations.
 * Consists of an orientation variant that lays the tabs out in a row or a column, an active variant
 * that highlights the current tab, and a disabled variant for tabs that cannot be selected. The
 * indicator is the bar under (or beside, when vertical) the active tab's label.
 */
export const tabsVariants = tv({
  slots: {
    list: "flex",
    tab: "relative inline-block font-bold transition-colors duration-150",
    indicator: "absolute bg-primary",
  },
  variants: {
    orientation: {
      horizontal: {
        list: "flex-wrap items-center justify-center gap-x-6 gap-y-2",
        indicator: "-inset-x-1 -bottom-1 h-0.5",
      },
      vertical: {
        list: "flex-col items-start gap-1",
        tab: "p-2",
        indicator: "inset-y-2 left-0 w-0.5",
      },
    },
    active: {
      true: { tab: "text-primary" },
      false: { tab: "cursor-pointer text-gray-400 hover:text-gray-600" },
    },
    disabled: {
      true: { tab: "cursor-not-allowed text-gray-300 hover:text-gray-300" },
    },
  },
  defaultVariants: {
    orientation: "horizontal",
    active: false,
  },
})

/**
 * Props for the Tabs variant configuration.
 */
export type TabsVariantProps = VariantProps<typeof tabsVariants>
