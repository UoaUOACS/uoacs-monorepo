import { tv, type VariantProps } from "tailwind-variants"

/**
 * Tooltip variant configurations.
 * The align variant lines the tooltip up with the trigger's centre, left edge or right edge, so a
 * trigger near the edge of the screen can keep its tooltip on screen.
 */
export const tooltipVariants = tv({
  slots: {
    root: "relative inline-flex rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-800",
    // Padding rather than margin, so the pointer can cross the gap onto the tooltip
    positioner:
      "pointer-events-none invisible absolute bottom-full z-20 pb-2 opacity-0 data-open:pointer-events-auto data-open:visible data-open:opacity-100 motion-safe:transition-opacity motion-safe:duration-150",
    bubble:
      "block w-max max-w-60 rounded-sm bg-gray-900 px-2 py-1 font-inter text-xs font-medium text-pretty text-white",
    // A triangle in the gap below the bubble, centred on the trigger whatever the alignment. It
    // overlaps the bubble by 1px, so no seam shows between them at fractional pixel positions.
    arrow:
      "pointer-events-none invisible absolute bottom-[calc(100%+4px)] left-1/2 z-20 size-0 -translate-x-1/2 border-x-5 border-t-5 border-x-transparent border-t-gray-900 opacity-0 data-open:visible data-open:opacity-100 motion-safe:transition-opacity motion-safe:duration-150",
  },
  variants: {
    align: {
      center: { positioner: "left-1/2 -translate-x-1/2" },
      start: { positioner: "left-0" },
      end: { positioner: "right-0" },
    },
  },
  defaultVariants: { align: "center" },
})

/**
 * Props for the Tooltip variant configuration.
 */
export type TooltipVariantProps = VariantProps<typeof tooltipVariants>
