"use client"

import { usePathname } from "next/navigation"
import { useEffect, useRef } from "react"

/**
 * Jumps to the top of the window whenever the pathname changes, but not on the first render.
 * Back and forward are left to the browser, which restores where the member was, and so is a link
 * to a `#hash`. Changes to the query alone, such as Discover's page links, keep their own scroll.
 */
export const ScrollToTopOnNavigate = () => {
  const pathname = usePathname()
  const previousPathname = useRef(pathname)
  // The pathname a back or forward navigation went to, set before the new page renders
  const historyPathname = useRef<string | null>(null)

  useEffect(() => {
    const onPopState = () => {
      historyPathname.current = window.location.pathname
    }
    window.addEventListener("popstate", onPopState)
    return () => window.removeEventListener("popstate", onPopState)
  }, [])

  useEffect(() => {
    if (previousPathname.current === pathname) return
    previousPathname.current = pathname

    const isHistoryNavigation = historyPathname.current === pathname
    historyPathname.current = null
    if (isHistoryNavigation || window.location.hash) return

    // Instant, so the global smooth scroll doesn't animate up through the new page
    window.scrollTo({ top: 0, behavior: "instant" })
  }, [pathname])

  return null
}
