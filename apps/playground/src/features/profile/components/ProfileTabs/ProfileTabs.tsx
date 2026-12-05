"use client"

import { type ReactNode, useState } from "react"
import { type ProfileTabsVariants, profileTabsVariants } from "./ProfileTabs.variants"

export type ProfileTab = {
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
  const [selected, setSelected] = useState(defaultTabId ?? tabs[0]?.id)
  const { root, list, tab, panels } = profileTabsVariants({ orientation })

  return (
    <div className={root()}>
      <div aria-orientation={orientation ?? undefined} className={list()} role="tablist">
        {tabs.map(({ id, label }) => (
          <button
            aria-controls={`profile-panel-${id}`}
            aria-selected={id === selected}
            className={tab({ active: id === selected })}
            id={`profile-tab-${id}`}
            key={id}
            onClick={() => setSelected(id)}
            role="tab"
            type="button"
          >
            {label}
          </button>
        ))}
      </div>
      {orientation === "horizontal" && (
        <div aria-hidden="true" className="h-px bg-linear-to-r from-pink-300 to-blue-400" />
      )}
      <div className={panels()}>
        {/* All panels stay mounted so form state survives switching tabs */}
        {tabs.map(({ id, content }) => (
          <section
            aria-labelledby={`profile-tab-${id}`}
            hidden={id !== selected}
            id={`profile-panel-${id}`}
            key={id}
            role="tabpanel"
          >
            {content}
          </section>
        ))}
      </div>
    </div>
  )
}
