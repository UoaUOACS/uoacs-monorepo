import { AuthApiRoutes, type AuthUser, memberResponseSchema } from "@uoacs/shared"
import { getSession, sessionFetch } from "@uoacs/shared/auth/server"
import { cacheLife, cacheTag } from "next/cache"
import { headers } from "next/headers"
import { unstable_rethrow } from "next/navigation"
import { after, connection } from "next/server"
import { cache } from "react"
import { memberNameWhere } from "@/features/member/helpers/memberSearch"
import { toMemberSummaries } from "@/features/member/helpers/toMemberSummaries"
import { createMember, syncNames } from "@/features/member/member.mutations"
import type {
  AuthMemberResult,
  CurrentMemberResult,
  MemberSummary,
} from "@/features/member/member.types"
import { CacheTags } from "@/lib/cache"
import { Slugs } from "@/lib/payload"
import { getPayloadClient } from "@/lib/payload/getPayloadClient"
import type { Member } from "@/payload/payload-types"

export type AuthNames = { firstName: string; lastName: string }

/**
 * `null` means the auth user has no names yet, so callers fall back to the
 * stored copy rather than locking everyone out.
 */
function namesFromSession({ firstName, lastName }: AuthUser): AuthNames | null {
  return firstName && lastName ? { firstName, lastName } : null
}

async function findMemberByBetterAuthUserId(betterAuthUserId: string): Promise<Member | null> {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: Slugs.Collections.MEMBER,
    where: { betterAuthUserId: { equals: betterAuthUserId } },
    limit: 1,
  })
  return docs[0] ?? null
}

/**
 * The playground member for whoever is signed in, created on their first visit
 * so every logged-in person has a profile without signing up a second time.
 * Deduplicated per request, as a page may read it in more than one place.
 */
export const getCurrentMember = cache(async (): Promise<CurrentMemberResult> => {
  const session = await getSession()
  if (session.status !== "authenticated") return session

  const { user } = session.session
  const betterAuthUserId = user.id
  // The names are only a refresh, so missing ones must not keep someone out of
  // a member we already have.
  const names = namesFromSession(user)
  const existing = await findMemberByBetterAuthUserId(betterAuthUserId)

  if (existing) {
    after(async () => {
      try {
        await syncNames(existing, names)
      } catch (error) {
        console.error("[getCurrentMember] Failed to sync the stored names", { error })
      }
    })
    return { status: "authenticated", member: existing }
  }

  // Creating one is the only step that cannot proceed without a name.
  if (!names) {
    // Names are synced from the member, so none means a stuck account rather
    // than an outage, and it is not logged as one.
    console.warn("[getCurrentMember] Signed in but the auth user has no names")
    return { status: "unavailable" }
  }

  try {
    const member = await createMember(betterAuthUserId, names)
    return { status: "authenticated", member, isNew: true }
  } catch (err) {
    // Another request for the same person may have created it first, so ask the
    // database rather than reading the failure. If it did not, this was a real
    // error and belongs to the caller.
    const raced = await findMemberByBetterAuthUserId(betterAuthUserId)
    if (!raced) throw err
    return { status: "authenticated", member: raced }
  }
})

/**
 * The auth member for whoever is signed in. Like {@link getCurrentMember}, an auth service that
 * cannot be reached or answers with something unexpected is `unavailable`, not "logged out".
 */
export const getCurrentAuthMember = cache(async (): Promise<AuthMemberResult> => {
  const session = await getSession()
  if (session.status !== "authenticated") return session

  let response: Response
  let body: unknown
  try {
    response = await sessionFetch(AuthApiRoutes.MEMBER_ME, await headers(), {
      signal: AbortSignal.timeout(5000),
    })
    body = response.ok ? await response.json() : null
  } catch (err) {
    unstable_rethrow(err)
    console.error("[getCurrentAuthMember] Failed to reach the auth service", { error: err })
    return { status: "unavailable" }
  }

  if (response.status === 401) return { status: "unauthenticated" }
  if (response.status === 404) return { status: "not-found" }
  if (!response.ok) {
    console.error("[getCurrentAuthMember] Auth service answered with an error", {
      status: response.status,
    })
    return { status: "unavailable" }
  }

  const parsed = memberResponseSchema.safeParse(body)
  if (!parsed.success) {
    console.error("[getCurrentAuthMember] Auth service returned something that is not a member", {
      issues: parsed.error.issues.map((issue) => issue.path.join(".")),
    })
    return { status: "unavailable" }
  }
  return { status: "authenticated", member: parsed.data }
})

/**
 * Fetches the playground member with the given username.
 *
 * @param username The profile's username, as it appears in the URL.
 * @returns The member, or `null` if no one has that username.
 */
export const getMemberByUsernameCached = async (username: string): Promise<Member | null> => {
  "use cache"
  // Tagged even when no one has it, so taking the username shows its new profile
  cacheTag(CacheTags.MEDIA, CacheTags.MEMBERS.USERNAME(username))
  cacheLife("max")
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: Slugs.Collections.MEMBER,
    where: { username: { equals: username } },
    limit: 1,
  })
  const member = docs[0] ?? null
  if (member) cacheTag(CacheTags.MEMBERS.ID(member.id))
  return member
}

const MEMBER_SEARCH_MAX_RESULTS = 8

// Longer text is no name, and would only make a slower query
const MEMBER_SEARCH_MAX_LENGTH = 100

/**
 * Members whose name or username matches every word of the search text, for the home page's
 * search results. Profiles are public, so it needs no sign-in.
 *
 * Not cached: open-ended queries rarely repeat, so caching them would only evict useful entries.
 *
 * @param query The search text, already trimmed.
 */
export const searchMembersByName = async (query: string): Promise<MemberSummary[]> => {
  if (!query || query.length > MEMBER_SEARCH_MAX_LENGTH) return []
  // Payload reads the current time in find, so wait for a real request instead of prerendering
  await connection()

  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: Slugs.Collections.MEMBER,
    where: { and: memberNameWhere(query) },
    sort: "firstName",
    limit: MEMBER_SEARCH_MAX_RESULTS,
    pagination: false,
    // 1 so the profile picture is populated
    depth: 1,
    select: { username: true, firstName: true, lastName: true, profilePicture: true },
  })
  return toMemberSummaries(docs)
}
