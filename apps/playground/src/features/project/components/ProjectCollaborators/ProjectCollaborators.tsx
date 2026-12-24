"use client"

import { ChevronDownIcon } from "@heroicons/react/24/outline"
import { Dropdown } from "@uoacs/ui"
import { cn } from "@uoacs/ui/utils"
import { MemberAvatar } from "@/features/member/components/MemberAvatar/MemberAvatar"
import type { MemberSummary } from "@/features/member/member.types"
import { Routes } from "@/lib/routes"

interface ProjectCollaboratorsProps {
  collaborators: MemberSummary[]
  /**
   * List the collaborators without links to their profiles, as a link prefetches its page
   */
  removeProfileLinks?: boolean
}

/**
 * How many collaborators a project has, which opens a list of them linking to their profiles.
 * Renders nothing for a project without collaborators.
 */
export const ProjectCollaborators = ({
  collaborators,
  removeProfileLinks,
}: ProjectCollaboratorsProps) => {
  if (collaborators.length === 0) return null

  return (
    <Dropdown
      align="start"
      // Overrides the ghost trigger's open background, so the trigger looks the same open or closed
      className="h-auto gap-2 rounded-none p-0 text-sm font-normal text-gray-900 hover:bg-transparent aria-expanded:bg-transparent aria-expanded:text-gray-900 md:h-auto aria-expanded:[&_svg]:rotate-180"
      containerClassName="static"
      indicator={<ChevronDownIcon aria-hidden="true" className="size-3" strokeWidth={3.5} />}
      label={`+${collaborators.length} collaborator${collaborators.length === 1 ? "" : "s"}`}
      menuClassName="mt-4.5 w-86 gap-3.25 border border-gray-400 bg-gray-50 pt-5.25 pr-5.75 pb-4.75 pl-5.75"
      options={collaborators.map((member) => ({
        id: member.username,
        href: removeProfileLinks ? undefined : Routes.PROFILE.USERNAME(member.username),
        icon: (
          <MemberAvatar
            className="size-11 border border-[#AFAFAF]"
            name={member.name}
            profilePictureURL={member.profilePictureURL}
            sizes="2.75rem"
          />
        ),
        label: (
          // The full stop sits outside the truncated name, so long names keep it
          <span className="flex min-w-0 items-baseline text-sm font-semibold text-gray-900">
            <span
              className={cn(
                "truncate decoration-pink-500",
                !removeProfileLinks && "group-hover:underline",
              )}
            >
              {member.name}
            </span>
            <span className="ml-0.25 text-base/5 text-pink-500">.</span>
          </span>
        ),
        theme: "ghost",
        className:
          "group h-auto w-full min-w-0 justify-start gap-3.5 rounded-none p-0 font-normal hover:bg-transparent md:h-auto",
      }))}
      surface="floating"
      theme="ghost"
    />
  )
}
