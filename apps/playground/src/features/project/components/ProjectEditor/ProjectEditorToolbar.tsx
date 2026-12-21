"use client"

import { EllipsisHorizontalIcon } from "@heroicons/react/24/outline"
import { Button, Dropdown, type DropdownProps, Tabs } from "@uoacs/ui"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { DeleteProjectDialog } from "@/features/project/components/DeleteProjectDialog/DeleteProjectDialog"
import { projectFormOptions } from "@/features/project/editor/projectForm.options"
import { withForm } from "@/lib/form/useAppForm"
import { Routes } from "@/lib/routes"

const group = "flex items-center gap-x-1 sm:gap-x-4"

type MenuOption = DropdownProps["options"][number]

const MoreActionsMenu = ({ options }: { options: MenuOption[] }) => (
  <Dropdown
    aria-label="More actions"
    className="size-8 sm:size-10"
    indicator={false}
    label={<EllipsisHorizontalIcon aria-hidden className="size-5 sm:size-6" />}
    options={options}
    shape="pill"
    size="icon"
    theme="ghost"
  />
)

export type EditorMode = "edit" | "reorder" | "preview"

/**
 * Sticky actions above the editor: the editor mode, discard, save, and a menu with delete. A new
 * project or a draft can be saved as a draft or submitted; a published one is updated.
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
    mode: "edit" as EditorMode,
    /**
     * The ID prefix that links the mode tabs to the editor's panel
     */
    modeTabsID: "",
    onModeChange: (_mode: EditorMode) => {},
    /**
     * Called before Discard Changes leaves the page
     */
    onDiscard: undefined as (() => void) | undefined,
  },
  render: function Render({
    form,
    projectID,
    isPublished,
    mode,
    modeTabsID,
    onModeChange,
    onDiscard,
  }) {
    const router = useRouter()
    const [deleteOpen, setDeleteOpen] = useState(false)

    // Client navigation, so the unsaved changes warning does not show. A draft has no public page,
    // so it goes back to the profile like a new project.
    const discard = () => {
      onDiscard?.()
      router.push(projectID && isPublished ? Routes.PROJECTS.ID(projectID) : Routes.PROFILE.ROOT)
    }
    const discardOption: MenuOption = {
      label: "Discard changes",
      onClick: discard,
    }
    const deleteOptions: MenuOption[] = projectID
      ? [
          {
            label: "Delete project",
            onClick: () => setDeleteOpen(true),
            tone: "destructive",
          },
        ]
      : []

    return (
      <div className="sticky top-0 z-40 flex flex-wrap items-center gap-x-4 gap-y-2 bg-white py-3">
        <form.Subscribe selector={(state) => state.values.pageContent.length}>
          {(blockCount) => (
            <Tabs
              activeTab={mode}
              aria-label="Editor mode"
              // Scrolls instead of wrapping; the padding fits the indicator's overhang
              className="min-w-0 flex-1 flex-nowrap justify-start overflow-x-auto p-1 max-sm:gap-x-4"
              id={modeTabsID}
              onTabChange={onModeChange}
              tabs={[
                { value: "edit", label: "Edit" },
                {
                  value: "reorder",
                  label: "Reorder",
                  disabledReason: blockCount < 2 ? "Add two or more blocks" : undefined,
                },
                { value: "preview", label: "Preview" },
              ]}
            />
          )}
        </form.Subscribe>
        <div className={group}>
          <Button className="max-sm:hidden" onClick={discard} theme="ghost">
            Discard Changes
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
          {/* Two menus, as a hidden option would break the menu's arrow key focus */}
          <div className="sm:hidden">
            <MoreActionsMenu options={[discardOption, ...deleteOptions]} />
          </div>
          {projectID && (
            <>
              <div className="max-sm:hidden">
                <MoreActionsMenu options={deleteOptions} />
              </div>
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
