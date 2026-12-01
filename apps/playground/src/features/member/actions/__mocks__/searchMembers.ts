import { mockMemberSummaries } from "@/features/member/mocks/MemberSummary.mock"
import type { SearchMembersResult } from "../searchMembers"

export async function searchMembers(query: string): Promise<SearchMembersResult> {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) return { ok: true, members: [] }
  return {
    ok: true,
    members: mockMemberSummaries.filter((member) =>
      words.every((word) => `${member.name} ${member.username}`.toLowerCase().includes(word)),
    ),
  }
}
