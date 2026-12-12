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

  return (
    <div className={root()}>
      <Tabs
        activeTab={selected}
        className={list()}
        id={tabsId}
        onTabChange={setSelected}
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
