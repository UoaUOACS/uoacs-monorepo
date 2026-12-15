"use client"

import Link from "next/link"
import { useEffect, useId, useRef, useState } from "react"
import { MemberAvatar } from "@/features/member/components/MemberAvatar/MemberAvatar"
import type { MemberSummary } from "@/features/member/member.types"
import { Routes } from "@/lib/routes"

interface ProjectCollaboratorsProps {
  collaborators: MemberSummary[]
}

/**
 * How many collaborators a project has, which opens a list of them linking to their profiles.
 * The list is placed against the nearest positioned ancestor, the header's top bar. Renders
 * nothing for a project without collaborators.
 */
export const ProjectCollaborators = ({ collaborators }: ProjectCollaboratorsProps) => {
  const listID = useId()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open])

  if (collaborators.length === 0) return null

  return (
    <div className="shrink-0" ref={ref}>
      <button
        aria-controls={listID}
        aria-expanded={open}
        className="flex cursor-pointer items-center gap-2 text-sm text-gray-900"
        onClick={() => setOpen(!open)}
        type="button"
      >
        +{collaborators.length} collaborator{collaborators.length === 1 ? "" : "s"}
        <svg
          aria-hidden="true"
          className="size-3 fill-[#222222] stroke-[#222222]"
          strokeLinejoin="round"
          strokeWidth={1.5}
          viewBox="0 0 12 12"
        >
          <path d="M2.5 4h7L6 8.5z" />
        </svg>
      </button>
      <ul
        className="absolute top-full left-0 z-30 mt-4.5 flex w-86 flex-col gap-3.25 border border-[#AFAFAF] bg-gray-50 pt-5.25 pr-5.75 pb-4.75 pl-5.75"
        hidden={!open}
        id={listID}
      >
        {collaborators.map((member) => (
          <li className="min-w-0" key={member.id}>
            <Link
              className="group flex min-w-0 items-center gap-3.5"
              href={Routes.PROFILE.USERNAME(member.username)}
            >
              <MemberAvatar
                className="size-11 border-[0.4px] border-[#AFAFAF]"
                name={member.name}
                profilePictureURL={member.profilePictureURL}
                sizes="44px"
              />
              <span className="truncate text-sm text-gray-900 decoration-pink-500 underline-offset-4 group-hover:underline">
                {member.name}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
