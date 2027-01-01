"use client"

import { PlusIcon } from "@heroicons/react/24/outline"
import { ArrowLeftEndOnRectangleIcon, ArrowUpRightIcon, UserIcon } from "@heroicons/react/24/solid"
import { AuthPages } from "@uoacs/shared"
import { authClient } from "@uoacs/shared/auth"
import type { DropdownOption } from "@uoacs/ui"
import { Button, Dropdown } from "@uoacs/ui"
import { toast } from "@uoacs/ui/toast"
import { cn } from "@uoacs/ui/utils"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { Routes } from "@/lib/routes"
import { useLeaveGuard } from "../../context/LeaveGuardContext"
import { AuthPageLink } from "../AuthPageLink/AuthPageLink"

/**
 * Props for the {@link PlaygroundNavbar} component.
 */
export interface PlaygroundNavbarProps {
  /**
   * Auth-state override, used by branch unit tests and the Storybook sandbox to
   * force the auth state even when no session is loaded. Omitted in production.
   */
  signedIn?: boolean
  /**
   * Route the logo links to.
   */
  logoHref?: string
}

/**
 * A responsive navbar for the playground, with logo, page title, and auth action
 * driven by the auth session.
 *
 * @param signedIn Optional session-state override for story/unit tests.
 * @param logoHref Route the logo links to.
 * @returns A Navbar component with logo, tagline, and auth action.
 */
export function PlaygroundNavbar({
  signedIn: signedInOverride,
  logoHref = Routes.HOME,
}: PlaygroundNavbarProps) {
  const { data: session, isPending } = authClient.useSession()
  const router = useRouter()
  const { requestLeave } = useLeaveGuard()
  const signedIn = signedInOverride ?? Boolean(session)
  const [scrolled, setScrolled] = useState(false)

  // Shows the shadow once the page scrolls under the sticky navbar
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 0)

    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [])

  // Resolves false on failure, so a guard that confirmed the leave can warn again
  const signOut = async () => {
    try {
      const { error } = await authClient.signOut()
      if (error) throw new Error(`Sign-out failed: ${error.status} ${error.statusText}`)
    } catch (error) {
      console.error(error)
      toast.error({ description: "We could not log you out. Try again." })
      return false
    }
    router.refresh()
    return true
  }

  const profileOptions: DropdownOption[] = [
    {
      href: Routes.PROFILE.ROOT,
      icon: <UserIcon className="h-4 w-4" />,
      label: "Profile",
    },
    {
      icon: <ArrowLeftEndOnRectangleIcon className="h-4 w-4" />,
      label: "Log Out",
      onClick: () => requestLeave(signOut),
    },
  ]

  return (
    // Above the page, so its content scrolls under the navbar and the profile menu opens over it
    <nav
      className={cn(
        "h-navbar sticky top-0 z-50 flex w-full flex-row items-center justify-between bg-white px-4 transition-shadow md:px-16",
        scrolled && "shadow-md",
      )}
    >
      <Link className="flex flex-row items-center gap-3" href={logoHref}>
        <Image
          alt="UOACS Logo"
          className="h-9 w-auto"
          height={40}
          loading="eager"
          src="/uoacs-logo-black.svg"
          width={167}
        />
      </Link>

      {/* While the session resolves, nothing renders in the auth slot so a signed-in user never flashes the signed-out view. */}
      {/* An explicit signedIn override (storybook/tests) renders immediately, since the sandbox has no session to wait on. */}
      {isPending && signedInOverride === undefined ? null : signedIn ? (
        <div className="flex flex-row items-center gap-3">
          <Link href={Routes.PROJECTS.CREATE}>
            <Button
              className="max-md:size-10 max-md:p-2"
              font="cartograph"
              left={<PlusIcon className="size-4" />}
              size="md"
              tabIndex={-1}
              theme="ghost"
            >
              {/* Mobile shows only the plus, so the label stays for screen readers */}
              <span className="text-base max-md:sr-only">Create</span>
            </Button>
          </Link>
          <Dropdown
            aria-label="Account menu"
            indicator={false}
            label={<UserIcon className="size-6" />}
            options={profileOptions}
            size="icon"
            surface="floating"
            theme="dark"
          />
        </div>
      ) : (
        <div className="flex shrink-0 flex-row items-center gap-3 whitespace-nowrap">
          <AuthPageLink className="inline-flex" page={AuthPages.LOGIN}>
            <Button tabIndex={-1} theme="ghost">
              Log In
            </Button>
          </AuthPageLink>
          <AuthPageLink className="md:inline-flex" page={AuthPages.SIGN_UP}>
            <Button
              right={<ArrowUpRightIcon className="h-4 w-4 md:h-6 md:w-6" />}
              tabIndex={-1}
              theme="primary"
            >
              Sign Up
            </Button>
          </AuthPageLink>
        </div>
      )}
    </nav>
  )
}
