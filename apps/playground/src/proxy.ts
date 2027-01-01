import { FeatureFlags } from "@uoacs/shared"
import { fetchFeatureFlags } from "@uoacs/shared/flags/server"
import { type NextFetchEvent, type NextRequest, NextResponse } from "next/server"

export async function proxy(request: NextRequest, event: NextFetchEvent) {
  const result = await fetchFeatureFlags(request.headers, {
    waitUntil: (promise) => event.waitUntil(promise),
  })

  if (result.status === "ok" && result.flags[FeatureFlags.PROJECT_PLAYGROUND]) {
    return NextResponse.next()
  }

  return new NextResponse(request.method === "HEAD" ? null : "Not Found", {
    status: 404,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": "private, no-store",
    },
  })
}

export const config = {
  matcher:
    "/((?!api/health(?:/|$)|payload/admin(?:/|$)|payload/api(?:/|$)|_next/static/|favicon\\.ico$|robots\\.txt$).*)",
}
