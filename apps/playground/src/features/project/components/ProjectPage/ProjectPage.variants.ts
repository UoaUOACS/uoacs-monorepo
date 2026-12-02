import { tv } from "tailwind-variants"

/**
 * The project page's layout, shared with the editor's preview so they look the same
 */
export const projectPageVariants = tv({
  slots: {
    base: "flex w-full flex-col gap-10 md:gap-14",
    // Links first, so they come before the blocks for keyboard users too. Reversed to sit on the
    // right from md up.
    content: "flex flex-col gap-8 md:flex-row-reverse md:items-start",
    blocks: "flex min-w-0 flex-1 flex-col gap-8",
  },
})
