import type { Where } from "payload"

// Real names have one to three words, and each word adds three conditions to the query
const MAX_QUERY_WORDS = 5

/**
 * Matches members whose first name, last name or username contains every word of the query, so
 * "jane doe" matches Jane Doe, whose names are in separate fields.
 *
 * @param query The search text, already trimmed and not empty.
 */
export const memberNameWhere = (query: string): Where[] =>
  query
    .split(/\s+/)
    .slice(0, MAX_QUERY_WORDS)
    .map(
      (word): Where => ({
        or: [
          { firstName: { contains: word } },
          { lastName: { contains: word } },
          { username: { contains: word } },
        ],
      }),
    )
