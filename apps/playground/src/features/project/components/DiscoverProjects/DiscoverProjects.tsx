import { AnimatedSuspense } from "@uoacs/ui"
import { redirect, unstable_rethrow } from "next/navigation"
import type { SearchParams } from "nuqs/server"
import { getCurrentMember, searchMembersByName } from "@/features/member/member.queries"
import { getDiscoverHref, loadDiscoverParams } from "@/features/project/helpers/discover"
import { getLikedProjectIDs } from "@/features/project/like.queries"
import { getProjectsCached, searchProjects } from "@/features/project/project.queries"
import { DiscoverProjectsSkeleton } from "./DiscoverProjectsSkeleton"
import { DiscoverProjectsView } from "./DiscoverProjectsView"

interface DiscoverProjectsProps {
  /**
   * The page's search params, which hold the search, tags, sort and page.
   */
  searchParams: Promise<SearchParams>
}

const logLikesError = (err: unknown) => {
  console.error("[DiscoverProjects] failed to load liked projects", { error: err })
}

const logMembersError = (err: unknown) => {
  console.error("[DiscoverProjects] failed to search members", { error: err })
}

const DiscoverProjectsContent = async ({ searchParams }: DiscoverProjectsProps) => {
  const state = await loadDiscoverParams(searchParams)
  const { q, ...rest } = state
  // Without search text, the page is cached
  const [{ projects, totalPages }, members] = await Promise.all([
    q ? searchProjects(state) : getProjectsCached(rest),
    // A failed member search shows no members, rather than losing the projects too
    q
      ? searchMembersByName(q).catch((err) => {
          unstable_rethrow(err)
          logMembersError(err)
          return []
        })
      : [],
  ])

  // Send pages past the end, e.g. from an old link after projects were removed, to the last page
  if (totalPages > 0 && state.page > totalPages) {
    redirect(getDiscoverHref({ ...state, page: totalPages }))
  }

  // Not awaited, so the grid render isn't blocked and can be done purely under cached fetches
  const likedIDs = getCurrentMember()
    .then((member) =>
      getLikedProjectIDs(
        member,
        projects.map((project) => project.id),
      ),
    )
    .catch((err) => {
      logLikesError(err)
      return []
    })

  return (
    <DiscoverProjectsView
      {...state}
      likedIDs={likedIDs}
      members={members}
      projects={projects}
      totalPages={totalPages}
    />
  )
}

/**
 * The home page's Discover section: a searchable, filterable, sortable, paginated list of
 * projects, and the members that match the search. It reads its state from the URL and fetches the
 * matching page of projects.
 */
export const DiscoverProjects = ({ searchParams }: DiscoverProjectsProps) => (
  <AnimatedSuspense fallback={<DiscoverProjectsSkeleton />}>
    <DiscoverProjectsContent searchParams={searchParams} />
  </AnimatedSuspense>
)
