import { toNextJsHandler } from "better-auth/next-js"
import { auth } from "@/lib/auth/auth"
import { corsPreflight, withCors } from "@/lib/auth/cors"

const handlers = toNextJsHandler(auth)

export async function GET(request: Request) {
  return withCors(request, await handlers.GET(request))
}

export async function POST(request: Request) {
  return withCors(request, await handlers.POST(request))
}

export function OPTIONS(request: Request) {
  return corsPreflight(request, "GET, POST, OPTIONS")
}
