"use client"

import { createContext, type ReactNode, useContext, useRef } from "react"

/**
 * Takes over a leave, for example to run it once the user confirms
 */
type LeaveInterceptor = (leave: () => void) => void

interface LeaveGuard {
  /**
   * Runs `leave`, or passes it to the page's interceptor. For leaving through an action, such as
   * signing out, which a page can't see as a navigation.
   */
  requestLeave: (leave: () => void) => void
  /**
   * Returns a function that removes the interceptor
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

  const leaveGuard: LeaveGuard = {
    requestLeave: (leave) => {
      if (interceptorRef.current) interceptorRef.current(leave)
      else leave()
    },
    interceptLeave: (interceptor) => {
      interceptorRef.current = interceptor
      return () => {
        if (interceptorRef.current === interceptor) interceptorRef.current = undefined
      }
    },
  }

  return <LeaveGuardContext.Provider value={leaveGuard}>{children}</LeaveGuardContext.Provider>
}
