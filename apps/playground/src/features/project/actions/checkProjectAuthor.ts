"use server"

import { getCurrentMember } from "@/features/member/member.queries"
import { isProjectAuthor } from "@/features/project/project.queries"

export async function isCurrentUserProjectAuthor(projectID: string): Promise<boolean> {
  const current = await getCurrentMember()
  if (current.status !== "authenticated") return false
  return isProjectAuthor(projectID, current.member.id)
}
