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
  const { root, heading, projects: projectsClass, projectsHeading } = discoverProjectsVariants()
  const headingId = useId()
  const projectsHeadingId = useId()
  const sectionId = useId()

  const results =
    projects.length === 0 && isFiltered({ q, tags, sort }) ? (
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
    )

  return (
    <section aria-labelledby={headingId} className={cn(root(), className)} id={sectionId}>
      {/* Page links don't scroll, so this brings the section back into view instead of the top */}
      <ScrollIntoViewOnPageChange page={page} targetId={sectionId} />
      <h2 className={heading()} id={headingId}>
        {q ? "Search results" : "Discover projects"}
      </h2>
      {/* Only a search looks for members */}
      {q ? <MemberSearchResults members={members} /> : null}
      {/* A search shows members too, so its projects get their own heading */}
      {q ? (
        <section aria-labelledby={projectsHeadingId} className={projectsClass()}>
          <h3 className={projectsHeading()} id={projectsHeadingId}>
            Projects
          </h3>
          {results}
        </section>
      ) : (
        results
      )}
    </section>
  )
}
