"use client"

import { EllipsisHorizontalIcon } from "@heroicons/react/24/outline"
import { Button, Dropdown } from "@uoacs/ui"
import { cn } from "@uoacs/ui/utils"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { DeleteProjectDialog } from "@/features/project/components/DeleteProjectDialog/DeleteProjectDialog"
import { projectFormOptions } from "@/features/project/editor/projectForm.options"
import { withForm } from "@/lib/form/useAppForm"
import { Routes } from "@/lib/routes"

const group = "flex items-center gap-x-1 sm:gap-x-4"

export type EditorMode = "edit" | "reorder" | "preview"

/**
 * Sticky actions above the editor: the editor mode, discard, save, the save error, and a menu
 * with delete. A new project or a draft can be saved as a draft or submitted; a published one is
 * updated.
 */
export const ProjectEditorToolbar = withForm({
  ...projectFormOptions,
  props: {
    /**
     * Omitted for a project that is not saved yet
     */
    projectID: undefined as string | undefined,
    /**
     * Whether the saved project is published
     */
    isPublished: false as boolean,
    /**
     * The last failed save's summary, until the next save
     */
    error: undefined as string | undefined,
    mode: "edit" as EditorMode,
    onModeChange: (_mode: EditorMode) => {},
    /**
     * Called before Discard Changes leaves the page
     */
    onDiscard: undefined as (() => void) | undefined,
  },
  render: function Render({ form, projectID, isPublished, error, mode, onModeChange, onDiscard }) {
    const router = useRouter()
    const [deleteOpen, setDeleteOpen] = useState(false)

    return (
      <div
        className={cn(
          group,
          "sticky top-0 z-40 flex-wrap-reverse justify-end gap-y-2 bg-white py-3",
        )}
      >
        {error && (
          <form.Subscribe
            selector={(state) =>
              Object.values(state.fieldMeta).filter((meta) => meta?.errors.length).length
            }
          >
            {(fieldCount) => (
              <p className="mr-auto text-sm text-red-600" role="alert">
                {error}
                {fieldCount > 0 && ` (${fieldCount})`}
              </p>
            )}
          </form.Subscribe>
        )}
        <form.Subscribe selector={(state) => state.values.pageContent.length}>
          {(blockCount) => (
            <fieldset aria-label="Editor mode" className="flex rounded-sm bg-gray-100">
              <Button
                aria-pressed={mode === "edit"}
                onClick={() => onModeChange("edit")}
                theme={mode === "edit" ? "dark" : "ghost"}
              >
                Edit
              </Button>
              <Button
                aria-pressed={mode === "reorder"}
                className="disabled:text-gray-400"
                disabled={blockCount < 2}
                onClick={() => onModeChange("reorder")}
                theme={mode === "reorder" ? "dark" : "ghost"}
              >
                Reorder
              </Button>
              <Button
                aria-pressed={mode === "preview"}
                onClick={() => onModeChange("preview")}
                theme={mode === "preview" ? "dark" : "ghost"}
              >
                Preview
              </Button>
            </fieldset>
          )}
        </form.Subscribe>
        <div className={group}>
          <Button
            className="max-sm:px-2"
            // Client navigation, so the unsaved changes warning does not show
            // A draft has no public page, so it goes back to the profile like a new project
            onClick={() => {
              onDiscard?.()
              router.push(
                projectID && isPublished ? Routes.PROJECTS.ID(projectID) : Routes.PROFILE.ROOT,
              )
            }}
            theme="ghost"
          >
            {/* One span, as the button spaces out its children */}
            <span>
              Discard<span className="max-sm:hidden"> Changes</span>
            </span>
          </Button>
          {/* The editor reads each button's value to tell a draft save from a publish */}
          {isPublished ? (
            <form.SubmitButton theme="dark" value="publish">
              <span>
                Update<span className="max-sm:hidden"> Project</span>
              </span>
            </form.SubmitButton>
          ) : (
            <>
              {/* First, so Enter saves a draft rather than publishing. Skips the browser's check of
                  required fields, as a draft needs only a title, which the server checks. */}
              <form.SubmitButton className="max-sm:px-2" formNoValidate theme="light" value="draft">
                <span>
                  Save<span className="max-sm:hidden"> Draft</span>
                </span>
              </form.SubmitButton>
              <form.SubmitButton theme="dark" value="publish">
                <span>
                  Submit<span className="max-sm:hidden"> Project</span>
                </span>
              </form.SubmitButton>
            </>
          )}
          {projectID && (
            <>
              <Dropdown
                label={<span className="sr-only">More actions</span>}
                options={[
                  {
                    label: "Delete project",
                    onClick: () => setDeleteOpen(true),
                    theme: "ghost",
                    className: "w-full text-red-600",
                  },
                ]}
                popoverClassName="items-stretch gap-0 rounded-lg border border-gray-200 bg-white p-1 shadow-md"
                shape="pill"
                size="icon"
                theme="ghost"
                trigger={{
                  triggerClassName: "size-8 sm:size-10",
                  triggerIcon: <EllipsisHorizontalIcon aria-hidden className="size-5 sm:size-6" />,
                }}
              />
              <DeleteProjectDialog
                onClose={() => setDeleteOpen(false)}
                open={deleteOpen}
                projectID={projectID}
              />
            </>
          )}
        </div>
      </div>
    )
  },
})
