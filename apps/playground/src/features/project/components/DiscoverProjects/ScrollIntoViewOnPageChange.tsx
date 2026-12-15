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
 */
export const ScrollIntoViewOnPageChange = ({ page, targetId }: ScrollIntoViewOnPageChangeProps) => {
  const previousPage = useRef(page)

  useEffect(() => {
    if (previousPage.current === page) return
    previousPage.current = page
    document.getElementById(targetId)?.scrollIntoView({ block: "start" })
  }, [page, targetId])

  return null
}
