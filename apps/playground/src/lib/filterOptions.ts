/**
 * The options not yet picked that contain the query, ignoring case. An exact match comes first,
 * then those that start with the query, so "c" lists C, then C++, before Docker. An empty query
 * matches every option not yet picked.
 *
 * @param options Every option, in the order to list them within each rank.
 * @param picked Options already picked, which are left out.
 * @param query The text to match.
 */
export const filterOptions = <T extends string>(
  options: readonly T[],
  picked: readonly T[],
  query: string,
) => {
  const needle = query.trim().toLowerCase()
  const unpicked = options.filter((option) => !picked.includes(option))
  if (!needle) return unpicked
  const rank = (option: T) => {
    const text = option.toLowerCase()
    if (text === needle) return 0
    if (text.startsWith(needle)) return 1
    return text.includes(needle) ? 2 : -1
  }
  // A stable sort, so options of the same rank keep their order
  return unpicked.filter((option) => rank(option) >= 0).sort((a, b) => rank(a) - rank(b))
}
