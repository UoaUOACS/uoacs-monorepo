"use client"

import { Button, Dialog } from "@uoacs/ui"
import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import { type Leave, useLeaveGuard } from "@/features/layout/context/LeaveGuardContext"

interface UnsavedChangesGuardProps {
  hasUnsavedChanges: boolean
}

type PendingNavigation = { href: string } | { historyKey: string } | { leave: Leave }

/**
 * Asks before a same-site link, a back or forward, or a `requestLeave` action loses unsaved
 * changes. `beforeunload` covers a reload, a closed tab and other sites. Back and forward go
 * unguarded without the Navigation API, and so does a `router.push` from code.
 */
export const UnsavedChangesGuard = ({ hasUnsavedChanges }: UnsavedChangesGuardProps) => {
  const router = useRouter()
  const { interceptLeave } = useLeaveGuard()
  const [pendingNavigation, setPendingNavigation] = useState<PendingNavigation>()
  const isLeavingConfirmedRef = useRef(false)

  useEffect(() => {
    if (!hasUnsavedChanges) return
    const warn = (event: BeforeUnloadEvent) => {
      // A confirmed action, such as signing out, can unload the page
      if (!isLeavingConfirmedRef.current) event.preventDefault()
    }
    // Captured, so it runs before `Link`, which skips the navigation of a prevented click
    const interceptLink = (event: MouseEvent) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return
      }
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null
      if (
        !(link instanceof HTMLAnchorElement) ||
        link.target === "_blank" ||
        link.hasAttribute("download")
      ) {
        return
      }
      const url = new URL(link.href)
      // Other sites leave through `beforeunload`, and links to this page keep the changes
      if (url.origin !== location.origin) return
      if (url.pathname === location.pathname && url.search === location.search) return
      event.preventDefault()
      setPendingNavigation({ href: url.pathname + url.search + url.hash })
    }

    // Only traversals within this document can be cancelled; the rest leave through `beforeunload`
    const interceptTraversal = (event: NavigateEvent) => {
      if (event.navigationType !== "traverse") return
      // Without user activation since the last cancel, the route changes, so close the dialog
      if (!event.cancelable) {
        setPendingNavigation(undefined)
        return
      }
      if (isLeavingConfirmedRef.current) {
        isLeavingConfirmedRef.current = false
        return
      }
      event.preventDefault()
      setPendingNavigation({ historyKey: event.destination.key })
    }
    window.addEventListener("beforeunload", warn)
    window.addEventListener("click", interceptLink, true)
    const removeLeaveInterceptor = interceptLeave((leave) => setPendingNavigation({ leave }))
    if ("navigation" in window) window.navigation.addEventListener("navigate", interceptTraversal)
    return () => {
      window.removeEventListener("beforeunload", warn)
      window.removeEventListener("click", interceptLink, true)
      removeLeaveInterceptor()
      if ("navigation" in window)
        window.navigation.removeEventListener("navigate", interceptTraversal)
      // A hidden route keeps its state, so clear the dialog to stop it reopening on return
      setPendingNavigation(undefined)
      isLeavingConfirmedRef.current = false
    }
  }, [hasUnsavedChanges, interceptLeave])

  const leave = () => {
    if (!pendingNavigation) return
    if ("href" in pendingNavigation) {
      router.push(pendingNavigation.href)
    } else if ("leave" in pendingNavigation) {
      isLeavingConfirmedRef.current = true
      Promise.resolve(pendingNavigation.leave()).catch((error: unknown) => {
        // The page stays, so it needs the guard again
        isLeavingConfirmedRef.current = false
        throw error
      })
    } else {
      isLeavingConfirmedRef.current = true
      window.navigation.traverseTo(pendingNavigation.historyKey).finished?.catch(() => {
        isLeavingConfirmedRef.current = false
      })
    }
    setPendingNavigation(undefined)
  }

  return (
    <Dialog
      onClose={() => setPendingNavigation(undefined)}
      open={pendingNavigation !== undefined}
      title="Leave without saving?"
    >
      <div className="flex flex-col gap-6">
        <p className="paragraph-sm">You have unsaved changes. They will be lost if you leave.</p>
        <div className="flex justify-end gap-2">
          <Button onClick={() => setPendingNavigation(undefined)} theme="dark">
            Keep editing
          </Button>
          <Button onClick={leave} theme="ghost">
            Leave
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
