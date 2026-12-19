"use client"

import { EllipsisHorizontalIcon, PlusIcon } from "@heroicons/react/24/outline"
import { Dropdown, type DropdownOption } from "@uoacs/ui"
import { Routes } from "@/lib/routes"

const MENU_OPTIONS: DropdownOption[] = [
  {
    href: Routes.PROJECTS.CREATE,
    icon: <PlusIcon aria-hidden="true" className="size-4" />,
    label: "Create new project",
  },
]

/**
 * The profile owner's circular "..." menu, to the right of the edit button.
 */
export const ProfileHeaderMenu = () => (
  <Dropdown
    aria-label="Profile options"
    indicator={false}
    label={<EllipsisHorizontalIcon aria-hidden="true" className="size-6" />}
    options={MENU_OPTIONS}
    shape="pill"
    size="icon"
    surface="floating"
    theme="dark"
  />
)
