import { tv, type VariantProps } from "tailwind-variants"

export const discoverProjectsVariants = tv({
  slots: {
    // The scroll margin clears the sticky navbar when changing page scrolls back to the section
    root: "flex w-full scroll-mt-28 flex-col gap-15",
    header: "relative flex flex-col items-center gap-4 md:flex-row md:justify-center",
    heading: "sr-only",
  },
})

export type DiscoverProjectsVariants = VariantProps<typeof discoverProjectsVariants>
