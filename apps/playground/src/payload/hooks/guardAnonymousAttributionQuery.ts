import type { CollectionBeforeOperationHook, Where } from "payload"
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

export const guardAnonymousAttributionQuery: CollectionBeforeOperationHook = ({
  args,
  operation,
  req,
}) => {
  if (operation !== "read" || !("where" in args)) return args

  const user = req.user
  if (user?.collection === Slugs.Collections.ADMIN) return args
  if (!touchesAttributionFilter(args.where)) return args

  const visibilityRule: Where =
    user?.collection === Slugs.Collections.MEMBER && user.id
      ? {
          or: [{ anonymous: { not_equals: true } }, { author: { equals: user.id } }],
        }
      : { anonymous: { not_equals: true } }

  args.where = args.where ? { and: [args.where, visibilityRule] } : visibilityRule

  return args
}
