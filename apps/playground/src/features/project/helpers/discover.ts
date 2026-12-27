import {
  createLoader,
  createSerializer,
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  parseAsStringEnum,
  parseAsStringLiteral,
  type SearchParams,
} from "nuqs/server"
import { type ProjectTag, projectTags } from "@/features/project/constants/tags.constants"
import { DEFAULT_PROJECT_SORT, PROJECT_SORT_OPTIONS } from "@/features/project/project.constants"
import { ProjectSort } from "@/features/project/types/enums"
import { Routes } from "@/lib/routes"

/**
 * The ID of the Discover section's controls, which `Routes.DISCOVER` links to
 */
export const DISCOVER_ID = "discover"

/**
 * The Discover section's search and filters, as stored in the URL.
 */
export interface DiscoverState {
  /**
   * The search text, matched against project names and summaries, and member names
   */
  q: string
  /**
   * Only projects with every one of these tags are shown
   */
  tags: ProjectTag[]
  sort: ProjectSort
  page: number
}

/**
 * URL search param parsers for the Discover section. Missing or invalid values fall back to the
 * defaults, and unknown tags are dropped.
 */
export const discoverParsers = {
  q: parseAsString.withDefault(""),
  tags: parseAsArrayOf(parseAsStringLiteral(projectTags)).withDefault([]),
  sort: parseAsStringEnum<ProjectSort>(Object.values(ProjectSort)).withDefault(
    DEFAULT_PROJECT_SORT,
  ),
  page: parseAsInteger.withDefault(1),
}

const loadSearchParams = createLoader(discoverParsers)
const serialize = createSerializer(discoverParsers)

/**
 * Reads the Discover state from the page's search params.
 *
 * @param searchParams The page's search params.
 * @returns The search, tags, sort and page to show.
 */
export const loadDiscoverParams = async (
  searchParams: Promise<SearchParams> | SearchParams,
): Promise<DiscoverState> => {
  const { q, tags, sort, page } = loadSearchParams(await searchParams)
  return {
    q: q.trim(),
    // Deduped and in list order, so the same tags in any order share one cached result
    tags: projectTags.filter((tag) => tags.includes(tag)),
    sort,
    // parseAsInteger accepts zero and negative numbers, which aren't valid pages
    page: Math.max(page, 1),
  }
}

/**
 * Builds the URL for a Discover state, leaving out defaults so the plain home URL stays clean.
 * Omit `page` to go back to the first page, e.g. after changing the sort.
 *
 * @param state The search, tags, sort and page to link to.
 * @returns The home page URL with the matching search params.
 */
export const getDiscoverHref = (state: Partial<DiscoverState>) => serialize(Routes.HOME, state)

/**
 * Whether the state narrows the projects shown, so an empty result means nothing matched rather
 * than that there are no projects yet.
 */
export const isFiltered = ({ q, tags, sort }: Pick<DiscoverState, "q" | "tags" | "sort">) =>
  Boolean(q) || tags.length > 0 || Boolean(PROJECT_SORT_OPTIONS[sort].where)

export type GetDiscoverHref = typeof getDiscoverHref
