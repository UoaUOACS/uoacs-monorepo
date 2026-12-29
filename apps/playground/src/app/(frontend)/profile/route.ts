import { redirect } from "next/navigation"
import { redirectToLogin } from "@/features/auth/auth.helpers"
import { getCurrentAuthMember, getCurrentMember } from "@/features/member/member.queries"
import { Routes } from "@/lib/routes"

// A route handler, not a page, so the router follows the redirect in one navigation
export const GET = async () => {
  const result = await getCurrentMember()
  if (result.status === "unauthenticated") redirectToLogin(Routes.PROFILE.ROOT)
  if (result.status === "unavailable") redirect(Routes.HOME)
  if (result.member.isNew) {
    // The edit page needs this too, so go to the profile and try again next time if it isn't available
    const authMember = await getCurrentAuthMember()
    // The edit page clears `isNew`, as a link's prefetch can also reach this handler
    if (authMember.status === "authenticated") {
      redirect(Routes.PROFILE.SETUP(result.member.username))
    }
  }
  redirect(Routes.PROFILE.USERNAME(result.member.username))
}
