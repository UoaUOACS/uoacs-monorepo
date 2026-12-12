import { AnimatedSuspense } from "@uoacs/ui"
import { notFound, unstable_rethrow } from "next/navigation"
import { getCurrentMember, getMemberByUsernameCached } from "@/features/member/member.queries"
import { ProfileAbout } from "@/features/profile/components/ProfileAbout/ProfileAbout"
import { ProfileProjects } from "@/features/profile/components/ProfileProjects/ProfileProjects"
import { ProfileTabs } from "@/features/profile/components/ProfileTabs/ProfileTabs"

const ProfileContent = async ({ params }: Pick<PageProps<"/profile/[username]">, "params">) => {
  const { username } = await params

  const member = await getMemberByUsernameCached(username)
  if (!member) notFound()

  // Only the drafts tab depends on ownership, so degrade to the visitor's tabs on session failure
  const current = await getCurrentMember().catch((error) => {
    unstable_rethrow(error)
    console.error("[ProfilePage] Failed to load the session's member data", { error })
    return { status: "unavailable" } as const
  })
  const isOwner = current.status === "authenticated" && current.member.id === member.id

  return (
    <ProfileTabs
      tabs={[
        { id: "projects", label: "Projects", content: <ProfileProjects memberID={member.id} /> },
        {
          id: "about",
          label: "About",
          content: <ProfileAbout biography={member.bio} skills={member.skills ?? undefined} />,
        },
        // The drafts page is not built yet, and only the owner sees the tab at all
        ...(isOwner ? [{ id: "drafts", label: "Drafts", content: null }] : []),
      ]}
    />
  )
}

export default function ProfilePage({ params }: PageProps<"/profile/[username]">) {
  // Fills the screen while the page loads so the footer doesn't jump
  return (
    <AnimatedSuspense fallback={<div className="min-h-screen" />}>
      <ProfileContent params={params} />
    </AnimatedSuspense>
  )
}
