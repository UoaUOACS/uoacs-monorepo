import { auth } from "@/lib/auth/auth"
import { corsPreflight, withCors } from "@/lib/auth/cors"
import { flagService } from "@/services/flag.service"

export async function GET(request: Request) {
  try {
    // Call Better Auth directly instead of `getSession()` so transient DB/auth
    // failures throw into the 500 branch rather than returning a cacheable 200
    // anonymous response for a signed-in user.
    const session = await auth.api.getSession({ headers: request.headers })
    const flags = await flagService.getFlagsForUser(session?.user.id ?? null)
    const response = Response.json(
      { flags },
      {
        headers: {
          "Cache-Control": "private, no-store",
          Vary: "Cookie",
        },
      },
    )
    return withCors(request, response)
  } catch (err) {
    console.error("[GET /api/flags] Failed to resolve feature flags", { error: err })
    return withCors(
      request,
      Response.json(
        { error: "Failed to load feature flags" },
        {
          status: 500,
          headers: {
            "Cache-Control": "private, no-store",
            Vary: "Cookie",
          },
        },
      ),
    )
  }
}

export function OPTIONS(request: Request) {
  return corsPreflight(request, "GET, OPTIONS")
}
