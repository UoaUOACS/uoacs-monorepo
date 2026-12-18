"use client"

import { createContext, type ReactNode, useContext, useRef, useState } from "react"

/**
 * Resolves false if the page did not leave
 */
export type Leave = () => boolean | Promise<boolean>

/**
 * Gets a leave in place of running it, for example to run it once the user confirms
 */
type LeaveInterceptor = (leave: Leave) => void

interface LeaveGuard {
  /**
   * Runs `leave`, or gives it to the page's interceptor. For actions, such as signing out, that a
   * page can't see as a navigation.
   */
  requestLeave: (leave: Leave) => void
  /**
   * Sets the interceptor, and throws if one is already set. Returns a function that removes it.
   */
  interceptLeave: (interceptor: LeaveInterceptor) => () => void
}

const LeaveGuardContext = createContext<LeaveGuard | undefined>(undefined)

export function useLeaveGuard(): LeaveGuard {
  const context = useContext(LeaveGuardContext)
  if (context === undefined) throw new Error("useLeaveGuard must be used within LeaveGuardProvider")
  return context
}

export const LeaveGuardProvider = ({ children }: { children: ReactNode }) => {
  // A ref, as a change of interceptor needs no render
  const interceptorRef = useRef<LeaveInterceptor>(undefined)
  // Made once, as a new value would rerun the guard's effect and close its dialog
  const [leaveGuard] = useState<LeaveGuard>(() => ({
    requestLeave: (leave) => {
      if (interceptorRef.current) interceptorRef.current(leave)
      else void leave()
    },
    interceptLeave: (interceptor) => {
      if (interceptorRef.current) throw new Error("Only one leave interceptor can be set at a time")
      interceptorRef.current = interceptor
      return () => {
        if (interceptorRef.current === interceptor) interceptorRef.current = undefined
      }
    },
  }))

  return <LeaveGuardContext.Provider value={leaveGuard}>{children}</LeaveGuardContext.Provider>
}
