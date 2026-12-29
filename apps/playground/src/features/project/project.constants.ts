import type { Sort, Where } from "payload"
import { ProjectSort } from "./types/enums"

/**
 * How many projects to show per page of the Discover section.
 */
export const PROJECTS_PER_PAGE = 9

/**
 * How many projects the home page's featured carousel shows.
 */
export const FEATURED_PROJECTS_COUNT = 3

/**
 * Author name shown on a project card when the project's author can't be loaded.
 */
export const UNKNOWN_AUTHOR_NAME = "Unknown author"

export const DEFAULT_PROJECT_SORT = ProjectSort.POPULAR

// Payload's `exists` still matches a text field saved as `null`, and an emptied one may be ""
const isSet = (field: string): Where => ({
  and: [
    { [field]: { exists: true } },
    { [field]: { not_equals: null } },
    { [field]: { not_equals: "" } },
  ],
})

const POPULAR_SORT: Sort = ["-likeCount", "-createdAt"]

/**
 * Sort and filter options in the order they appear in the sort dropdown, mapped to Payload's
 * `sort` syntax. Awards and Hackathons also filter, to projects with an award or a hackathon, and
 * show the most liked of those first. Popular breaks ties by newest first, so projects with the
 * same like count keep a stable order across pages.
 */
export const PROJECT_SORT_OPTIONS: Record<
  ProjectSort,
  { label: string; payloadSort: Sort; where?: Where }
> = {
  [ProjectSort.POPULAR]: { label: "Popular", payloadSort: POPULAR_SORT },
  [ProjectSort.RECENT]: { label: "Recent", payloadSort: "-createdAt" },
  [ProjectSort.A_TO_Z]: { label: "A-Z", payloadSort: "name" },
  [ProjectSort.Z_TO_A]: { label: "Z-A", payloadSort: "-name" },
  [ProjectSort.AWARDS]: { label: "Awards", payloadSort: POPULAR_SORT, where: isSet("awardType") },
  [ProjectSort.HACKATHONS]: {
    label: "Hackathons",
    payloadSort: POPULAR_SORT,
    where: isSet("hackathon"),
  },
}

export const PROJECT_TITLE_MAX_LENGTH = 40

export const PROJECT_SUMMARY_MAX_LENGTH = 200

/**
 * Most characters in a hackathon's name
 */
export const HACKATHON_NAME_MAX_LENGTH = 40

/**
 * Most blocks a project page can have.
 */
export const PROJECT_MAX_BLOCKS = 50

/**
 * Most collaborators a project can credit, so only real collaborators are added
 */
export const PROJECT_MAX_COLLABORATORS = 10

/**
 * Most tags a project can have, so its tags stay a useful summary
 */
export const PROJECT_MAX_TAGS = 10

/**
 * Most collaborator pictures shown overlapping before the rest are only counted
 */
export const COLLABORATORS_MAX_STACKED_AVATARS = 3

export const IMAGE_GRID_MAX_IMAGES = 12

/**
 * Most characters in an image grid image's title, which is also its alt text
 */
export const IMAGE_TITLE_MAX_LENGTH = 120

/**
 * Most characters of text in one text block, not counting formatting.
 */
export const TEXT_BLOCK_MAX_CHARACTERS = 2000

/**
 * Largest image a member can upload. Under the 5MB server action body limit, which also counts the
 * multipart overhead.
 */
export const MEDIA_MAX_BYTES = 4 * 1024 * 1024

export const MEDIA_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"]

/**
 * Smallest short side, in px, of an image a member can upload
 */
export const MEDIA_MIN_DIMENSION = 320

/**
 * Largest long side divided by short side of an image a member can upload
 */
export const MEDIA_MAX_ASPECT_RATIO = 3

/**
 * Longest side, in px, that the editor scales an image down to before it uploads it
 */
export const MEDIA_UPLOAD_MAX_DIMENSION = 2400

/**
 * A GitHub repo link, e.g. `https://github.com/owner/repo`. Owners are up to 39 letters, digits
 * and single hyphens, not at either end; repos may also have `.` and `_`, but cannot be `.` or `..`.
 */
export const GITHUB_REPO_URL_PATTERN =
  /^https:\/\/github\.com\/[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}\/(?!\.{1,2}\/?$)[\w.-]+\/?$/i

/**
 * A website's hostname: labels of letters, digits and hyphens (not at either end, up to 63
 * characters), each followed by a dot, then a domain ending like `com`, or `xn--…` for an
 * internationalised one. Rejects hosts like `.com`, `a..com` and `-a.com`.
 */
export const WEBSITE_HOSTNAME_PATTERN =
  /^([a-z\d]([a-z\d-]{0,61}[a-z\d])?\.)+([a-z]{2,}|xn--[a-z\d-]+)$/i

/**
 * Max length of a link a user can add to a project
 */
export const PROJECT_LINK_MAX_LENGTH = 150
