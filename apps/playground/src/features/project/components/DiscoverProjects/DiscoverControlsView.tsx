"use client"

import { DISCOVER_ID, type DiscoverState } from "@/features/project/helpers/discover"
import { ProjectSortDropdown } from "../ProjectSortDropdown/ProjectSortDropdown"
import { discoverProjectsVariants } from "./DiscoverProjects.variants"
import { DiscoverSearchBar } from "./DiscoverSearchBar"
import { useDiscoverControls } from "./useDiscoverControls"

type DiscoverControlsViewProps = Pick<DiscoverState, "q" | "tags" | "sort">

/**
 * The Discover section's search bar, with its tags, and sort menu. They share the search, tags and
 * sort being picked, so a change made while results load keeps the others. {@link DiscoverControls}
 * reads the loaded state from the URL.
 */
export const DiscoverControlsView = (loaded: DiscoverControlsViewProps) => {
  const { header, controls } = discoverProjectsVariants()
  const state = useDiscoverControls(loaded)

  return (
    <div className={header()} id={DISCOVER_ID}>
      <div className={controls()}>
        <DiscoverSearchBar
          onAddTag={state.addTag}
          onRemoveTag={state.removeTag}
          onSubmit={state.submit}
          onTextChange={state.type}
          sort={state.sort}
          tags={state.tags}
          text={state.text}
        />
        <ProjectSortDropdown
          getSortHref={state.getSortHref}
          onSelect={state.selectSort}
          scroll={false}
          sort={state.sort}
        />
      </div>
    </div>
  )
}
