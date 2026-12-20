import Form from "next/form"
import { getDiscoverHref } from "@/features/project/helpers/discover"
import type { ProjectSort } from "@/features/project/types/enums"
import { SearchBar } from "@/features/search/components/SearchBar/SearchBar"
import { Routes } from "@/lib/routes"
import { ProjectSortDropdown } from "../ProjectSortDropdown/ProjectSortDropdown"
import { discoverProjectsVariants } from "./DiscoverProjects.variants"

interface DiscoverControlsViewProps {
  sort: ProjectSort
}

/**
 * The Discover section's search bar and sort menu. {@link DiscoverControls} reads the sort; this
 * component only renders it.
 */
export const DiscoverControlsView = ({ sort }: DiscoverControlsViewProps) => {
  const { header, controls } = discoverProjectsVariants()

  return (
    <div className={header()}>
      <div className={controls()}>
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
  )
}
