import { tv, type VariantProps } from "tailwind-variants"

export const profileProjectsVariants = tv({
  slots: {
    list: "flex flex-col gap-6",
    newProjectLink:
      "flex items-center justify-center py-6 text-gray-500 transition-colors hover:text-gray-900",
    newProjectIcon: "size-10",
  },
})

export type ProfileProjectsVariants = VariantProps<typeof profileProjectsVariants>
