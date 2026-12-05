import { tv, type VariantProps } from "tailwind-variants"

export const profileTabsVariants = tv({
  slots: {
    root: "flex",
    list: "flex shrink-0",
    tab: "cursor-pointer transition-colors",
    panels: "min-w-0",
  },
  variants: {
    orientation: {
      horizontal: {
        root: "w-full flex-col gap-8",
        list: "justify-center gap-6 sm:gap-28",
        tab: "h-6.5 rounded-sm px-3 py-1 font-cartograph font-bold duration-300 hover:bg-gray-200 md:h-8.5",
      },
      vertical: {
        root: "mt-12 flex-col gap-6 md:flex-row md:gap-12",
        list: "gap-4 md:w-40 md:flex-col md:gap-3",
        tab: "text-md text-left",
        panels: "max-w-3xl flex-1",
      },
    },
    active: {
      true: "",
      false: "",
    },
  },
  compoundSlots: [
    {
      slots: ["tab"],
      orientation: "horizontal",
      active: true,
      class: "text-black",
    },
    {
      slots: ["tab"],
      orientation: "horizontal",
      active: false,
      class: "text-gray-400 hover:text-gray-600",
    },
    {
      slots: ["tab"],
      orientation: "vertical",
      active: true,
      class: "font-bold text-black",
    },
    {
      slots: ["tab"],
      orientation: "vertical",
      active: false,
      class: "text-neutral-700 hover:text-black",
    },
  ],
  defaultVariants: {
    orientation: "horizontal",
    active: false,
  },
})

export type ProfileTabsVariants = VariantProps<typeof profileTabsVariants>
