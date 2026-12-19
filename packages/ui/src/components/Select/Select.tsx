"use client"

import { CheckIcon, ChevronDownIcon } from "@heroicons/react/20/solid"
import { type Ref, useId } from "react"
import { usePopover } from "../../hooks/usePopover"
import { cn } from "../../utils"
import { dropdownItemVariants, selectTriggerVariants } from "../Dropdown/Dropdown.variants"
import { DropdownSheet } from "../Dropdown/DropdownSheet"

export type SelectOption = string | { label: string; value: string; disabled?: boolean }

export interface SelectProps {
  label?: string
  hint?: string
  "aria-label"?: string
  error?: string
  options: SelectOption[]
  value: string
  onChange: (value: string) => void
  className?: string
  containerClassName?: string
  required?: boolean
  disabled?: boolean
  placeholder?: string
  ref?: Ref<HTMLButtonElement>
}

const normalizeOption = (option: SelectOption) =>
  typeof option === "string"
    ? { label: option, value: option, disabled: false }
    : { disabled: false, ...option }

export const Select = ({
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
  placeholder = "Select an option",
  ref,
}: SelectProps) => {
  const triggerId = useId()
  const labelId = useId()
  const listboxId = useId()
  const hintId = useId()
  const errorId = useId()
  const {
    open,
    isRaised,
    containerRef,
    triggerRef,
    itemRefs: optionRefs,
    close: closeList,
    onExitComplete,
    onTriggerClick,
    onKeyDown,
  } = usePopover({ disabled, openFocusTarget: "selected" })

  const normalizedOptions = options.map(normalizeOption)
  const selectedLabel = normalizedOptions.find((option) => option.value === value)?.label

  const selectValue = (nextValue: string) => {
    onChange(nextValue)
    closeList()
    triggerRef.current?.focus({ preventScroll: true })
  }

  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(" ")

  const selectControl = (
    // biome-ignore lint/a11y/noStaticElementInteractions: delegates keydown from the trigger and options below to the shared popover keyboard handler
    <div className={cn("relative", (open || isRaised) && "z-30")} onKeyDown={onKeyDown}>
      <button
        aria-controls={open ? listboxId : undefined}
        aria-describedby={describedBy || undefined}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-invalid={Boolean(error) || undefined}
        aria-label={ariaLabel}
        className={cn(selectTriggerVariants({ open, error: Boolean(error), disabled }), className)}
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
        <span className={cn("flex-1 truncate", !selectedLabel && "text-gray-400")}>
          {selectedLabel ?? placeholder}
        </span>
        <ChevronDownIcon
          aria-hidden="true"
          className={cn(
            "ml-auto size-4 shrink-0 text-gray-500 transition-transform duration-200 ease-out motion-reduce:transition-none",
            open && "rotate-180",
          )}
        />
      </button>

      <DropdownSheet
        align="start"
        anchorRef={triggerRef}
        aria-labelledby={label ? labelId : triggerId}
        className="max-h-64 w-full"
        id={listboxId}
        isOpen={open}
        onExitComplete={onExitComplete}
        role="listbox"
        surface="panel"
      >
        {normalizedOptions.map(({ label: optLabel, value: optValue, disabled: optDisabled }, i) => {
          const isSelected = optValue === value
          return (
            <button
              aria-selected={isSelected}
              className={cn(
                dropdownItemVariants({ active: isSelected, disabled: optDisabled }),
                "justify-between font-normal",
                isSelected && "font-medium",
              )}
              disabled={optDisabled}
              key={optValue}
              onClick={() => selectValue(optValue)}
              ref={(el) => {
                optionRefs.current[i] = el
              }}
              role="option"
              tabIndex={-1}
              type="button"
            >
              <span className="truncate">{optLabel}</span>
              {isSelected && (
                <CheckIcon aria-hidden="true" className="size-4 shrink-0 text-primary" />
              )}
            </button>
          )
        })}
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
      {selectControl}
      {error && (
        <p className="mt-1 text-sm text-red-600" id={errorId}>
          {error}
        </p>
      )}
    </div>
  )
}
