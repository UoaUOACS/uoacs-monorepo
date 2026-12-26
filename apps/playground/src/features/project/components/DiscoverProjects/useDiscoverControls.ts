"use client"

import { useDebouncer } from "@tanstack/react-pacer"
import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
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
 * last picked. These lead the URL, while results load, so a change made while results load
 * builds on the others. Once nothing they started is loading, a different URL was set elsewhere,
 * e.g. by back and forward a link, and they follow it.
 *
 * @param loaded The search, tags and sort of the results that have loaded.
 */
export const useDiscoverControls = (loaded: ControlsState) => {
  const router = useRouter()
  const [isNavigating, startTransition] = useTransition()
  const [text, setText] = useState(loaded.q)
  const [picked, setPicked] = useState({ tags: loaded.tags, sort: loaded.sort })
  // URL controls last went to
  const [sentHref, setSentHref] = useState(() => toHref(loaded))
  // Whether typed text is waiting for pause to be searched for
  const [isTyping, setIsTyping] = useState(false)

  const loadedHref = toHref(loaded)
  if (!isNavigating && loadedHref !== sentHref) {
    setSentHref(loadedHref)
    setText(loaded.q)
    setPicked({ tags: loaded.tags, sort: loaded.sort })
    // Drops search still waiting for typing to pause, as member went elsewhere
    setIsTyping(false)
  }

  /**
   * Goes to the first page for the state. `replace` keeps typing from adding a history entry for
   * every pause.
   */
  const go = (next: ControlsState, replace = false) => {
    setIsTyping(false)
    setPicked({ tags: next.tags, sort: next.sort })
    const href = toHref(next)
    // e.g. a space typed between words, which the search ignores
    if (replace && href === sentHref) return
    setSentHref(href)
    startTransition(() => {
      if (replace) router.replace(href, { scroll: false })
      else router.push(href, { scroll: false })
    })
  }

  const searchAsYouType = useDebouncer(
    (value: string) => {
      // Cleared when controls followed the URL since last key press
      if (isTyping) go({ ...picked, q: value.trim() }, true)
    },
    { wait: SEARCH_WAIT_MS },
  )

  /**
   * The picked tags and sort with the text as the search, for a change that goes now
   */
  const current = (): ControlsState => ({ ...picked, q: text.trim() })

  return {
    text,
    tags: picked.tags,
    sort: picked.sort,
    /**
     * Shows the text, and searches for it once typing pauses
     */
    type: (value: string) => {
      setText(value)
      setIsTyping(true)
      searchAsYouType.maybeExecute(value)
    },
    /**
     * Adds a tag, replacing the text with `rest`, the text that wasn't part of the tag
     */
    addTag: (tag: ProjectTag, rest: string) => {
      // The text that matched the tag goes into the tag, so it must not be searched for too
      searchAsYouType.cancel()
      setText(rest)
      go({ ...picked, q: rest.trim(), tags: [...picked.tags, tag] })
    },
    removeTag: (tag: ProjectTag) => {
      searchAsYouType.cancel()
      go({ ...current(), tags: picked.tags.filter((other) => other !== tag) })
    },
    /**
     * Searches for a text now, e.g on Enter
     */
    submit: () => {
      searchAsYouType.cancel()
      go(current())
    },
    /**
     * The link for a sort, with the text being typed and the picked tags
     */
    getSortHref: (sort: ProjectSort) => getDiscoverHref({ ...current(), sort }),
    /**
     * Goes to a sort, for a sort link followed in this tab
     */
    selectSort: (sort: ProjectSort) => {
      searchAsYouType.cancel()
      go({ ...current(), sort })
    },
  }
}
