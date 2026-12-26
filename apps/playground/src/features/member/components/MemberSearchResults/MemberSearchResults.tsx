import { EmptyState } from "@uoacs/ui"
import Link from "next/link"
import { useId } from "react"
import { MemberAvatar } from "@/features/member/components/MemberAvatar/MemberAvatar"
import type { MemberSummary } from "@/features/member/member.types"
import { Routes } from "@/lib/routes"

interface MemberSearchResultsProps {
  members: MemberSummary[]
}

/**
 * The members that match a search, each linking to their profile, or a message when none match.
 */
export const MemberSearchResults = ({ members }: MemberSearchResultsProps) => {
  const headingID = useId()

  return (
    <section aria-labelledby={headingID} className="flex flex-col gap-4">
      <h3 className="text-sm text-gray-900" id={headingID}>
        Users
      </h3>
      {members.length === 0 ? (
        <EmptyState description="Try a different search." title="No users found" />
      ) : (
        <ul className="grid grid-cols-1 gap-x-12 gap-y-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {members.map((member) => (
            <li className="min-w-0" key={member.id}>
              <Link
                className="group flex min-w-0 items-center gap-3"
                href={Routes.PROFILE.USERNAME(member.username)}
              >
                <MemberAvatar
                  className="size-10.5"
                  name={member.name}
                  profilePictureURL={member.profilePictureURL}
                  sizes="42px"
                />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-semibold text-gray-900 group-hover:underline">
                    {member.name}
                  </span>
                  <span className="truncate text-xs text-gray-500">@{member.username}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
