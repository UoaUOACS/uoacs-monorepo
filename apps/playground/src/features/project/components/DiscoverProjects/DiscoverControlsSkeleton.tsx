import { Skeleton } from "@uoacs/ui"
import { discoverProjectsVariants } from "./DiscoverProjects.variants"

/**
 * A loading placeholder with the same layout as {@link DiscoverControlsView}.
 */
export const DiscoverControlsSkeleton = () => {
  const { header, controls } = discoverProjectsVariants()

  return (
    <div className={header()}>
      <div className={controls()}>
        {/* Matches SearchBar */}
        <Skeleton className="h-14 rounded-3xl md:h-16" />
        {/* Matches ProjectSortDropdown */}
        <Skeleton className="h-6.5 w-25 shrink-0 md:h-8.5" />
      </div>
    </div>
  )
}
