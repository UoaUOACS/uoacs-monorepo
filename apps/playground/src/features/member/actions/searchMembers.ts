"use server"

import type { Where } from "payload"
import { z } from "zod"
import { toMemberSummaries } from "@/features/member/helpers/toMemberSummaries"
import { getCurrentMember } from "@/features/member/member.queries"
import type { MemberSummary } from "@/features/member/member.types"
import { Slugs } from "@/lib/payload"
import { getPayloadClient } from "@/lib/payload/getPayloadClient"

const MAX_RESULTS = 8

const querySchema = z.string().trim().min(1).max(100)

export type SearchMembersResult =
  | { ok: true; members: MemberSummary[] }
  | { ok: false; error: "unauthenticated" | "unavailable" | "server" }

/**
 * Members whose name or username matches every word of the query, for the signed-in member to
 * pick from. Leaves out the signed-in member, who cannot collaborate with themselves.
 */
export async function searchMembers(query: string): Promise<SearchMembersResult> {
  const parsed = querySchema.safeParse(query)
  if (!parsed.success) return { ok: true, members: [] }

  try {
    const current = await getCurrentMember()
    if (current.status !== "authenticated") return { ok: false, error: current.status }

    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: Slugs.Collections.MEMBER,
      where: {
        and: [
          { id: { not_equals: current.member.id } },
          // So "jane doe" matches Jane Doe, whose names are in separate fields
          ...parsed.data.split(/\s+/).map(
            (word): Where => ({
              or: [
                { firstName: { contains: word } },
                { lastName: { contains: word } },
                { username: { contains: word } },
              ],
            }),
          ),
        ],
      },
      sort: "firstName",
      limit: MAX_RESULTS,
      pagination: false,
      // 1 so the profile picture is populated
      depth: 1,
      select: { username: true, firstName: true, lastName: true, profilePicture: true },
    })
    return { ok: true, members: toMemberSummaries(docs) }
  } catch (error) {
    console.error("[searchMembers] Failed to search members", { error })
    return { ok: false, error: "server" }
  }
}
