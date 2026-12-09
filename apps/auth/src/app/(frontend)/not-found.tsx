import { AuthPages } from "@uoacs/shared"
import { Button, Heading } from "@uoacs/ui"
import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = { title: "Page Not Found" }

export default function NotFound() {
  return (
    <div className="flex w-full grow flex-col items-center justify-center gap-6 px-4 text-center">
      <div className="flex flex-col items-center gap-2">
        <Heading h={1}>404</Heading>
        <p className="paragraph">Sorry, we couldn&apos;t find the page you were looking for.</p>
      </div>
      <Link href={AuthPages.LOGIN}>
        <Button theme="dark">Go to Log In</Button>
      </Link>
    </div>
  )
}
