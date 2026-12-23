import { Skeleton } from "@uoacs/ui"
import { DISCOVER_ID } from "@/features/project/helpers/discover"
import { discoverProjectsVariants } from "./DiscoverProjects.variants"

/**
 * A loading placeholder with the same layout as {@link DiscoverControlsView}.
 */
export const DiscoverControlsSkeleton = () => {
  const { header, controls } = discoverProjectsVariants()

  return (
    // The same ID as the controls, so a link to `Routes.DISCOVER` has a target to scroll to on the
    // first render, before the controls stream in
    <div className={header()} id={DISCOVER_ID}>
      <div className={controls()}>
        {/* Matches SearchBar */}
        <Skeleton className="h-14 rounded-3xl md:h-16" />
        {/* Matches ProjectSortDropdown */}
        <Skeleton className="h-6.5 w-25 shrink-0 md:h-8.5" />
      </div>
    </div>
  )
}
