import type { PhotoIcon } from "@heroicons/react/20/solid"
import type { ComponentProps } from "react"

/**
 * Six dots that show an item can be dragged. Heroicons has no grip icon, so this copies a
 * 20/solid Heroicon's props and attributes to work as one.
 */
export const GripIcon = ({ title, titleId, ...props }: ComponentProps<typeof PhotoIcon>) => (
  <svg
    aria-hidden="true"
    aria-labelledby={titleId}
    data-slot="icon"
    fill="currentColor"
    viewBox="0 0 20 20"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    {title ? <title id={titleId}>{title}</title> : null}
    <circle cx="7" cy="4" r="1.5" />
    <circle cx="13" cy="4" r="1.5" />
    <circle cx="7" cy="10" r="1.5" />
    <circle cx="13" cy="10" r="1.5" />
    <circle cx="7" cy="16" r="1.5" />
    <circle cx="13" cy="16" r="1.5" />
  </svg>
)
