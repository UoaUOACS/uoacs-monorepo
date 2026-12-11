"use client"

import { EllipsisHorizontalIcon } from "@heroicons/react/24/outline"
import { Button, Dropdown, type DropdownProps, Tabs } from "@uoacs/ui"
import { cn } from "@uoacs/ui/utils"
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
      // Phones scroll the tabs sideways when the row is narrow. Wider screens center them.
      <div className="sticky top-0 z-40 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 bg-white py-3 md:grid-cols-[1fr_auto_1fr]">
        <form.Subscribe selector={(state) => state.values.pageContent.length}>
          {(blockCount) => (
            <Tabs
              activeTab={mode}
              aria-label="Editor mode"
              // Room for the indicator's overhang, so it lines up with the card's edge
              className="col-start-1 row-start-1 flex-nowrap px-1 max-md:justify-start max-md:overflow-x-auto max-md:py-1 md:col-start-2"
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
              <p
                className="col-span-2 row-start-2 text-sm text-red-600 md:col-span-1 md:col-start-1 md:row-start-1"
                role="alert"
              >
                {error}
                {fieldCount > 0 && ` (${fieldCount})`}
              </p>
            )}
          </form.Subscribe>
        )}
        <div className={cn(group, "col-start-2 row-start-1 justify-self-end md:col-start-3")}>
          <Button className="max-sm:hidden" onClick={discard} theme="ghost">
            Discard Changes
          </Button>
          <form.SubmitButton theme="dark">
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
