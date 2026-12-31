import { AnimatedSuspense } from "@uoacs/ui"
import { getFeaturedProjectsCached } from "@/features/project/project.queries"
import { FeaturedProjectsCarousel } from "./FeaturedProjectsCarousel"
import { FeaturedProjectsSkeleton } from "./FeaturedProjectsSkeleton"

/**
 * Fetches the featured projects and renders {@link FeaturedProjectsCarousel}
 *
 * Async server component, so render inside a Suspense boundary (see {@link FeaturedProjectsSkeleton})
 */
const FeaturedProjectsContent = async () => {
  const projects = await getFeaturedProjectsCached()

  // A carousel of one slide cannot move, so hide the section until there is something to browse
  if (projects.length < 2) return null

  return <FeaturedProjectsCarousel projects={projects} />
}

/**
 * The home page's Featured section: a self-advancing carousel of the newest projects.
 */
export const FeaturedProjects = () => (
  <AnimatedSuspense fallback={<FeaturedProjectsSkeleton />}>
    <FeaturedProjectsContent />
  </AnimatedSuspense>
)
