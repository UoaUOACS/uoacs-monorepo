import { fn } from "storybook/test"
import { mockMemberSummaries } from "@/features/member/mocks/MemberSummary.mock"
import type { CurrentMemberResult, MemberSummary } from "../member.types"

// A spy, so a story can sign a member in with `mocked(getCurrentMember).mockResolvedValue`
export const getCurrentMember = fn(
  async (): Promise<CurrentMemberResult> => ({ status: "unauthenticated" }),
)

export const getMemberByUsernameCached = fn(async () => null)

export const searchMembersByName = fn(async (query: string): Promise<MemberSummary[]> => {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) return []
  return mockMemberSummaries.filter((member) =>
    words.every((word) => `${member.name} ${member.username}`.toLowerCase().includes(word)),
  )
})
