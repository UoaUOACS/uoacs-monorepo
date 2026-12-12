"use client"

import { CheckIcon, ChevronDownIcon, XMarkIcon } from "@heroicons/react/20/solid"
import { type Ref, useId, useRef, useState } from "react"
import { usePopover } from "../../hooks/usePopover"
import { cn } from "../../utils"
import { Button } from "../Button/Button"
import { dropdownItemVariants, selectTriggerVariants } from "../Dropdown/Dropdown.variants"
import { DropdownSheet } from "../Dropdown/DropdownSheet"

export interface MultiSelectProps {
  label?: string
  hint?: string
  "aria-label"?: string
  error?: string
  options: string[]
  value: string[]
  onChange: (values: string[]) => void
  customTextInput?: boolean
  className?: string
  containerClassName?: string
  required?: boolean
  disabled?: boolean
  placeholder?: string
  ref?: Ref<HTMLButtonElement>
}

export const MultiSelect = ({
  label,
  hint,
  "aria-label": ariaLabel,
  error,
  options,
  value,
  onChange,
  className,
  containerClassName,
  required,
  disabled = false,
  customTextInput = false,
  placeholder = "Select options",
  ref,
}: MultiSelectProps) => {
  const [customValue, setCustomValue] = useState("")
  const triggerId = useId()
  const labelId = useId()
  const listboxId = useId()
  const hintId = useId()
  const errorId = useId()
  const customInputRef = useRef<HTMLInputElement>(null)
  const {
    open,
    isRaised,
    containerRef,
    triggerRef,
    itemRefs: optionRefs,
    onExitComplete,
    onTriggerClick,
    onKeyDown,
  } = usePopover({
    disabled,
    trailingFocusRef: customTextInput ? customInputRef : undefined,
  })

  const toggle = (option: string) => {
    if (disabled) return
    if (value.includes(option)) {
      onChange(value.filter((v) => v !== option))
    } else {
      onChange([...value, option])
    }
  }

  const removeChip = (option: string) => {
    toggle(option)
    triggerRef.current?.focus({ preventScroll: true })
  }

  const addCustomValue = () => {
    const trimmed = customValue.trim()
    if (trimmed === "") return
    if (!value.includes(trimmed)) {
      onChange([...value, trimmed])
    }
    setCustomValue("")
    customInputRef.current?.focus({ preventScroll: true })
  }

  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ")

  const multiSelectControl = (
    // biome-ignore lint/a11y/noStaticElementInteractions: delegates keydown from the trigger and options below to the shared popover keyboard handler
    <div className={cn("relative", (open || isRaised) && "z-30")} onKeyDown={onKeyDown}>
      {/* Trigger button and chip remove buttons are siblings (not nested interactive elements) */}
      <div
        className={cn(
          "relative",
          selectTriggerVariants({ open, error: Boolean(error), disabled }),
          className,
        )}
      >
        <button
          aria-controls={open ? listboxId : undefined}
          aria-describedby={describedBy || undefined}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-invalid={Boolean(error) || undefined}
          aria-label={ariaLabel}
          className="absolute inset-0 cursor-pointer rounded focus-visible:outline-hidden disabled:cursor-not-allowed"
          disabled={disabled}
          id={triggerId}
          onClick={onTriggerClick}
          ref={(el) => {
            triggerRef.current = el
            if (typeof ref === "function") ref(el)
            else if (ref) ref.current = el
          }}
          type="button"
        >
          <span className="sr-only">{value.length > 0 ? `${value.join(", ")}` : placeholder}</span>
        </button>

        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
          {value.length === 0 ? (
            <span className="pointer-events-none truncate text-gray-400">{placeholder}</span>
          ) : (
            value.map((v) => (
              <span
                className="pointer-events-none relative z-10 inline-flex items-center gap-1 rounded-sm bg-primary px-2 py-0.5 text-xs font-medium text-white"
                key={v}
              >
                {v}
                {!disabled && (
                  <button
                    aria-label={`Remove ${v}`}
                    className="pointer-events-auto flex cursor-pointer items-center justify-center rounded-xs p-0.5 transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:outline-hidden"
                    onClick={() => removeChip(v)}
                    type="button"
                  >
                    <XMarkIcon aria-hidden="true" className="size-3.5" />
                  </button>
                )}
              </span>
            ))
          )}
        </div>

        <ChevronDownIcon
          aria-hidden="true"
          className={cn(
            "pointer-events-none ml-auto size-4 shrink-0 text-gray-500 transition-transform duration-200 ease-out motion-reduce:transition-none",
            open && "rotate-180",
          )}
        />
      </div>

      <DropdownSheet
        align="start"
        anchorRef={triggerRef}
        className="max-h-72 w-full overflow-hidden"
        isOpen={open}
        onExitComplete={onExitComplete}
        surface="panel"
      >
        <div
          aria-labelledby={label ? labelId : triggerId}
          aria-multiselectable="true"
          className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto"
          id={listboxId}
          role="listbox"
        >
          {options.map((option, i) => {
            const checked = value.includes(option)
            return (
              <button
                aria-selected={checked}
                className={cn(
                  dropdownItemVariants({ active: checked }),
                  "font-normal",
                  checked && "font-medium",
                )}
                key={option}
                onClick={() => toggle(option)}
                ref={(el) => {
                  optionRefs.current[i] = el
                }}
                role="option"
                tabIndex={-1}
                type="button"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-4 shrink-0 items-center justify-center rounded-sm border transition-colors duration-100",
                    checked ? "border-primary bg-primary text-white" : "border-gray-300 bg-white",
                  )}
                >
                  {checked && <CheckIcon className="size-3 stroke-2" />}
                </span>
                <span className="truncate">{option}</span>
              </button>
            )
          })}
        </div>
        {customTextInput && (
          <div className="mt-1 flex shrink-0 flex-row items-center gap-1.5 border-t border-gray-200 pt-1.5">
            <input
              aria-label="Add custom option"
              className="min-w-0 flex-1 rounded-sm border border-gray-300 bg-gray-50 px-2.5 py-1.5 text-sm text-gray-900 transition-colors placeholder:text-gray-400 focus:border-primary focus:bg-[#ffffff] focus:ring-2 focus:ring-primary/20 focus:outline-hidden"
              onChange={(e) => setCustomValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault()
                  addCustomValue()
                }
              }}
              placeholder="Other option..."
              ref={customInputRef}
              type="text"
              value={customValue}
            />
            <Button
              className="h-8 shrink-0 px-3 text-xs disabled:bg-gray-200 disabled:text-gray-400 disabled:brightness-100 md:h-8"
              disabled={customValue.trim() === ""}
              onClick={addCustomValue}
              theme="dark"
            >
              Add
            </Button>
          </div>
        )}
      </DropdownSheet>
    </div>
  )

  return (
    <div
      className={cn(
        label && "flex w-full flex-col justify-start gap-2 font-mono",
        containerClassName,
      )}
      ref={containerRef}
    >
      {label && (
        <label className="block text-sm font-medium text-gray-700" htmlFor={triggerId} id={labelId}>
          {label}
          {required && <span className="ml-1 text-brand-pink">*</span>}
        </label>
      )}
      {hint && (
        <p className={cn("paragraph-xs text-gray-400", label ? "-mt-1" : "mb-1")} id={hintId}>
          {hint}
        </p>
      )}
      {multiSelectControl}
      {error && (
        <p className="mt-1 text-sm text-red-600" id={errorId}>
          {error}
        </p>
      )}
    </div>
  )
}
