"use client"

import { EllipsisHorizontalIcon } from "@heroicons/react/24/outline"
import { Dropdown, type DropdownProps } from "@uoacs/ui"

// TODO: The menu's real actions are not decided yet, so a placeholder stands in for them
const MENU_OPTIONS: DropdownProps["options"] = [
  {
    label: "Placeholder",
    theme: "dark",
  },
]

/**
 * The profile owner's circular "..." menu, to the right of the edit button. The menu's actions are
 * not decided yet, so it currently only shows a placeholder option.
 */
export const ProfileHeaderMenu = () => (
  <Dropdown
    label={
      <>
        <EllipsisHorizontalIcon aria-hidden="true" className="size-6" />
        <span className="sr-only">Profile options</span>
      </>
    }
    options={MENU_OPTIONS}
    shape="pill"
    size="icon"
    theme="dark"
    trigger={{ triggerIcon: false }}
  />
)
