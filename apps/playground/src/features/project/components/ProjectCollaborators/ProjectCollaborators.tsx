"use client"

import { ChevronDownIcon } from "@heroicons/react/24/outline"
import { Dropdown } from "@uoacs/ui"
import { MemberAvatar } from "@/features/member/components/MemberAvatar/MemberAvatar"
import type { MemberSummary } from "@/features/member/member.types"
import { Routes } from "@/lib/routes"

interface ProjectCollaboratorsProps {
  collaborators: MemberSummary[]
}

/**
 * How many collaborators a project has, which opens a list of them linking to their profiles.
 * Renders nothing for a project without collaborators.
 */
export const ProjectCollaborators = ({ collaborators }: ProjectCollaboratorsProps) => {
  if (collaborators.length === 0) return null

  return (
    <Dropdown
      label={`+${collaborators.length} collaborator${collaborators.length === 1 ? "" : "s"}`}
      options={collaborators.map((member) => ({
        href: Routes.PROFILE.USERNAME(member.username),
        label: (
          <>
            <MemberAvatar
              className="size-11 border border-[#AFAFAF]"
              name={member.name}
              profilePictureURL={member.profilePictureURL}
              sizes="2.75rem"
            />
            {/* The full stop sits outside the truncated name, so long names keep it */}
            <span className="flex min-w-0 items-baseline text-sm text-gray-900">
              <span className="truncate group-hover:underline">{member.name}</span>
              <span className="ml-0.25 text-base/5 text-pink-500">.</span>
            </span>
          </>
        ),
        theme: "ghost",
        className:
          "group h-auto w-full min-w-0 justify-start gap-3.5 rounded-none p-0 font-normal hover:bg-transparent md:h-auto",
      }))}
      popoverClassName="right-auto left-0 mt-4.5 w-86 items-stretch gap-3.25 rounded-none border border-[#AFAFAF] bg-gray-50 pt-5.25 pr-5.75 pb-4.75 pl-5.75"
      theme="ghost"
      trigger={{
        triggerClassName:
          "h-auto gap-2 rounded-none p-0 font-normal text-sm text-gray-900 hover:bg-transparent md:h-auto aria-expanded:[&_svg]:rotate-180",
        triggerIcon: <ChevronDownIcon aria-hidden="true" className="size-3" strokeWidth={3.5} />,
      }}
    />
  )
}
