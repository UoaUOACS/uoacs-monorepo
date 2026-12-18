"use client"

import { useEffect, useRef } from "react"

interface ScrollIntoViewOnPageChangeProps {
  page: number
  /**
   * The ID of the element to scroll to the top of the viewport.
   */
  targetId: string
}

/**
 * Scrolls an element into view whenever `page` changes, but not on the first render. Pair it with
 * page links that don't scroll, so a paginated section stays in view instead of jumping to the top.
 * It only scrolls when the element's top is out of view, so a page change made from controls above
 * it (such as a new sort resetting to page 1) leaves those controls where they are.
 */
export const ScrollIntoViewOnPageChange = ({ page, targetId }: ScrollIntoViewOnPageChangeProps) => {
  const previousPage = useRef(page)

  useEffect(() => {
    if (previousPage.current === page) return
    previousPage.current = page

    const target = document.getElementById(targetId)
    if (!target) return

    // The scroll margin clears the sticky navbar, so a top above it is hidden under the navbar
    const { top } = target.getBoundingClientRect()
    const navbarClearance = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0
    if (top >= navbarClearance && top < window.innerHeight) return

    target.scrollIntoView({ block: "start" })
  }, [page, targetId])

  return null
}
