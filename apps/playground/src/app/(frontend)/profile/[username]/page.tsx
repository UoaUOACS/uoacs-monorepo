import { AnimatedSuspense } from "@uoacs/ui"
import { notFound, unstable_rethrow } from "next/navigation"
import { getCurrentMember, getMemberByUsernameCached } from "@/features/member/member.queries"
import { ProfileAbout } from "@/features/profile/components/ProfileAbout/ProfileAbout"
import { ProfileDrafts } from "@/features/profile/components/ProfileDrafts/ProfileDrafts"
import { ProfileProjects } from "@/features/profile/components/ProfileProjects/ProfileProjects"
import { ProfileTabs } from "@/features/profile/components/ProfileTabs/ProfileTabs"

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

const ProfileContent = async ({ params, searchParams }: PageProps<"/profile/[username]">) => {
  const [{ username }, { tab }] = await Promise.all([params, searchParams])

  const member = await getMemberByUsernameCached(username)
  if (!member) notFound()
  const isOwner = await isProfileOwner(member.id)

  const tabs = [
    { id: "projects", label: "Projects", content: <ProfileProjects memberID={member.id} /> },
    {
      id: "about",
      label: "About",
      content: <ProfileAbout biography={member.bio} skills={member.skills ?? undefined} />,
    },
    // Only for the owner, as every tab's content is sent to the browser, even when hidden
    ...(isOwner
      ? [{ id: "drafts", label: "Drafts", content: <ProfileDrafts memberID={member.id} /> }]
      : []),
  ]
  // `?tab=` opens that tab, e.g. the editor's link to the drafts. An unknown one opens the first.
  // Keyed, so a link to another tab switches to it even when the page is still mounted
  const defaultTabId = tabs.find(({ id }) => id === tab)?.id

  return <ProfileTabs defaultTabId={defaultTabId} key={defaultTabId} tabs={tabs} />
}

export default function ProfilePage({ params, searchParams }: PageProps<"/profile/[username]">) {
  // Fills the screen while the page loads so the footer doesn't jump
  return (
    <AnimatedSuspense fallback={<div className="min-h-screen" />}>
      <ProfileContent params={params} searchParams={searchParams} />
    </AnimatedSuspense>
  )
}
