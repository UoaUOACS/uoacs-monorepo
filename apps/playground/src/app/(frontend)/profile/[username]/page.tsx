import { AnimatedSuspense } from "@uoacs/ui"
import { notFound, unstable_rethrow } from "next/navigation"
import { getCurrentMember, getMemberByUsernameCached } from "@/features/member/member.queries"
import { ProfileAbout } from "@/features/profile/components/ProfileAbout/ProfileAbout"
import { ProfileDrafts } from "@/features/profile/components/ProfileDrafts/ProfileDrafts"
import { ProfileProjects } from "@/features/profile/components/ProfileProjects/ProfileProjects"
import { type ProfileTab, ProfileTabs } from "@/features/profile/components/ProfileTabs/ProfileTabs"

/**
 * Whether the signed-in member owns the profile, or `false` when that can't be confirmed, e.g.
 * the auth service is down
 */
const isProfileOwner = async (memberID: string) => {
  try {
    const current = await getCurrentMember()
    return current.status === "authenticated" && current.member.id === memberID
  } catch (error) {
    unstable_rethrow(error)
    console.error("[ProfilePage] Failed to check the profile owner", { memberID, error })
    return false
  }
}

const ProfileContent = async ({ params }: Pick<PageProps<"/profile/[username]">, "params">) => {
  const { username } = await params

  const member = await getMemberByUsernameCached(username)
  if (!member) notFound()

  // Streamed so the base tabs do not wait on auth. Only for the owner, as every tab's content is
  // sent to the browser, even when hidden
  const moreTabs: Promise<ProfileTab[]> = isProfileOwner(member.id).then((isOwner) =>
    isOwner
      ? [{ id: "drafts", label: "Drafts", content: <ProfileDrafts memberID={member.id} /> }]
      : [],
  )

  return (
    <ProfileTabs
      moreTabs={moreTabs}
      tabs={[
        { id: "projects", label: "Projects", content: <ProfileProjects memberID={member.id} /> },
        {
          id: "about",
          label: "About",
          content: <ProfileAbout biography={member.bio} skills={member.skills ?? undefined} />,
        },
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
