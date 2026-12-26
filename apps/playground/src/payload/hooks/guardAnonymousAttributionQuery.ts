import type { CollectionBeforeOperationHook } from "payload"
import { Slugs } from "@/lib/payload/slugs"

const touchesAttributionFilter = (where: unknown): boolean => {
  if (!where || typeof where !== "object") return false
  if (Array.isArray(where)) return where.some(touchesAttributionFilter)

  return Object.entries(where as Record<string, unknown>).some(([key, val]) => {
    if (
      key === "author" ||
      key.startsWith("author.") ||
      key === "collaborators" ||
      key.startsWith("collaborators.")
    ) {
      return true
    }
    return touchesAttributionFilter(val)
  })
}
const ALLOWED_SORT_FIELDS: Record<string, ReadonlySet<string>> = {
  [Slugs.Collections.PROJECT]: new Set([
    "id",
    "name",
    "likeCount",
    "createdAt",
    "updatedAt",
    "publishedAt",
  ]),
  [Slugs.Collections.PROJECT_MEDIA]: new Set([
    "id",
    "filename",
    "filesize",
    "createdAt",
    "updatedAt",
  ]),
  [Slugs.Collections.LIKE]: new Set(["id", "createdAt", "updatedAt"]),
}

const DEFAULT_SAFE_SORT = new Set(["id", "createdAt", "updatedAt"])

function sanitizeSort(sort: unknown, collectionSlug: string): string | string[] | undefined {
  if (sort === undefined || sort === null) return undefined

  const allowed = ALLOWED_SORT_FIELDS[collectionSlug] ?? DEFAULT_SAFE_SORT
  const rawTokens = Array.isArray(sort)
    ? sort.flatMap((entry) => (typeof entry === "string" ? entry.split(",") : []))
    : typeof sort === "string"
      ? sort.split(",")
      : []

  const safeTokens = rawTokens
    .map((token) => token.trim())
    .filter((token) => {
      if (!token) return false
      const field = token.startsWith("-") ? token.slice(1) : token
      return allowed.has(field)
    })

  if (safeTokens.length === 0) return undefined
  return Array.isArray(sort) ? safeTokens : safeTokens.join(",")
}

export const guardAnonymousAttributionQuery: CollectionBeforeOperationHook = ({
  args,
  collection,
  req,
}) => {
  if (req.user?.collection === Slugs.Collections.ADMIN) return args

  const nextArgs =
    "sort" in args ? { ...args, sort: sanitizeSort(args.sort, collection.slug) } : args

  if (!("where" in nextArgs) || !touchesAttributionFilter(nextArgs.where)) {
    return nextArgs
  }

  // Existing where-clause attribution guard continues using nextArgs...
  return nextArgs
}
