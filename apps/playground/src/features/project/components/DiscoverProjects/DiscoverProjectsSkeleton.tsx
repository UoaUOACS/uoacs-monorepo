import { cn } from "@uoacs/ui/utils"
import { PaginatedProjectGridSkeleton } from "../PaginatedProjectGrid/PaginatedProjectGridSkeleton"
import { discoverProjectsVariants } from "./DiscoverProjects.variants"

/**
 * A loading placeholder with the same layout as {@link DiscoverProjectsView}. Each part is sized
 * by the same classes as the content it stands in for, so nothing moves when the content loads.
 */
export const DiscoverProjectsSkeleton = () => {
  const { root } = discoverProjectsVariants()

  return (
    <div className={cn(root())}>
      <PaginatedProjectGridSkeleton />
    </div>
  )
}
