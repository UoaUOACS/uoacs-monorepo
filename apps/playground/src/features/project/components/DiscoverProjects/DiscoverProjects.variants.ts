import { tv, type VariantProps } from "tailwind-variants"

export const discoverProjectsVariants = tv({
  slots: {
    // The scroll margin clears the sticky navbar when changing page scrolls back to the section
    root: "flex w-full scroll-mt-28 flex-col gap-15",
    header: "relative flex flex-col items-center gap-4 md:flex-row md:justify-center",
    controls:
      "flex w-[80%] flex-col items-center justify-center gap-4 md:w-[70%] md:flex-row md:gap-10",
    heading: "sr-only",
  },
})

export type DiscoverProjectsVariants = VariantProps<typeof discoverProjectsVariants>
