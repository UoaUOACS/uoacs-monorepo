import { tv, type VariantProps } from "tailwind-variants"

export const profileTabsVariants = tv({
  slots: {
    root: "flex w-full",
    list: "",
    panels: "min-w-0",
  },
  variants: {
    orientation: {
      horizontal: {
        root: "flex-col gap-8",
      },
      vertical: {
        root: "mt-12 flex-col gap-6 md:flex-row md:gap-12",
        list: "shrink-0 md:w-40",
        panels: "max-w-3xl flex-1",
      },
    },
  },
  defaultVariants: {
    orientation: "horizontal",
  },
})

export type ProfileTabsVariants = VariantProps<typeof profileTabsVariants>
