import { Toaster } from "@uoacs/ui/toast"
import { NuqsAdapter } from "nuqs/adapters/next/app"
import type { ReactNode } from "react"
import { LeaveGuardProvider } from "@/features/layout/context/LeaveGuardContext"
import { SessionProvider } from "@/features/user/context/SessionContext"

export const Providers = ({ children }: { children: ReactNode }) => (
  <NuqsAdapter>
    <SessionProvider>
      <LeaveGuardProvider>
        {children}
        <Toaster />
      </LeaveGuardProvider>
    </SessionProvider>
  </NuqsAdapter>
)
