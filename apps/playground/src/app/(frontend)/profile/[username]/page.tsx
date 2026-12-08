import { AnimatedSuspense } from "@uoacs/ui"
import { notFound } from "next/navigation"
import { getMemberByUsernameCached } from "@/features/member/member.queries"
import { ProfileAbout } from "@/features/profile/components/ProfileAbout/ProfileAbout"
import { ProfileProjects } from "@/features/profile/components/ProfileProjects/ProfileProjects"
import { ProfileTabs } from "@/features/profile/components/ProfileTabs/ProfileTabs"

const ProfileContent = async ({ params }: Pick<PageProps<"/profile/[username]">, "params">) => {
  const { username } = await params

  const member = await getMemberByUsernameCached(username)
  if (!member) notFound()

  return (
    <ProfileTabs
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
