import { tv, type VariantProps } from "tailwind-variants"

export const discoverProjectsVariants = tv({
  slots: {
    // The scroll margin clears the sticky navbar when changing page scrolls back to the section
    root: "flex w-full scroll-mt-28 flex-col gap-15",
    // The scroll margin clears the sticky navbar when a link jumps to the controls
    header: "relative flex scroll-mt-28 flex-col items-center",
    controls:
      "flex w-[80%] flex-col items-center justify-center gap-4 md:w-[70%] md:flex-row md:gap-10",
    heading: "sr-only",
    // Matches the heading of the member results above, as both are search results
    projects: "flex flex-col gap-4",
    projectsHeading: "text-sm text-gray-900",
  },
})

export type DiscoverProjectsVariants = VariantProps<typeof discoverProjectsVariants>
