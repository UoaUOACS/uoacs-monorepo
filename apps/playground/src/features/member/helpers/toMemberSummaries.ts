import type { MemberSummary } from "@/features/member/member.types"
import type { Member } from "@/payload/payload-types"

/**
 * Maps populated members to what a member list shows. Skips unpopulated ones, which are bare IDs,
 * e.g. when the member has since been deleted.
 *
 * @param members Members with their names and profile picture populated (`depth: 2`).
 */
export const toMemberSummaries = (
  members:
    | (string | Pick<Member, "id" | "username" | "firstName" | "lastName" | "profilePicture">)[]
    | null
    | undefined,
) =>
  (members ?? []).flatMap((member): MemberSummary[] =>
    typeof member === "object"
      ? [
          {
            id: member.id,
            username: member.username,
            name: `${member.firstName} ${member.lastName}`,
            profilePictureURL:
              typeof member.profilePicture === "object"
                ? (member.profilePicture?.url ?? undefined)
                : undefined,
          },
        ]
      : [],
  )
