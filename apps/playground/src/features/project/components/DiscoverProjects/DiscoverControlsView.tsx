import Form from "next/form"
import {
  DISCOVER_ID,
  type DiscoverState,
  getDiscoverHref,
} from "@/features/project/helpers/discover"
import { DEFAULT_PROJECT_SORT } from "@/features/project/project.constants"
import { SearchBar } from "@/features/search/components/SearchBar/SearchBar"
import { Routes } from "@/lib/routes"
import { ProjectSortDropdown } from "../ProjectSortDropdown/ProjectSortDropdown"
import { discoverProjectsVariants } from "./DiscoverProjects.variants"
import { DiscoverTagFilter } from "./DiscoverTagFilter"

type DiscoverControlsViewProps = Pick<DiscoverState, "q" | "tags" | "sort">

/**
 * The Discover section's search bar, sort menu and tag filter. {@link DiscoverControls} reads
 * their state; this component only renders it.
 */
export const DiscoverControlsView = ({ q, tags, sort }: DiscoverControlsViewProps) => {
  const { header, controls, filters } = discoverProjectsVariants()

  return (
    <div className={header()} id={DISCOVER_ID}>
      <div className={controls()}>
        {/* A search goes to the first page, keeping the tags and sort */}
        <Form action={Routes.HOME} className="w-full" scroll={false}>
          {/* Keyed so the field shows the URL's search after back and forward */}
          <SearchBar defaultValue={q} key={q} name="q" />
          {tags.length > 0 && <input name="tags" type="hidden" value={tags.join(",")} />}
          {sort !== DEFAULT_PROJECT_SORT && <input name="sort" type="hidden" value={sort} />}
        </Form>
        <ProjectSortDropdown
          getSortHref={(value) => getDiscoverHref({ q, tags, sort: value })}
          scroll={false}
          sort={sort}
        />
      </div>
      <div className={filters()}>
        <DiscoverTagFilter q={q} sort={sort} tags={tags} />
      </div>
    </div>
  )
}
