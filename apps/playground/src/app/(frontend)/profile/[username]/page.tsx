import { AnimatedSuspense } from "@uoacs/ui"
import type { Metadata } from "next"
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

export async function generateMetadata({
  params,
}: PageProps<"/profile/[username]">): Promise<Metadata> {
  const { username } = await params
  const member = await getMemberByUsernameCached(username)
  if (!member) return { title: "Profile not found" }

  const name = `${member.firstName} ${member.lastName}`
  return {
    title: `${name} (@${member.username})`,
    description: member.bio || `See the projects ${name} has built.`,
  }
}

const ProfileContent = async ({ params }: Pick<PageProps<"/profile/[username]">, "params">) => {
  const { username } = await params

  const member = await getMemberByUsernameCached(username)
  if (!member) notFound()
  const isOwner = await isProfileOwner(member.id)

  // The Drafts tab is appended once the session has been checked, so the base tabs do not wait
  // on auth. It is empty until the drafts page exists, and only the owner is offered it at all.
  const moreTabs: Promise<ProfileTab[]> = getCurrentMember()
    .then((current) =>
      current.status === "authenticated" && current.member.id === member.id
        ? [{ id: "drafts", label: "Drafts", content: null }]
        : [],
    )
    .catch((error) => {
      // The promise is read in a client component, where a rejection has no error boundary
      // to land in, so every failure degrades to no streamed tabs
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
        // Only for the owner, as every tab's content is sent to the browser, even when hidden
        ...(isOwner
          ? [{ id: "drafts", label: "Drafts", content: <ProfileDrafts memberID={member.id} /> }]
          : []),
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
