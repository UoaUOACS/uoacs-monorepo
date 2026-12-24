"use client"

import { useDebouncer } from "@tanstack/react-pacer"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { type ProjectTag, projectTags } from "@/features/project/constants/tags.constants"
import { type DiscoverState, getDiscoverHref } from "@/features/project/helpers/discover"
import type { ProjectSort } from "@/features/project/types/enums"

/**
 * How long typing pauses before the results update
 */
const SEARCH_WAIT_MS = 300

type ControlsState = Pick<DiscoverState, "q" | "tags" | "sort">

/**
 * The URL for a state, with the tags in list order as the page reads them, so a state the controls
 * asked for compares equal to the one that loads
 */
const toHref = ({ q, tags, sort }: ControlsState) =>
  getDiscoverHref({ q, tags: projectTags.filter((tag) => tags.includes(tag)), sort })

/**
 * The state the Discover controls show and change: the text being typed, and the tags and sort
 * last picked. These lead the URL, whose results load a moment later, so a change made while
 * results load builds on the others, rather than on the last loaded results.
 *
 * The URL takes over again when it changes in a way the controls didn't ask for, e.g. back and
 * forward, or a link to the home page.
 *
 * @param loaded The search, tags and sort of the results that have loaded.
 */
export const useDiscoverControls = (loaded: ControlsState) => {
  const router = useRouter()
  const [text, setText] = useState(loaded.q)
  const [pending, setPending] = useState(loaded)
  // URLs asked for whose results haven't all loaded yet
  const [requested, setRequested] = useState<string[]>([])

  const loadedHref = toHref(loaded)
  const [shownHref, setShownHref] = useState(loadedHref)
  if (loadedHref !== shownHref) {
    setShownHref(loadedHref)
    if (!requested.includes(loadedHref)) {
      // Not asked for here, so the controls follow the URL
      setText(loaded.q)
      setPending(loaded)
      setRequested([])
    } else if (loadedHref === requested.at(-1)) {
      // The latest request has loaded, so a later change to the URL can't be one of ours
      setRequested([])
    }
  }

  const remember = (next: ControlsState) => {
    setPending(next)
    setRequested((urls) => [...urls, toHref(next)])
  }

  /**
   * Goes to the first page for the state. `replace` keeps typing from adding a history entry for
   * every pause.
   */
  const go = (next: ControlsState, replace = false) => {
    remember(next)
    const href = getDiscoverHref(next)
    if (replace) router.replace(href, { scroll: false })
    else router.push(href, { scroll: false })
  }

  const searchAsYouType = useDebouncer(
    (value: string) => {
      const q = value.trim()
      // e.g. a space typed between words, which the search ignores
      if (q !== pending.q) go({ ...pending, q }, true)
    },
    { wait: SEARCH_WAIT_MS },
  )

  /**
   * The pending state with the text as its search, for a change that goes now
   */
  const current = (): ControlsState => ({ ...pending, q: text.trim() })

  return {
    text,
    tags: pending.tags,
    sort: pending.sort,
    /**
     * Shows the text, and searches for it once typing pauses
     */
    type: (value: string) => {
      setText(value)
      searchAsYouType.maybeExecute(value)
    },
    /**
     * Adds a tag, replacing the text with `rest`, the text that wasn't part of the tag
     */
    addTag: (tag: ProjectTag, rest: string) => {
      // The text that matched the tag goes into the tag, so it must not be searched for too
      searchAsYouType.cancel()
      setText(rest)
      go({ ...pending, q: rest.trim(), tags: [...pending.tags, tag] })
    },
    removeTag: (tag: ProjectTag) => {
      searchAsYouType.cancel()
      go({ ...current(), tags: pending.tags.filter((other) => other !== tag) })
    },
    /**
     * Records a search that the form submits itself
     */
    submit: () => {
      searchAsYouType.cancel()
      remember(current())
    },
    /**
     * The link for a sort, with the text being typed and the pending tags
     */
    getSortHref: (sort: ProjectSort) => getDiscoverHref({ ...current(), sort }),
    /**
     * Records a sort whose link is being followed
     */
    selectSort: (sort: ProjectSort) => {
      searchAsYouType.cancel()
      remember({ ...current(), sort })
    },
  }
}
