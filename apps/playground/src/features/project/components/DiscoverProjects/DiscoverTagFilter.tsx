"use client"

import { useRouter } from "next/navigation"
import { useOptimistic, useTransition } from "react"
import { type ProjectTag, projectTags } from "@/features/project/constants/tags.constants"
import { type DiscoverState, getDiscoverHref } from "@/features/project/helpers/discover"
import { ChipSelect } from "@/lib/form/components/ChipSelect"

type DiscoverTagFilterProps = Pick<DiscoverState, "q" | "tags" | "sort">

/**
 * The Discover section's tag filter. Picking or removing a tag goes to the first page of projects
 * with every picked tag, keeping the search and sort.
 */
export const DiscoverTagFilter = ({ q, tags, sort }: DiscoverTagFilterProps) => {
  const router = useRouter()
  const [, startTransition] = useTransition()
  // Shows the new tags at once, as the projects for them load
  const [optimisticTags, setOptimisticTags] = useOptimistic(tags)

  const handleChange = (next: ProjectTag[]) => {
    startTransition(() => {
      setOptimisticTags(next)
      router.push(getDiscoverHref({ q, tags: next, sort }), { scroll: false })
    })
  }

  return (
    <ChipSelect
      addLabel="Filter by tag"
      label="Tags"
      onChange={handleChange}
      options={projectTags}
      value={optimisticTags}
    />
  )
}
