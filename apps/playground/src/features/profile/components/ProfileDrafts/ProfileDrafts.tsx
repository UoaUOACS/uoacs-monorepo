import { AnimatedSuspense } from "@uoacs/ui"
import { getDraftsByAuthor } from "@/features/project/project.queries"
import { ProfileProjectsSkeleton } from "../ProfileProjects/ProfileProjectsView"
import { ProfileDraftsView } from "./ProfileDraftsView"

interface ProfileDraftsProps {
  /**
   * The ID of the member whose drafts to show.
   */
  memberID: string
}

const ProfileDraftsContent = async ({ memberID }: ProfileDraftsProps) => (
  <ProfileDraftsView drafts={await getDraftsByAuthor(memberID)} />
)

/**
 * The profile's "Drafts" tab, which fetches the member's drafts. Render it only for the profile's
 * owner, as it does not check who is viewing.
 */
export const ProfileDrafts = (props: ProfileDraftsProps) => (
  <AnimatedSuspense fallback={<ProfileProjectsSkeleton />}>
    <ProfileDraftsContent {...props} />
  </AnimatedSuspense>
)
