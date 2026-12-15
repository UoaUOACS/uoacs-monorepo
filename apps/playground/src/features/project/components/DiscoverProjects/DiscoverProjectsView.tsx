import { cn } from "@uoacs/ui/utils"
import Form from "next/form"
import { useId } from "react"
import { type DiscoverState, getDiscoverHref } from "@/features/project/helpers/discover"
import { SearchBar } from "@/features/search/components/SearchBar/SearchBar"
import { Routes } from "@/lib/routes"
import type { Project } from "@/payload/payload-types"
import { PaginatedProjectGrid } from "../PaginatedProjectGrid/PaginatedProjectGrid"
import { ProjectSortDropdown } from "../ProjectSortDropdown/ProjectSortDropdown"
import { discoverProjectsVariants } from "./DiscoverProjects.variants"
import { ScrollIntoViewOnPageChange } from "./ScrollIntoViewOnPageChange"

interface DiscoverProjectsViewProps extends DiscoverState {
  projects: Omit<Project, "pageContent">[]
  /** IDs of the projects the signed-in member has liked, streamed in after the grid */
  likedIDs?: Promise<string[]>
  totalPages: number
  className?: string
}

/**
 * The Discover section's layout: search and sort, the current page of projects, and pagination.
 * {@link DiscoverProjects} fetches the data; this component only renders it.
 */
export const DiscoverProjectsView = ({
  sort,
  page,
  projects,
  likedIDs,
  totalPages,
  className,
}: DiscoverProjectsViewProps) => {
  const { root, header, heading } = discoverProjectsVariants()
  const headingId = useId()
  const sectionId = useId()

  return (
    <section aria-labelledby={headingId} className={cn(root(), className)} id={sectionId}>
      {/* Page links don't scroll, so this brings the section back into view instead of the top */}
      <ScrollIntoViewOnPageChange page={page} targetId={sectionId} />
      <h2 className={heading()} id={headingId}>
        Discover projects
      </h2>
      <div className={header()}>
        <div className="flex w-[80%] flex-col items-center justify-center gap-4 md:w-[70%] md:flex-row md:gap-10">
          <Form action={Routes.SEARCH} className="w-full">
            <SearchBar name="q" />
          </Form>
          <ProjectSortDropdown
            getSortHref={(value) => getDiscoverHref({ sort: value })}
            scroll={false}
            sort={sort}
          />
        </div>
      </div>

      <PaginatedProjectGrid
        getPageHref={(target) => getDiscoverHref({ sort, page: target })}
        likedIDs={likedIDs}
        page={page}
        prefetchNeighbours
        projects={projects}
        scroll={false}
        totalPages={totalPages}
      />
    </section>
  )
}
