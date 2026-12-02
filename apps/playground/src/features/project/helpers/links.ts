import {
  GITHUB_REPO_URL_PATTERN,
  PROJECT_LINK_MAX_LENGTH,
  WEBSITE_HOSTNAME_PATTERN,
} from "@/features/project/project.constants"

/*
 * Each returns `true`, or the message to show. Shared by the collection and the editor's schema, so
 * both accept the same links. They check the length too, as a custom `validate` replaces Payload's
 * own, which is what applies a field's `maxLength`.
 */

const LINK_TOO_LONG = `Links can be ${PROJECT_LINK_MAX_LENGTH} characters or fewer`

export const validateGithubURL = (url: string): true | string => {
  if (url.length > PROJECT_LINK_MAX_LENGTH) return LINK_TOO_LONG
  return (
    GITHUB_REPO_URL_PATTERN.test(url) ||
    "Enter a valid GitHub repo URL, like https://github.com/owner/repo"
  )
}

export const validateWebsiteURL = (url: string): true | string => {
  if (url.length > PROJECT_LINK_MAX_LENGTH) return LINK_TOO_LONG
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return "Enter a valid link"
  }
  if (parsed.protocol !== "https:") return "Enter a link starting with https://"
  // Anything before an `@` is a login, so `https://google.com@evil.com` goes to evil.com
  if (parsed.username || parsed.password) return "Enter a link without a username or password"
  // The parser allows hosts like `localhost`, `mysite` and `a..com`, so check the whole hostname
  return (
    WEBSITE_HOSTNAME_PATTERN.test(parsed.hostname) ||
    "Please enter a valid URL e.g. https://example.com"
  )
}
