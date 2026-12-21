"use client"

import { getTabPanelProps, Tabs } from "@uoacs/ui"
import { Activity, type ReactNode, useId, useState } from "react"
import { type ProfileTabsVariants, profileTabsVariants } from "./ProfileTabs.variants"

export type ProfileTab = {
  /**
   * Must not contain spaces, because it is used in element IDs.
   */
  id: string
  label: string
  /**
   * Pass `null` or an `EmptyState` for a tab with nothing to show.
   */
  content: ReactNode
}

interface ProfileTabsProps {
  tabs: ProfileTab[]
  defaultTabId?: string
  /**
   * `horizontal` centres the tabs above the panel, `vertical` lists them beside it.
   */
  orientation?: ProfileTabsVariants["orientation"]
}

export const ProfileTabs = ({
  tabs,
  defaultTabId,
  orientation = "horizontal",
}: ProfileTabsProps) => {
  const tabsId = useId()
  const [selected, setSelected] = useState(defaultTabId ?? tabs[0]?.id)
  const { root, list, panels } = profileTabsVariants({ orientation })

  // A link can open a tab with `?tab=`, which is stale once another tab is picked, so drop it
  const selectTab = (id: string) => {
    setSelected(id)
    const url = new URL(window.location.href)
    if (!url.searchParams.has("tab")) return
    url.searchParams.delete("tab")
    window.history.replaceState(null, "", url)
  }

  return (
    <div className={root()}>
      <Tabs
        activeTab={selected}
        className={list()}
        id={tabsId}
        onTabChange={selectTab}
        orientation={orientation}
        tabs={tabs.map(({ id, label }) => ({ value: id, label }))}
      />
      {orientation === "horizontal" && (
        <div aria-hidden="true" className="h-px bg-linear-to-r from-pink-300 to-blue-400" />
      )}
      <div className={panels()}>
        {/* Hidden panels keep their state (such as form input) but skip rendering work */}
        {tabs.map(({ id, content }) => (
          <Activity key={id} mode={id === selected ? "visible" : "hidden"}>
            <section {...getTabPanelProps(tabsId, id)}>{content}</section>
          </Activity>
        ))}
      </div>
    </div>
  )
}
