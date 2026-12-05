"use client"

import { useEffect, useRef } from "react"

// Calculates the navbar height dynamically to be used in hero section sizing calculations.
export function NavbarWrapper({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new ResizeObserver(([entry]) => {
      document.documentElement.style.setProperty(
        "--navbar-height",
        `${entry.borderBoxSize[0].blockSize}px`,
      )
    })

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return <div ref={ref}>{children}</div>
}
