import { AnimatedSuspense, Heading, SessionUnavailable } from "@uoacs/ui"
import { notFound } from "next/navigation"
import { after } from "next/server"
import type { ReactNode } from "react"
import { redirectToLogin } from "@/features/auth/auth.helpers"
import { editAuthMemberDetails } from "@/features/member/actions/editAuthMemberDetails"
import { MemberDetailsForm } from "@/features/member/components/MemberDetailsForm/MemberDetailsForm"
import { clearIsNew } from "@/features/member/member.mutations"
import {
  getCurrentAuthMember,
  getCurrentMember,
  getMemberByUsernameCached,
} from "@/features/member/member.queries"
import { EditProfileForm } from "@/features/profile/components/EditProfileForm/EditProfileForm"
import { ProfileTabs } from "@/features/profile/components/ProfileTabs/ProfileTabs"
import { Routes } from "@/lib/routes"

interface EditProfileSectionProps {
  label: string
  heading?: string
  children: ReactNode
}

const EditProfileSection = ({ label, heading, children }: EditProfileSectionProps) => (
  <div className="flex flex-col gap-4">
    <div className="flex flex-col items-start gap-2">
      <p className="font-mono text-sm font-medium tracking-wide uppercase">
        <span className="text-pink-500">&#47;/</span> {label}
      </p>
      {heading && (
        <Heading className="justify-start text-left" h={3}>
          {heading}
        </Heading>
      )}
    </div>
    {children}
  </div>
)

const EditProfileContent = async ({
  params,
  searchParams,
}: PageProps<"/profile/[username]/edit">) => {
  const { username } = await params
  const { tab } = await searchParams

  const current = await getCurrentMember()
  if (current.status === "unauthenticated") redirectToLogin(Routes.PROFILE.EDIT(username))
  if (current.status === "unavailable") return <SessionUnavailable />

  const [member, authMember] = await Promise.all([
    getMemberByUsernameCached(username),
    getCurrentAuthMember(),
  ])

  if (authMember.status === "unauthenticated") redirectToLogin(Routes.PROFILE.EDIT(username))
  if (authMember.status === "unavailable") return <SessionUnavailable />
  if (!member || current.member.id !== member.id || authMember.status !== "authenticated") {
    notFound()
  }
  if (current.member.isNew) after(() => clearIsNew(current.member.id))

  return (
    <ProfileTabs
      defaultTabId={typeof tab === "string" ? tab : undefined}
      orientation="vertical"
      tabs={[
        {
          id: "general",
          label: "General",
          content: (
            <EditProfileSection heading="Your info" label="General">
              <MemberDetailsForm member={authMember.member} onSave={editAuthMemberDetails} />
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

export default function EditProfilePage({
  params,
  searchParams,
}: PageProps<"/profile/[username]/edit">) {
  // Fills the screen while the page loads so the footer doesn't jump
  return (
    <AnimatedSuspense fallback={<div className="min-h-screen" />}>
      <EditProfileContent params={params} searchParams={searchParams} />
    </AnimatedSuspense>
  )
}
