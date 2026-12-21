"use client"

import { Bars3Icon } from "@heroicons/react/24/solid"
import { Dropdown, type DropdownOption } from "@uoacs/ui"
import { toast } from "@uoacs/ui/toast"
import Image from "next/image"
import Link from "next/link"
import { Suspense, use, useState, useTransition } from "react"
import { type SubmitProjectResult, submitProject } from "@/features/project/actions/submitProject"
import { DeleteProjectDialog } from "@/features/project/components/DeleteProjectDialog/DeleteProjectDialog"
import { Routes } from "@/lib/routes"

const SUBMIT_ERROR_MESSAGES: Record<
  Exclude<Extract<SubmitProjectResult, { ok: false }>["error"], "invalid">,
  string
> = {
  unauthenticated: "Sign in again to submit",
  unavailable: "We could not check your session. Try again.",
  "not-found": "This project no longer exists",
  server: "The project could not be submitted. Try again.",
}

interface ProjectCardMenuProps {
  projectID: string
  /**
   * Whether the project is a draft, which adds a Submit option that publishes it
   */
  isDraft?: boolean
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
 * action redirects to the profile on success. A draft can also be submitted from here.
 */
const ProjectCardMenuContent = ({
  projectID,
  isDraft = false,
  className,
}: Omit<ProjectCardMenuProps, "isOwner">) => {
  const [isConfirming, setIsConfirming] = useState(false)
  const [isSubmitting, startSubmit] = useTransition()

  // The action refreshes the profile on success, which moves the card to the Projects tab
  const handleSubmit = () =>
    startSubmit(async () => {
      let result: SubmitProjectResult
      try {
        result = await submitProject(projectID)
      } catch (error) {
        console.error("[ProjectCardMenu] The submit request failed", { error, projectID })
        result = { ok: false, error: "server" }
      }
      if (result.ok) {
        toast.success({ description: "Project submitted" })
      } else if (result.error === "invalid") {
        toast.error({
          description:
            "This draft isn't finished yet. Submit it from the editor to see what's missing.",
          action: (
            <Link
              className="paragraph-sm font-medium text-gray-900 underline"
              href={Routes.PROJECTS.EDIT(projectID)}
            >
              Open editor
            </Link>
          ),
        })
      } else {
        toast.error({ description: SUBMIT_ERROR_MESSAGES[result.error] })
      }
    })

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
    ...(isDraft
      ? [
          {
            label: "Submit",
            onClick: handleSubmit,
            className: "justify-center",
            theme: "dark",
          } satisfies DropdownOption,
        ]
      : []),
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
          // Closed while submitting, so a second click cannot send it twice
          disabled={isSubmitting}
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
