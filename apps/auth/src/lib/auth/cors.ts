import { trustedOrigins } from "@/lib/auth/trusted-origins"

/**
 * Emits CORS headers for trusted cross-app origins (website and playground)
 * so browser credentialed requests are not discarded before callers see them.
 */
export function withCors(request: Request, response: Response): Response {
  // Every response, not just the allowed ones: a cache keyed without Origin
  // could serve the header-less variant to an origin that should get them.
  response.headers.append("Vary", "Origin")

  const origin = request.headers.get("origin")
  if (!origin || !trustedOrigins.includes(origin)) return response

  response.headers.set("Access-Control-Allow-Origin", origin)
  response.headers.set("Access-Control-Allow-Credentials", "true")
  return response
}

export function corsPreflight(request: Request, methods: string): Response {
  const response = new Response(null, {
    status: 204,
    headers: {
      "Access-Control-Allow-Methods": methods,
      "Access-Control-Allow-Headers":
        request.headers.get("access-control-request-headers") ?? "Content-Type",
      "Access-Control-Max-Age": "86400",
    },
  })
  return withCors(request, response)
}
