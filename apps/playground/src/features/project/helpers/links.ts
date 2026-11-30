import { GITHUB_REPO_URL_PATTERN, WEBSITE_TLD_PATTERN } from "@/features/project/project.constants"

/*
 * Each returns `true`, or the message to show. Shared by the collection and the editor's schema, so
 * both accept the same links.
 */

export const validateGithubURL = (url: string): true | string =>
  GITHUB_REPO_URL_PATTERN.test(url) ||
  "Enter a valid GitHub repo URL, like https://github.com/owner/repo"

export const validateWebsiteURL = (url: string): true | string => {
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return "Enter a valid link"
  }
  if (parsed.protocol !== "https:") return "Enter a link starting with https://"
  // A host needs a domain ending, so `https://localhost` or a typo like `https://mysite` fails
  return WEBSITE_TLD_PATTERN.test(parsed.hostname) || "Enter a valid link, like https://example.com"
}
