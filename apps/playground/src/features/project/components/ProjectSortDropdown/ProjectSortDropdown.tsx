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
   * Called with the sort whose link is being followed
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
      onClick: onSelect && (() => onSelect(value)),
      scroll,
    }))}
    theme="ghost"
  />
)
