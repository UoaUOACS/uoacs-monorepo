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
    label={<span className="sr-only">More actions</span>}
    options={options}
    popoverClassName="items-stretch gap-0 rounded-lg border border-gray-200 bg-white p-1 shadow-md"
    shape="pill"
    size="icon"
    theme="ghost"
    trigger={{
      triggerClassName: "size-8 sm:size-10",
      triggerIcon: <EllipsisHorizontalIcon aria-hidden className="size-5 sm:size-6" />,
    }}
  />
)

export type EditorMode = "edit" | "reorder" | "preview"

/**
 * Sticky actions above the editor: the editor mode, discard,
 * save, the save error, and a menu with delete
 */
export const ProjectEditorToolbar = withForm({
  ...projectFormOptions,
  props: {
    /**
     * Omitted for a project that is not saved yet
     */
    projectID: undefined as string | undefined,
    /**
     * The last failed save's summary, until the next save
     */
    error: undefined as string | undefined,
    mode: "edit" as EditorMode,
    /**
     * The ID prefix that links the mode tabs to the editor's panel
     */
    modeTabsID: "",
    onModeChange: (_mode: EditorMode) => {},
  },
  render: function Render({ form, projectID, error, mode, modeTabsID, onModeChange }) {
    const router = useRouter()
    const [deleteOpen, setDeleteOpen] = useState(false)

    // Client navigation, so the unsaved changes warning does not show
    const discard = () =>
      router.push(projectID ? Routes.PROJECTS.ID(projectID) : Routes.PROFILE.ROOT)
    const discardOption: MenuOption = {
      label: "Discard changes",
      onClick: discard,
      theme: "ghost",
      className: "w-full justify-end",
    }
    const deleteOptions: MenuOption[] = projectID
      ? [
          {
            label: "Delete project",
            onClick: () => setDeleteOpen(true),
            theme: "ghost",
            className: "w-full justify-end text-red-600",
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
        {error && (
          <form.Subscribe
            selector={(state) =>
              Object.values(state.fieldMeta).filter((meta) => meta?.errors.length).length
            }
          >
            {(fieldCount) => (
              <p className="text-sm text-red-600 max-sm:order-last max-sm:basis-full" role="alert">
                {error}
                {fieldCount > 0 && ` (${fieldCount})`}
              </p>
            )}
          </form.Subscribe>
        )}
        <div className={group}>
          <Button className="max-sm:hidden" onClick={discard} theme="ghost">
            Discard Changes
          </Button>
          <form.SubmitButton theme="dark">
            {/* One span, as the button spaces out its children */}
            <span>
              {projectID ? "Update" : "Create"}
              <span className="max-sm:hidden"> Project</span>
            </span>
          </form.SubmitButton>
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
