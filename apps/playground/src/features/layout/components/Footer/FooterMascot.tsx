"use client"

import Image from "next/image"
import { usePathname } from "next/navigation"
import { Suspense } from "react"
import { Routes } from "@/lib/routes"

/**
 * Tabby peeking over the top of the footer, shown on the home page only.
 */
export const FooterMascot = () => (
  // usePathname needs Suspense on dynamic routes, which never show the mascot anyway
  <Suspense fallback={null}>
    <HomeOnlyMascot />
  </Suspense>
)

const HomeOnlyMascot = () => {
  if (usePathname() !== Routes.HOME) return null

  return (
    <div className="relative z-0 flex w-full justify-end">
      <Image
        alt=""
        className="-mb-16 size-48 md:-mb-20 md:size-64"
        height={356}
        src="/footer-mascot.png"
        width={356}
      />
    </div>
  )
}
