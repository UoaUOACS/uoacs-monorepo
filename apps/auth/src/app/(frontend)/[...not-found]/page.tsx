import { notFound } from "next/navigation"

// Catch-all so unmatched URLs use this group's layout and `not-found.tsx`, not Next's default 404.
export default function CatchAll() {
  notFound()
}
