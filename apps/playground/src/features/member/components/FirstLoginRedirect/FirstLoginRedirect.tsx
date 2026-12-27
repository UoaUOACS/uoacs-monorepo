import { redirect, unstable_rethrow } from "next/navigation"
import { clearIsNew } from "@/features/member/member.mutations"
import { getCurrentMember } from "@/features/member/member.queries"
import { Routes } from "@/lib/routes"

/**
 * Sends a member to edit their profile on their first visit, so they don't keep the generated
 * username and default picture. Reads the session, so render this behind a `Suspense` boundary.
 */
export const FirstLoginRedirect = async () => {
  try {
    const current = await getCurrentMember()
    if (current.status === "authenticated" && current.member.isNew) {
      // Before redirecting, as this also renders on the edit page and would redirect forever
      await clearIsNew(current.member.id)
      redirect(Routes.PROFILE.SETUP(current.member.username))
    }
  } catch (error) {
    unstable_rethrow(error)
    // The page itself may not need the member, so don't take it down
    console.error("[FirstLoginRedirect] Failed to check for a first login", { error })
  }

  return null
}
