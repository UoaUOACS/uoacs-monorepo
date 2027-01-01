"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"

/**
 * Replaces the current page with `href` once mounted. Use it over `redirect` in a layout that stays
 * mounted, where a redirect from a server action or refresh is thrown again on every render.
 */
export const RedirectOnMount = ({ href }: { href: string }) => {
  const router = useRouter()

  useEffect(() => {
    router.replace(href)
  }, [router, href])

  return null
}
