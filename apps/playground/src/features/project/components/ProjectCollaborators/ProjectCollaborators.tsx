import Link from "next/link"
import { useId } from "react"
import { MemberAvatar } from "@/features/member/components/MemberAvatar/MemberAvatar"
import type { MemberSummary } from "@/features/member/member.types"
import { Routes } from "@/lib/routes"

interface ProjectCollaboratorsProps {
  collaborators: MemberSummary[]
}

/**
 * The bottom of a project page: each collaborator, linking to their profile. Renders nothing for
 * a project without collaborators.
 */
export const ProjectCollaborators = ({ collaborators }: ProjectCollaboratorsProps) => {
  const headingID = useId()
  if (collaborators.length === 0) return null

  return (
    <section aria-labelledby={headingID} className="flex flex-col gap-4">
      <h2 className="text-sm text-gray-900" id={headingID}>
        Collaborators
      </h2>
      <ul className="grid grid-cols-1 gap-x-12 gap-y-3.5 md:grid-cols-[repeat(3,minmax(0,max-content))]">
        {collaborators.map((member) => (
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
              <span className="truncate text-sm font-semibold text-gray-900 group-hover:underline">
                {member.name}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
