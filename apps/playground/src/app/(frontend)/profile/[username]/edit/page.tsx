import { AnimatedSuspense } from "@uoacs/ui"
import { notFound, redirect } from "next/navigation"
import type { ReactNode } from "react"
import { redirectToLogin } from "@/features/auth/auth.helpers"
import { editAuthMemberDetails } from "@/features/member/actions/editAuthMemberDetails"
import { MemberDetailsForm } from "@/features/member/components/MemberDetailsForm/MemberDetailsForm"
import {
  getCurrentAuthMember,
  getCurrentMember,
  getMemberByUsernameCached,
} from "@/features/member/member.queries"
import { EditProfileForm } from "@/features/profile/components/EditProfileForm/EditProfileForm"
import { ProfileTabs } from "@/features/profile/components/ProfileTabs/ProfileTabs"
import { Routes } from "@/lib/routes"

const EditProfileSection = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="flex flex-col gap-4">
    <p className="font-mono text-sm tracking-wide uppercase">
      <span className="text-pink-500">&#47;/</span> {label}
    </p>
    {children}
  </div>
)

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
    <ProfileTabs
      orientation="vertical"
      tabs={[
        {
          id: "general",
          label: "General",
          content: (
            <EditProfileSection label="General">
              <MemberDetailsForm member={authMember} onSave={editAuthMemberDetails} />
            </EditProfileSection>
          ),
        },
        {
          id: "edit-profile",
          label: "Edit Profile",
          content: (
            <EditProfileSection label="Edit Profile">
              <EditProfileForm key={member.username} member={member} />
            </EditProfileSection>
          ),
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
