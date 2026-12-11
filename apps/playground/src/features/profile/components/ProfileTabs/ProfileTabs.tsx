"use client"

import { getTabPanelProps, Tabs } from "@uoacs/ui"
import { type ReactNode, useId, useState } from "react"
import { PROFILE_TABS, type ProfileTab } from "@/features/profile/profile.constants"

interface ProfileTabsProps {
  /**
   * The content of each visible tab. A tab without a panel is hidden; pass `null` or an
   * `EmptyState` for a visible tab with nothing to show.
   */
  panels: Partial<Record<ProfileTab, ReactNode>>
}

export const ProfileTabs = ({ panels }: ProfileTabsProps) => {
  const tabs = PROFILE_TABS.filter((tab) => tab in panels)
  const tabsId = useId()
  const [selected, setSelected] = useState<ProfileTab>(tabs[0])

  return (
    <div className="flex w-full flex-col gap-8">
      <Tabs
        activeTab={selected}
        id={tabsId}
        onTabChange={setSelected}
        tabs={tabs.map((tab) => ({ value: tab, label: tab }))}
      />
      <div aria-hidden="true" className="h-px bg-linear-to-r from-pink-300 to-blue-400" />
      <section {...getTabPanelProps(tabsId, selected)}>{panels[selected]}</section>
    </div>
  )
}
