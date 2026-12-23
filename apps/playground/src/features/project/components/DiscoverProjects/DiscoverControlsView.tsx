import {
  DISCOVER_ID,
  type DiscoverState,
  getDiscoverHref,
} from "@/features/project/helpers/discover"
import { ProjectSortDropdown } from "../ProjectSortDropdown/ProjectSortDropdown"
import { discoverProjectsVariants } from "./DiscoverProjects.variants"
import { DiscoverSearchBar } from "./DiscoverSearchBar"

type DiscoverControlsViewProps = Pick<DiscoverState, "q" | "tags" | "sort">

/**
 * The Discover section's search bar, with its tags, and sort menu. {@link DiscoverControls} reads
 * their state; this component only renders it.
 */
export const DiscoverControlsView = ({ q, tags, sort }: DiscoverControlsViewProps) => {
  const { header, controls } = discoverProjectsVariants()

  return (
    <div className={header()} id={DISCOVER_ID}>
      <div className={controls()}>
        <DiscoverSearchBar q={q} sort={sort} tags={tags} />
        <ProjectSortDropdown
          getSortHref={(value) => getDiscoverHref({ q, tags, sort: value })}
          scroll={false}
          sort={sort}
        />
      </div>
    </div>
  )
}
