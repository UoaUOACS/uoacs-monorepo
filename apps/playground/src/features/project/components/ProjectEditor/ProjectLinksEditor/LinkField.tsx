"use client"

import { PlusIcon, XMarkIcon } from "@heroicons/react/24/outline"
import { Button } from "@uoacs/ui"
import { useState } from "react"
import { PROJECT_LINK_MAX_LENGTH } from "@/features/project/project.constants"
import { TextField } from "@/lib/form/fields/TextField"
import { useFieldContext } from "@/lib/form/formContext"

export interface LinkFieldProps {
  /**
   * What the link is, e.g. "GitHub repo". Used in the add button and the input's accessible name.
   */
  label: string
  placeholder: string
}

/**
 * Optional link, an add button until the member opens it or it has a value, then an input with
 * a remove button instead.
 */
export const LinkField = ({ label, placeholder }: LinkFieldProps) => {
  const field = useFieldContext<string>()
  const [open, setOpen] = useState(false)

  if (!open && !field.state.value) {
    return (
      <Button className="self-start" onClick={() => setOpen(true)} theme="ghost">
        <span className="flex items-center gap-1.5 py-1 font-normal text-gray-500">
          <PlusIcon className="size-4 text-black" />
          Add {label}
        </span>
      </Button>
    )
  }

  return (
    <div className="flex items-start gap-2">
      <div className="min-w-0 flex-1">
        <TextField
          aria-label={label}
          autoFocus={open}
          className="min-h-11 bg-white font-sans text-sm"
          hint=""
          maxLength={PROJECT_LINK_MAX_LENGTH}
          placeholder={placeholder}
          type="url"
        />
      </div>
      <Button
        aria-label={`Remove ${label}`}
        className="size-11"
        onClick={() => {
          field.handleChange("")
          setOpen(false)
        }}
        size="icon"
        theme="ghost"
      >
        <XMarkIcon className="size-5" />
      </Button>
    </div>
  )
}
