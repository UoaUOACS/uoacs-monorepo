import { Skeleton } from "@uoacs/ui"
import { cn } from "@uoacs/ui/utils"
import { PaginatedProjectGridSkeleton } from "../PaginatedProjectGrid/PaginatedProjectGridSkeleton"
import { discoverProjectsVariants } from "./DiscoverProjects.variants"

/**
 * A loading placeholder with the same layout as {@link DiscoverProjectsView}. Each part is sized
 * by the same classes as the content it stands in for, so nothing moves when the content loads.
 */
export const DiscoverProjectsSkeleton = () => {
  const { root, header, sort } = discoverProjectsVariants()

  return (
    <div className={cn(root())}>
      <div className={header()}>
        <div className="flex w-[80%] flex-col items-center justify-center gap-4 md:w-[70%] md:flex-row md:gap-10">
          {/* Matches SearchBar */}
          <Skeleton className="h-10 w-full rounded-md" />
          {/* Matches ProjectSortDropdown */}
          <Skeleton className={cn(sort(), "h-6.5 w-25 shrink-0 md:h-8.5")} />
        </div>
      </div>

      <PaginatedProjectGridSkeleton />
    </div>
  )
}
