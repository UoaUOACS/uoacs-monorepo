"use server"

import type { Where } from "payload"
import { z } from "zod"
import { toMemberSummaries } from "@/features/member/helpers/toMemberSummaries"
import { getCurrentMember } from "@/features/member/member.queries"
import type { MemberSummary } from "@/features/member/member.types"
import { PROJECT_MAX_COLLABORATORS } from "@/features/project/project.constants"
import { objectIDSchema } from "@/features/project/schemas/objectID.schema"
import { Slugs } from "@/lib/payload"
import { getPayloadClient } from "@/lib/payload/getPayloadClient"

const MAX_RESULTS = 8

// Real names have one to three words, and each word adds three conditions to the query
const MAX_QUERY_WORDS = 5

const querySchema = z.string().trim().min(1).max(100)

const excludeSchema = z.array(objectIDSchema).max(PROJECT_MAX_COLLABORATORS)

export type SearchMembersResult =
  | { ok: true; members: MemberSummary[] }
  | { ok: false; error: "unauthenticated" | "unavailable" | "server" }

/**
 * Members whose name or username matches every word of the query, for the signed-in member to
 * pick from. Leaves out the signed-in member, who cannot collaborate with themselves.
 *
 * @param excludeIDs Members already added as collaborators, left out so they don't take up results.
 */
export async function searchMembers(
  query: string,
  excludeIDs: string[] = [],
): Promise<SearchMembersResult> {
  const parsed = querySchema.safeParse(query)
  const excluded = excludeSchema.safeParse(excludeIDs)
  if (!parsed.success || !excluded.success) return { ok: true, members: [] }
  const words = parsed.data.split(/\s+/).slice(0, MAX_QUERY_WORDS)

  try {
    const current = await getCurrentMember()
    if (current.status !== "authenticated") return { ok: false, error: current.status }

    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: Slugs.Collections.MEMBER,
      where: {
        and: [
          { id: { not_in: [current.member.id, ...excluded.data] } },
          // So "jane doe" matches Jane Doe, whose names are in separate fields
          ...words.map(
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
