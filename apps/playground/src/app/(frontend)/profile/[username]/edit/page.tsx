import { AnimatedSuspense } from "@uoacs/ui"
import { notFound, redirect } from "next/navigation"
import { redirectToLogin } from "@/features/auth/auth.helpers"
import { editAuthMemberDetails } from "@/features/member/actions/editAuthMemberDetails"
import { MemberDetailsForm } from "@/features/member/components/MemberDetailsForm/MemberDetailsForm"
import {
  getCurrentAuthMember,
  getCurrentMember,
  getMemberByUsernameCached,
} from "@/features/member/member.queries"
import { EditProfileForm } from "@/features/profile/components/EditProfileForm/EditProfileForm"
import { EditProfileTabs } from "@/features/profile/components/EditProfileTabs/EditProfileTabs"
import { Routes } from "@/lib/routes"

const EditProfileContent = async ({
  params,
}: Pick<PageProps<"/profile/[username]/edit">, "params">) => {
  const { username } = await params

  const current = await getCurrentMember()
  if (current.status === "unauthenticated") redirectToLogin(Routes.PROFILE.EDIT(username))
  if (current.status === "unavailable") redirect(Routes.HOME)

  const [member, authMember] = await Promise.all([
    getMemberByUsernameCached(username),
    getCurrentAuthMember(),
  ])

  if (!member || current.member.id !== member.id) notFound()
  if (!authMember) notFound()

  return (
    <EditProfileTabs
      tabs={[
        {
          id: "general",
          label: "General",
          content: <MemberDetailsForm member={authMember} onSave={editAuthMemberDetails} />,
        },
        {
          id: "edit-profile",
          label: "Edit Profile",
          content: <EditProfileForm key={member.username} member={member} />,
        },
      ]}
    />
  )
}

export default function EditProfilePage(props: PageProps<"/profile/[username]/edit">) {
  return (
    <AnimatedSuspense fallback={null}>
      <EditProfileContent params={props.params} />
    </AnimatedSuspense>
  )
}
