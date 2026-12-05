"use client"

import { UserGroupIcon } from "@heroicons/react/24/outline"
import { useState } from "react"
import { MemberAvatar } from "@/features/member/components/MemberAvatar/MemberAvatar"
import { projectFormOptions } from "@/features/project/editor/projectForm.options"
import { COLLABORATORS_MAX_STACKED_AVATARS } from "@/features/project/project.constants"
import { withForm } from "@/lib/form/useAppForm"
import { CollaboratorsDialog } from "./CollaboratorsDialog"

/**
 * The first few collaborators' pictures and how many there are, which opens a dialog to change them
 */
export const CollaboratorsEditor = withForm({
  ...projectFormOptions,
  render: function Render({ form }) {
    const [open, setOpen] = useState(false)

    return (
      <form.Field name="collaborators">
        {(field) => {
          const collaborators = field.state.value
          return (
            <div className="self-end">
              <button
                aria-haspopup="dialog"
                className="flex cursor-pointer items-center gap-2 rounded-full py-1 pr-3 pl-1 text-sm text-gray-900 transition-colors duration-300 hover:bg-gray-100"
                onClick={() => setOpen(true)}
                type="button"
              >
                {collaborators.length > 0 ? (
                  <span className="flex -space-x-3">
                    {collaborators.slice(0, COLLABORATORS_MAX_STACKED_AVATARS).map((member) => (
                      <MemberAvatar
                        className="size-8 ring-2 ring-white"
                        key={member.id}
                        name={member.name}
                        profilePictureURL={member.profilePictureURL}
                        sizes="32px"
                      />
                    ))}
                  </span>
                ) : (
                  <UserGroupIcon aria-hidden="true" className="size-8 p-1.5" />
                )}
                {collaborators.length === 0
                  ? "Add collaborators"
                  : `${collaborators.length} collaborator${collaborators.length === 1 ? "" : "s"}`}
              </button>
              <CollaboratorsDialog
                collaborators={collaborators}
                onChange={field.handleChange}
                onClose={() => setOpen(false)}
                open={open}
              />
            </div>
          )
        }}
      </form.Field>
    )
  },
})
