import { EmptyState } from "@uoacs/ui"
import { cn } from "@uoacs/ui/utils"
import { useId } from "react"
import { MemberSearchResults } from "@/features/member/components/MemberSearchResults/MemberSearchResults"
import type { MemberSummary } from "@/features/member/member.types"
import {
  type DiscoverState,
  getDiscoverHref,
  isFiltered,
} from "@/features/project/helpers/discover"
import type { Project } from "@/payload/payload-types"
import { PaginatedProjectGrid } from "../PaginatedProjectGrid/PaginatedProjectGrid"
import { discoverProjectsVariants } from "./DiscoverProjects.variants"
import { ScrollIntoViewOnPageChange } from "./ScrollIntoViewOnPageChange"

interface DiscoverProjectsViewProps extends DiscoverState {
  projects: Omit<Project, "pageContent">[]
  /** Members that match the search text, shown above the projects */
  members?: MemberSummary[]
  /** IDs of the projects the signed-in member has liked, streamed in after the grid */
  likedIDs?: Promise<string[]>
  totalPages: number
  className?: string
}

/**
 * The Discover section's layout: the members that match the search, then the current page of
 * projects and pagination. The search bar, tags and sort menu are in {@link DiscoverControls}, so
 * the home page can place them with the hero. {@link DiscoverProjects} fetches the data; this
 * component only renders it.
 */
export const DiscoverProjectsView = ({
  q,
  tags,
  sort,
  page,
  projects,
  members = [],
  likedIDs,
  totalPages,
  className,
}: DiscoverProjectsViewProps) => {
  const { root, heading } = discoverProjectsVariants({ searching: Boolean(q) })
  const headingId = useId()
  const sectionId = useId()

  return (
    <section aria-labelledby={headingId} className={cn(root(), className)} id={sectionId}>
      {/* Page links don't scroll, so this brings the section back into view instead of the top */}
      <ScrollIntoViewOnPageChange page={page} targetId={sectionId} />
      <h2 className={heading()} id={headingId}>
        {q ? `Results for "${q}"` : "Discover projects"}
      </h2>
      <MemberSearchResults members={members} />
      {projects.length === 0 && isFiltered({ q, tags, sort }) ? (
        <EmptyState
          description="Try a different search, fewer tags or another filter."
          title="No projects found"
        />
      ) : (
        <PaginatedProjectGrid
          getPageHref={(target) => getDiscoverHref({ q, tags, sort, page: target })}
          likedIDs={likedIDs}
          page={page}
          // Neighbouring pages are only cached without search text
          prefetchNeighbours={!q}
          projects={projects}
          scroll={false}
          totalPages={totalPages}
        />
      )}
    </section>
  )
}
