"use client"

import { cn } from "@uoacs/ui/utils"
import { useId } from "react"
import { useFieldContext } from "../formContext"

interface SwitchFieldProps {
  label: string
  description?: string
  disabled?: boolean
}

export function SwitchField({ label, description, disabled = false }: SwitchFieldProps) {
  const field = useFieldContext<boolean>()
  const id = useId()
  const checked = Boolean(field.state.value)

  return (
    <div className="flex items-center justify-between gap-4">
      <div className="space-y-0.5">
        <label
          className="cursor-pointer font-mono text-sm font-medium text-gray-700 select-none"
          htmlFor={id}
        >
          {label}
        </label>
        {description && <p className="paragraph-xs text-gray-400">{description}</p>}
      </div>

      <button
        aria-checked={checked}
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50",
          checked ? "bg-gray-900" : "bg-gray-200",
        )}
        disabled={disabled}
        id={id}
        onBlur={field.handleBlur}
        onClick={() => field.handleChange(!checked)}
        role="switch"
        type="button"
      >
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none inline-block size-5 rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out",
            checked ? "translate-x-5" : "translate-x-0",
          )}
        />
      </button>
    </div>
  )
}
