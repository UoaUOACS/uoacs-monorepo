import { AnimatedSuspense } from "@uoacs/ui"
import { notFound, unstable_rethrow } from "next/navigation"
import { getCurrentMember, getMemberByUsernameCached } from "@/features/member/member.queries"
import { ProfileAbout } from "@/features/profile/components/ProfileAbout/ProfileAbout"
import { ProfileProjects } from "@/features/profile/components/ProfileProjects/ProfileProjects"
import { type ProfileTab, ProfileTabs } from "@/features/profile/components/ProfileTabs/ProfileTabs"

const ProfileContent = async ({ params }: Pick<PageProps<"/profile/[username]">, "params">) => {
  const { username } = await params

  const member = await getMemberByUsernameCached(username)
  if (!member) notFound()

  // The Drafts tab streams in once the session has been checked, so the base tabs do not wait
  // on auth. It is empty until the drafts page exists, and only the owner is offered it at all.
  const moreTabs: Promise<ProfileTab[]> = getCurrentMember()
    .then((current) =>
      current.status === "authenticated" && current.member.id === member.id
        ? [{ id: "drafts", label: "Drafts", content: null }]
        : [],
    )
    .catch((error) => {
      unstable_rethrow(error)
      console.error("[ProfilePage] Failed to load the session's member data", { error })
      return []
    })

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
