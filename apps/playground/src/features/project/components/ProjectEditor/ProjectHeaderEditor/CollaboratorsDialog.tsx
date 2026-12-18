"use client"

import { XMarkIcon } from "@heroicons/react/24/outline"
import { useDebouncedCallback } from "@tanstack/react-pacer"
import { Button, Dialog, Input } from "@uoacs/ui"
import { type ReactNode, useRef, useState } from "react"
import { type SearchMembersResult, searchMembers } from "@/features/member/actions/searchMembers"
import { MemberAvatar } from "@/features/member/components/MemberAvatar/MemberAvatar"
import type { MemberSummary } from "@/features/member/member.types"
import { PROJECT_MAX_COLLABORATORS } from "@/features/project/project.constants"

const SEARCH_ERROR_MESSAGES: Record<Extract<SearchMembersResult, { ok: false }>["error"], string> =
  {
    unauthenticated: "Sign in again to search",
    unavailable: "We could not check your session. Try again.",
    server: "Something went wrong. Try again.",
  }

type SearchState =
  | { status: "idle" | "loading" }
  | { status: "done"; members: MemberSummary[] }
  | { status: "error"; message: string }

interface CollaboratorsDialogProps {
  open: boolean
  onClose: () => void
  collaborators: MemberSummary[]
  onChange: (collaborators: MemberSummary[]) => void
}

/**
 * Searches members to add as collaborators, and lists the added ones to remove
 */
export const CollaboratorsDialog = ({
  open,
  onClose,
  collaborators,
  onChange,
}: CollaboratorsDialogProps) => {
  const [query, setQuery] = useState("")
  const [search, setSearch] = useState<SearchState>({ status: "idle" })
  // The query typed last, so a slow response for an earlier one is dropped
  const latestQuery = useRef("")

  const find = async (value: string, excluded: MemberSummary[] = collaborators) => {
    let result: SearchMembersResult
    try {
      result = await searchMembers(
        value,
        excluded.map(({ id }) => id),
      )
    } catch (error) {
      console.error("[CollaboratorsDialog] The search request failed", {
        error,
      })
      result = { ok: false, error: "server" }
    }
    if (latestQuery.current !== value) return
    setSearch(
      result.ok
        ? { status: "done", members: result.members }
        : { status: "error", message: SEARCH_ERROR_MESSAGES[result.error] },
    )
  }
  const debouncedFind = useDebouncedCallback((value: string) => void find(value), { wait: 300 })

  const handleQueryChange = (value: string) => {
    setQuery(value)
    latestQuery.current = value.trim()
    if (!latestQuery.current) return setSearch({ status: "idle" })
    setSearch({ status: "loading" })
    debouncedFind(latestQuery.current)
  }

  // The search left out the removed member, so run it again to show them if they match
  const handleRemove = (member: MemberSummary) => {
    const remaining = collaborators.filter(({ id }) => id !== member.id)
    onChange(remaining)
    if (!latestQuery.current) return
    setSearch({ status: "loading" })
    void find(latestQuery.current, remaining)
  }

  const handleClose = () => {
    handleQueryChange("")
    onClose()
  }

  // The search leaves out members added before it ran, but not those added since
  const results =
    search.status === "done"
      ? search.members.filter((member) => !collaborators.some(({ id }) => id === member.id))
      : []
  const isFull = collaborators.length >= PROJECT_MAX_COLLABORATORS

  return (
    <Dialog onClose={handleClose} open={open} title="Collaborators">
      <div className="pt-2">
        <Input
          aria-label="Search members by name"
          onChange={(event) => handleQueryChange(event.target.value)}
          // The dialog is inside the editor's form, so Enter would submit the project
          onKeyDown={(event) => {
            if (event.key === "Enter") event.preventDefault()
          }}
          placeholder="Search members by name"
          type="search"
          value={query}
        />
      </div>
      <div aria-live="polite" className="flex flex-col gap-2">
        {isFull && (
          <p className="text-sm text-gray-500">
            A project can have up to {PROJECT_MAX_COLLABORATORS} collaborators
          </p>
        )}
        {search.status === "loading" && <p className="text-sm text-gray-500">Searching…</p>}
        {search.status === "error" && <p className="text-sm text-red-600">{search.message}</p>}
        {search.status === "done" && results.length === 0 && (
          <p className="text-sm text-gray-500">No members found</p>
        )}
        {results.length > 0 && (
          <ul className="flex flex-col gap-1">
            {results.map((member) => (
              <MemberRow
                action={
                  <Button
                    aria-label={`Add ${member.name}`}
                    disabled={isFull}
                    onClick={() => onChange([...collaborators, member])}
                    theme="dark"
                  >
                    Add
                  </Button>
                }
                key={member.id}
                member={member}
              />
            ))}
          </ul>
        )}
      </div>
      {collaborators.length > 0 && (
        <section className="flex flex-col gap-2 border-t border-gray-200 pt-4">
          <h3 className="text-sm text-gray-500">Added</h3>
          <ul className="flex flex-col gap-1">
            {collaborators.map((member) => (
              <MemberRow
                action={
                  <Button
                    aria-label={`Remove ${member.name}`}
                    onClick={() => handleRemove(member)}
                    shape="pill"
                    size="icon"
                    theme="ghost"
                  >
                    <XMarkIcon aria-hidden="true" className="size-5" />
                  </Button>
                }
                key={member.id}
                member={member}
              />
            ))}
          </ul>
        </section>
      )}
    </Dialog>
  )
}

const MemberRow = ({ member, action }: { member: MemberSummary; action: ReactNode }) => (
  <li className="flex items-center gap-3 py-1">
    <MemberAvatar
      className="size-8"
      name={member.name}
      profilePictureURL={member.profilePictureURL}
      sizes="32px"
    />
    <span className="flex min-w-0 flex-1 flex-col">
      <span className="truncate text-sm font-semibold text-gray-900">{member.name}</span>
      <span className="truncate text-xs text-gray-500">@{member.username}</span>
    </span>
    {action}
  </li>
)
