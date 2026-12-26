import { Dropdown } from "@uoacs/ui"
import { PROJECT_SORT_OPTIONS } from "@/features/project/project.constants"
import { ProjectSort } from "@/features/project/types/enums"

interface ProjectSortDropdownProps {
  sort: ProjectSort
  /**
   * Builds the link for a sort, so the dropdown can keep whatever else is in the page's URL.
   */
  getSortHref: (sort: ProjectSort) => string
  /**
   * Goes to a sort in place of its link, which still opens in a new tab
   */
  onSelect?: (sort: ProjectSort) => void
  /**
   * Whether following a sort link scrolls the page. Defaults to `true`.
   */
  scroll?: boolean
}

/**
 * The sort menu for a list of projects. Each option links to the first page of the new sort.
 */
export const ProjectSortDropdown = ({
  sort,
  getSortHref,
  onSelect,
  scroll,
}: ProjectSortDropdownProps) => (
  <Dropdown
    className="rounded-sm border border-gray-300 font-cartograph text-sm hover:border-gray-400 aria-expanded:border-gray-400"
    label={
      <span className="whitespace-nowrap">
        <span className="sr-only">Sort by </span>
        {PROJECT_SORT_OPTIONS[sort].label}
      </span>
    }
    options={Object.values(ProjectSort).map((value) => ({
      active: value === sort,
      href: getSortHref(value),
      label: PROJECT_SORT_OPTIONS[value].label,
      // Only for a link followed in this tab, so a sort opened in a new tab leaves
      // this one as it is
      onNavigate:
        onSelect &&
        ((event) => {
          event.preventDefault()
          onSelect(value)
        }),
      scroll,
    }))}
    theme="ghost"
  />
)
