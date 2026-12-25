import type { Member } from "@uoacs/shared/payload"
import type { Member as PlaygroundMember } from "@/payload/payload-types"

/** Mirrors `SessionResult`: `unavailable` is not "logged out". */
export type CurrentMemberResult =
  /** `isNew` is only set on the request that created the member, i.e. their first visit */
  | { status: "authenticated"; member: PlaygroundMember; isNew?: boolean }
  | { status: "unauthenticated" }
  | { status: "unavailable" }

/**
 * What a list of members shows for each one, like a project's collaborators
 */
export interface MemberSummary {
  id: string
  username: string
  name: string
  profilePictureURL?: string
}

/* Details for a UOACS member not a Playground member. */
export type AuthMemberResult =
  | { status: "authenticated"; member: Member }
  | { status: "unauthenticated" }
  | { status: "unavailable" }
  | { status: "not-found" }
