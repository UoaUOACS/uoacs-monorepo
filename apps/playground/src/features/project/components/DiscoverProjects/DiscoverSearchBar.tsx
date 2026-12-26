"use client"

import { TagIcon, XMarkIcon } from "@heroicons/react/24/outline"
import { cn } from "@uoacs/ui/utils"
import Form from "next/form"
import { useId, useState } from "react"
import { type ProjectTag, projectTags } from "@/features/project/constants/tags.constants"
import { DEFAULT_PROJECT_SORT } from "@/features/project/project.constants"
import type { ProjectSort } from "@/features/project/types/enums"
import { SearchBar } from "@/features/search/components/SearchBar/SearchBar"
import { filterOptions } from "@/lib/filterOptions"
import { Routes } from "@/lib/routes"

const MAX_TAG_SUGGESTIONS = 6

/**
 * Tags that match the end of the text, and the text before that end. Tries the longest end first,
 * from each word on, so "robot web a" suggests Web App and keeps "robot" as the search.
 */
const suggestTags = (text: string, picked: ProjectTag[]) => {
  const words = text.trim().split(/\s+/)
  for (let start = 0; start < words.length; start++) {
    const end = words.slice(start).join(" ")
    if (!end) break
    const matches = filterOptions(projectTags, picked, end)
    if (matches.length > 0) {
      return {
        rest: words.slice(0, start).join(" "),
        matches: matches.slice(0, MAX_TAG_SUGGESTIONS),
      }
    }
  }
  return { rest: text, matches: [] }
}

interface DiscoverSearchBarProps {
  text: string
  tags: ProjectTag[]
  sort: ProjectSort
  onTextChange: (text: string) => void
  /**
   * Called with a picked tag and `rest`, the text that wasn't part of the tag
   */
  onAddTag: (tag: ProjectTag, rest: string) => void
  onRemoveTag: (tag: ProjectTag) => void
  /**
   * Called when Enter searches for the text
   */
  onSubmit: () => void
}

/**
 * The Discover section's search bar. Its picked tags sit inside it before the text, and typing
 * suggests matching tags below it. {@link DiscoverControlsView} holds the text, tags and sort, and
 * goes to their results.
 *
 * Arrow keys move through the suggestions and Enter picks the highlighted one; with none
 * highlighted, Enter searches for the text. Backspace in an empty field removes the last tag.
 */
export const DiscoverSearchBar = ({
  text,
  tags,
  sort,
  onTextChange,
  onAddTag,
  onRemoveTag,
  onSubmit,
}: DiscoverSearchBarProps) => {
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const listboxId = useId()
  const optionId = (index: number) => `${listboxId}-${index}`

  const { rest, matches } = suggestTags(text, tags)
  const showList = open && matches.length > 0

  const pickTag = (tag: ProjectTag) => {
    setActiveIndex(-1)
    onAddTag(tag, rest)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp": {
        if (!showList) return
        event.preventDefault()
        const step = event.key === "ArrowDown" ? 1 : -1
        // Wraps through -1, no highlight, so down from none goes to the first and up to the last
        const positions = matches.length + 1
        setActiveIndex(((activeIndex + 1 + step + positions) % positions) - 1)
        return
      }
      case "Enter":
        // Picks the highlighted tag instead of searching for the text
        if (showList && activeIndex >= 0 && matches[activeIndex]) {
          event.preventDefault()
          pickTag(matches[activeIndex])
        }
        return
      case "Escape":
        if (!showList) return
        // A search field clears its text on Escape, so only close the suggestions
        event.preventDefault()
        setOpen(false)
        return
      case "Backspace": {
        const input = event.currentTarget
        const atStart = input.selectionStart === 0 && input.selectionEnd === 0
        const lastTag = tags.at(-1)
        if (atStart && lastTag) onRemoveTag(lastTag)
        return
      }
    }
  }

  return (
    // Without JavaScript the form still searches, keeping the tags and sort
    <Form
      action={Routes.HOME}
      className="relative w-full"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
      scroll={false}
    >
      <SearchBar
        aria-activedescendant={showList && activeIndex >= 0 ? optionId(activeIndex) : undefined}
        aria-autocomplete="list"
        aria-controls={listboxId}
        aria-expanded={showList}
        autoComplete="off"
        name="q"
        onBlur={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        onValueChange={(value) => {
          onTextChange(value)
          setActiveIndex(-1)
          setOpen(true)
        }}
        placeholder={tags.length > 0 ? "Search..." : "Search projects, users, tags..."}
        role="combobox"
        startContent={tags.map((tag) => (
          <span
            className="flex shrink-0 items-center gap-1 rounded-full bg-gray-100 py-0.5 pr-1 pl-2.5 text-xs text-gray-900 md:py-1 md:pl-3 md:text-sm"
            key={tag}
          >
            {tag}
            <button
              aria-label={`Remove ${tag}`}
              className="flex size-5 items-center justify-center rounded-full transition-colors hover:bg-gray-200 md:size-6"
              onClick={() => onRemoveTag(tag)}
              type="button"
            >
              <XMarkIcon aria-hidden="true" className="size-4" />
            </button>
          </span>
        ))}
        value={text}
      />
      {tags.length > 0 && <input name="tags" type="hidden" value={tags.join(",")} />}
      {sort !== DEFAULT_PROJECT_SORT && <input name="sort" type="hidden" value={sort} />}
      {showList && (
        <div
          aria-label="Tags"
          className="absolute top-full left-0 z-20 mt-2 flex w-full max-w-sm flex-col gap-0.5 rounded-lg border border-gray-200 bg-white p-1 text-gray-900 shadow-md"
          id={listboxId}
          role="listbox"
        >
          {matches.map((tag, index) => (
            // biome-ignore lint/a11y/useFocusableInteractive: focus stays in the search bar, which points at the highlighted tag with aria-activedescendant
            // biome-ignore lint/a11y/useKeyWithClickEvents: the search bar handles the keys for every tag
            <div
              aria-selected={index === activeIndex}
              className={cn(
                "flex w-full cursor-pointer items-center gap-2 rounded-sm px-2.5 py-1.5 text-left text-sm leading-5 font-medium text-gray-800 transition-colors duration-100 hover:bg-gray-200/60",
                index === activeIndex && "bg-gray-200/60",
              )}
              id={optionId(index)}
              key={tag}
              onClick={() => pickTag(tag)}
              // Keeps focus in the search bar, so its blur doesn't close the list first
              onMouseDown={(event) => event.preventDefault()}
              // Only on real movement, so a list that opens under a resting pointer has no highlight, and
              // Enter still searches for the text
              onMouseMove={() => setActiveIndex(index)}
              role="option"
            >
              <TagIcon aria-hidden="true" className="size-4 text-gray-500" />
              {tag}
            </div>
          ))}
        </div>
      )}
    </Form>
  )
}
