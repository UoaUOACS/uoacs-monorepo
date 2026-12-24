"use client"

import { getTabPanelProps, Tabs } from "@uoacs/ui"
import { useQueryState } from "nuqs"
import { Activity, type ReactNode, useEffect, useId, useState } from "react"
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
   * More tabs, appended after `tabs` once the promise resolves, in the same view. The base
   * tabs render while it is pending, so slow tabs do not hold the rest back, e.g. the owner's
   * Drafts tab waiting on the session.
   *
   * The promise must be stable across renders — e.g. created in a server component and
   * passed down. A replacement promise keeps the previous tabs until it settles, so one
   * made during a client render would restart the wait on every render. Removing the
   * prop clears the streamed tabs.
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
  const tabsId = useId()
  const [tab, setTab] = useQueryState("tab")
  const defaultID = defaultTabId ?? tabs[0]?.id
  // Starts empty, so the base tabs render on the server and first client render alike
  const [streamed, setStreamed] = useState<ProfileTab[]>([])

  // Appends in this same view once the promise resolves, so the selection and every panel's
  // state survive. A replacement promise keeps the previous tabs until it settles — server
  // re-renders send a new one each time, and clearing eagerly would remount the streamed
  // panels on every one — while removing the prop clears them outright, and a rejection
  // degrades to none. The cancelled flag drops updates from a promise replaced before it
  // settled.
  useEffect(() => {
    if (!moreTabs) {
      setStreamed([])
      return
    }
    let cancelled = false
    moreTabs.then(
      (resolved) => {
        if (!cancelled) setStreamed(resolved)
      },
      () => {
        if (!cancelled) setStreamed([])
      },
    )
    return () => {
      cancelled = true
    }
  }, [moreTabs])

  const allTabs = [...tabs, ...streamed]
  // The tabs can change between renders, e.g. the owner's Drafts tab vanishing on sign-out,
  // so ignore a selection that no longer exists
  const selectedId = allTabs.find(({ id }) => id === tab)?.id ?? defaultID
  const { root, list, panels } = profileTabsVariants({ orientation })

  return (
    <div className={root()}>
      <Tabs
        activeTab={selectedId}
        className={list()}
        id={tabsId}
        onTabChange={(id) => setTab(id === defaultID ? null : id)}
        orientation={orientation}
        tabs={allTabs.map(({ id, label }) => ({ value: id, label }))}
      />
      {orientation === "horizontal" && (
        <div aria-hidden="true" className="h-px bg-linear-to-r from-pink-300 to-blue-400" />
      )}
      <div className={panels()}>
        {/* Hidden panels keep their state (such as form input) but skip rendering work */}
        {allTabs.map(({ id, content }) => (
          <Activity key={id} mode={id === selectedId ? "visible" : "hidden"}>
            <section {...getTabPanelProps(tabsId, id)}>{content}</section>
          </Activity>
        ))}
      </div>
    </div>
  )
}
