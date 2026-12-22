import { tv, type VariantProps } from "tailwind-variants"

export const discoverProjectsVariants = tv({
  slots: {
    // The scroll margin clears the sticky navbar when changing page scrolls back to the section
    root: "flex w-full scroll-mt-28 flex-col gap-15",
    // The scroll margin clears the sticky navbar when a link jumps to the controls
    header: "relative flex scroll-mt-28 flex-col items-center gap-4",
    controls:
      "flex w-[80%] flex-col items-center justify-center gap-4 md:w-[70%] md:flex-row md:gap-10",
    filters: "w-[80%] md:w-[70%]",
    heading: "",
  },
  variants: {
    searching: {
      true: { heading: "heading-4 text-center text-secondary" },
      false: { heading: "sr-only" },
    },
  },
  defaultVariants: { searching: false },
})

export type DiscoverProjectsVariants = VariantProps<typeof discoverProjectsVariants>
