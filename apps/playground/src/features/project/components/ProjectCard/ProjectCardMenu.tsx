"use client"

import { Bars3Icon } from "@heroicons/react/24/solid"
import { Dropdown, type DropdownOption } from "@uoacs/ui"
import Image from "next/image"
import { Suspense, use, useState } from "react"
import { DeleteProjectDialog } from "@/features/project/components/DeleteProjectDialog/DeleteProjectDialog"
import { Routes } from "@/lib/routes"

interface ProjectCardMenuProps {
  projectID: string
  /**
   * Whether the signed-in member owns the project. Nothing shows until it resolves.
   */
  isOwner?: Promise<boolean>
  className?: string
}

/**
 * The owner's actions menu on a project card, shown only to the project's owner
 */
export const ProjectCardMenu = ({ isOwner, ...props }: ProjectCardMenuProps) =>
  isOwner ? (
    <Suspense fallback={null}>
      <StreamedProjectCardMenu {...props} isOwner={isOwner} />
    </Suspense>
  ) : null

// `use` suspends here, inside the boundary, so the rest of the card does not wait for the session
const StreamedProjectCardMenu = ({
  isOwner,
  ...props
}: ProjectCardMenuProps & { isOwner: Promise<boolean> }) =>
  use(isOwner) ? <ProjectCardMenuContent {...props} /> : null

/**
 * Editing links to the project editor; deleting opens the shared confirm dialog, whose
 * action redirects to the profile on success.
 */
const ProjectCardMenuContent = ({
  projectID,
  className,
}: Omit<ProjectCardMenuProps, "isOwner">) => {
  const [isConfirming, setIsConfirming] = useState(false)

  const menuOptions: DropdownOption[] = [
    {
      href: Routes.PROJECTS.EDIT(projectID),
      icon: (
        <Image
          alt=""
          className="h-4 w-4 md:h-6 md:w-6"
          height={48}
          src="/edit-icon.png"
          width={48}
        />
      ),
      label: "Edit",
      className: "px-2 justify-center",
      theme: "dark",
    },
    {
      label: "Delete",
      onClick: () => setIsConfirming(true),
      className: "justify-center",
      theme: "dark",
    },
  ]

  return (
    <>
      <div className={className}>
        <Dropdown
          align="start"
          aria-label="Project actions"
          indicator={false}
          label={<Bars3Icon className="size-6" />}
          menuClassName="min-w-28"
          options={menuOptions}
          size="icon"
          surface="floating"
          theme="primary"
        />
      </div>
      <DeleteProjectDialog
        onClose={() => setIsConfirming(false)}
        open={isConfirming}
        projectID={projectID}
      />
    </>
  )
}
