"use client"

import { PlusIcon, XMarkIcon } from "@heroicons/react/24/outline"
import { Button } from "@uoacs/ui"
import { cn } from "@uoacs/ui/utils"
import { useEffect, useId, useState } from "react"

export interface ChipSelectProps<T extends string> {
  label: string
  /**
   * The placeholder of the search box, e.g. "Add a skill".
   */
  addLabel: string
  options: readonly T[]
  value: T[]
  onChange: (value: T[]) => void
  error?: string
}

/**
 * The options not yet picked that contain the query, ignoring case. An exact match comes first,
 * then those that start with the query, so "c" lists C, then C++, before Docker.
 */
const filterOptions = <T extends string>(options: readonly T[], value: T[], query: string) => {
  const needle = query.trim().toLowerCase()
  const unpicked = options.filter((option) => !value.includes(option))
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

/**
 * The picked values as removable chips, followed by a search box that lists the rest to add.
 * Arrow keys move through the list, Enter adds the highlighted option and Escape closes it.
 */
export const ChipSelect = <T extends string>({
  label,
  addLabel,
  options,
  value,
  onChange,
  error,
}: ChipSelectProps<T>) => {
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const listboxId = useId()
  const optionId = (index: number) => `${listboxId}-${index}`

  const allPicked = value.length >= options.length
  const matches = filterOptions(options, value, query)
  const showList = open && !allPicked
  const activeOption = matches[activeIndex]

  // Keeps the highlighted option in view as the arrow keys move past the list's edge
  useEffect(() => {
    if (!showList) return
    document.getElementById(`${listboxId}-${activeIndex}`)?.scrollIntoView({ block: "nearest" })
  }, [showList, listboxId, activeIndex])

  const search = (text: string) => {
    setQuery(text)
    setActiveIndex(0)
    setOpen(true)
  }

  const add = (option: T) => {
    onChange([...value, option])
    search("")
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp": {
        event.preventDefault()
        if (!open) return setOpen(true)
        if (matches.length === 0) return
        const step = event.key === "ArrowDown" ? 1 : -1
        setActiveIndex((activeIndex + step + matches.length) % matches.length)
        return
      }
      case "Enter":
        // Never submits the form, even with no match
        event.preventDefault()
        if (open && activeOption) add(activeOption)
        return
      case "Escape":
        if (!open) return
        // Only closes the list, not a dialog the field is in
        event.stopPropagation()
        setOpen(false)
        return
    }
  }

  return (
    <fieldset>
      <legend className="mb-2 font-mono text-sm font-medium text-gray-700">{label}</legend>
      <div className="flex flex-wrap items-center gap-2">
        {value.map((item) => (
          <span
            className="flex items-center gap-1 rounded-sm border border-gray-300 bg-white py-1 pr-1 pl-3 text-sm"
            key={item}
          >
            {item}
            <Button
              aria-label={`Remove ${item}`}
              className="size-6 p-1"
              onClick={() => onChange(value.filter((other) => other !== item))}
              size="icon"
              theme="ghost"
            >
              <XMarkIcon className="size-4" />
            </Button>
          </span>
        ))}
        {!allPicked && (
          <div className="relative">
            <PlusIcon
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-black"
            />
            <input
              aria-activedescendant={showList && activeOption ? optionId(activeIndex) : undefined}
              aria-autocomplete="list"
              aria-controls={listboxId}
              aria-expanded={showList}
              aria-label={addLabel}
              autoComplete="off"
              className="h-8.5 w-44 rounded-sm bg-transparent pr-2.5 pl-8 text-sm text-black transition-colors duration-100 outline-none placeholder:text-gray-500 hover:bg-gray-100 focus:bg-gray-100 focus-visible:ring-2 focus-visible:ring-primary/50"
              onBlur={() => setOpen(false)}
              onChange={(event) => search(event.target.value)}
              onClick={() => setOpen(true)}
              onFocus={() => setOpen(true)}
              onKeyDown={handleKeyDown}
              placeholder={addLabel}
              role="combobox"
              type="text"
              value={query}
            />
            {showList && (
              <div
                className="absolute top-full left-0 z-20 mt-1.5 flex max-h-72 w-56 flex-col gap-0.5 overflow-y-auto rounded-lg border border-gray-200 bg-white p-1 text-gray-900 shadow-md"
                id={listboxId}
                role="listbox"
              >
                {matches.length > 0 ? (
                  matches.map((option, index) => (
                    // biome-ignore lint/a11y/useFocusableInteractive: focus stays in the search box, which points at the highlighted option with aria-activedescendant
                    // biome-ignore lint/a11y/useKeyWithClickEvents: the search box handles the keys for every option
                    <div
                      aria-selected={index === activeIndex}
                      className={cn(
                        "flex w-full cursor-pointer items-center rounded-sm px-2.5 py-1.5 text-left text-sm leading-5 font-medium whitespace-nowrap text-gray-800 transition-colors duration-100 hover:bg-gray-200/60",
                        index === activeIndex && "bg-gray-200/60",
                      )}
                      id={optionId(index)}
                      key={option}
                      onClick={() => add(option)}
                      // Keeps focus in the search box, so its blur doesn't close the list first
                      onMouseDown={(event) => event.preventDefault()}
                      onMouseEnter={() => setActiveIndex(index)}
                      role="option"
                    >
                      {option}
                    </div>
                  ))
                ) : (
                  <p className="px-2.5 py-1.5 text-sm text-gray-500">No matches</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </fieldset>
  )
}
