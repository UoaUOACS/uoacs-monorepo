import { AnimatedSuspense } from "@uoacs/ui"
import type { SearchParams } from "nuqs/server"
import { loadDiscoverParams } from "@/features/project/helpers/discover"
import { DiscoverControlsSkeleton } from "./DiscoverControlsSkeleton"
import { DiscoverControlsView } from "./DiscoverControlsView"

interface DiscoverControlsProps {
  /**
   * The page's search params, which hold the search, tags and sort.
   */
  searchParams: Promise<SearchParams>
}

const DiscoverControlsContent = async ({ searchParams }: DiscoverControlsProps) => {
  const { q, tags, sort } = await loadDiscoverParams(searchParams)
  return <DiscoverControlsView q={q} sort={sort} tags={tags} />
}

/**
 * The search bar, with its tags, and sort menu for the home page's Discover section. It's separate from
 * {@link DiscoverProjects} so the home page can place it with the hero.
 */
export const DiscoverControls = ({ searchParams }: DiscoverControlsProps) => (
  <AnimatedSuspense fallback={<DiscoverControlsSkeleton />}>
    <DiscoverControlsContent searchParams={searchParams} />
  </AnimatedSuspense>
)
