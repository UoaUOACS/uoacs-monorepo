import { unstable_rethrow } from "next/navigation"
import { clearIsNew } from "@/features/member/member.mutations"
import { getCurrentAuthMember, getCurrentMember } from "@/features/member/member.queries"
import { Routes } from "@/lib/routes"
import { RedirectOnMount } from "./RedirectOnMount"

/**
 * Sends a member to edit their profile on their first visit, so they don't keep the generated
 * username and default picture. Reads the session, so render this behind a `Suspense` boundary.
 */
export const FirstLoginRedirect = async () => {
  try {
    const current = await getCurrentMember()
    if (current.status === "authenticated" && current.member.isNew) {
      // The edit page needs this too, so stay here and try again next time if it isn't available
      const authMember = await getCurrentAuthMember()
      if (authMember.status !== "authenticated") return null

      // Before redirecting, so later renders of the layout don't send them here again
      await clearIsNew(current.member.id)
      return <RedirectOnMount href={Routes.PROFILE.SETUP(current.member.username)} />
    }
  } catch (error) {
    unstable_rethrow(error)
    // The page itself may not need the member, so don't take it down
    console.error("[FirstLoginRedirect] Failed to check for a first login", { error })
  }

  return null
}
