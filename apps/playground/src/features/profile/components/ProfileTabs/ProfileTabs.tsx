"use client"

import { getTabPanelProps, Tabs } from "@uoacs/ui"
import { Activity, type ReactNode, Suspense, use, useId, useState } from "react"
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
  /**
   * More tabs, appended after `tabs` once they resolve. The base tabs render while they are
   * pending, so slow tabs do not hold the rest back, e.g. the owner's Drafts tab waiting on
   * the session.
   */
  moreTabs?: Promise<ProfileTab[]>
  defaultTabId?: string
  /**
   * `horizontal` centres the tabs above the panel, `vertical` lists them beside it.
   */
  orientation?: ProfileTabsVariants["orientation"]
}

export const ProfileTabs = ({
  tabs,
  moreTabs,
  defaultTabId,
  orientation = "horizontal",
}: ProfileTabsProps) => {
  const view = <ProfileTabsView defaultTabId={defaultTabId} orientation={orientation} tabs={tabs} />

  return moreTabs ? (
    // The fallback is the same view without the streamed tabs, so switching to them only
    // appends tabs to what is already showing
    <Suspense fallback={view}>
      <StreamedTabs
        defaultTabId={defaultTabId}
        moreTabs={moreTabs}
        orientation={orientation}
        tabs={tabs}
      />
    </Suspense>
  ) : (
    view
  )
}

const StreamedTabs = ({
  tabs,
  moreTabs,
  ...rest
}: ProfileTabsProps & { moreTabs: Promise<ProfileTab[]> }) => {
  const streamed = use(moreTabs)
  return <ProfileTabsView tabs={[...tabs, ...streamed]} {...rest} />
}

const ProfileTabsView = ({
  tabs,
  defaultTabId,
  orientation = "horizontal",
}: Omit<ProfileTabsProps, "moreTabs">) => {
  const tabsId = useId()
  const [selected, setSelected] = useState(defaultTabId ?? tabs[0]?.id)
  // The tabs can change between renders, e.g. the owner's Drafts tab vanishing on sign-out,
  // so ignore a selection that no longer exists
  const selectedId = tabs.some(({ id }) => id === selected) ? selected : tabs[0]?.id
  const { root, list, panels } = profileTabsVariants({ orientation })

  return (
    <div className={root()}>
      <Tabs
        activeTab={selectedId}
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
          <Activity key={id} mode={id === selectedId ? "visible" : "hidden"}>
            <section {...getTabPanelProps(tabsId, id)}>{content}</section>
          </Activity>
        ))}
      </div>
    </div>
  )
}
