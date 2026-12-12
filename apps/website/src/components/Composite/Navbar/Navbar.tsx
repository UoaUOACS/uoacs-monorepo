"use client"

import {
  ArrowLeftEndOnRectangleIcon,
  ArrowUpRightIcon,
  Bars3Icon,
  UserIcon,
} from "@heroicons/react/24/solid"
import { AuthPages, authPageUrl } from "@uoacs/shared"
import { Button, Dropdown, SocialIcon } from "@uoacs/ui"
import { motion } from "motion/react"
import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import type { SocialLink } from "@/components/Generic"
import { useSession } from "@/context/SessionContext"
import { logOut } from "@/lib/auth/log-out"
import { Routes, websiteUrl } from "@/lib/routes"
import { MobileNavbar } from "./MobileNavbar/MobileNavbar"
import { NavbarGradient } from "./NavbarGradient"

/**
 * Props for the {@link Navbar} component.
 */
export interface NavbarProps {
  /**
   * Links to be displayed in the center of the navbar.
   */
  links: { label: string; href: string }[]
  /**
   * Social links to be displayed in the dropdown on the right of the navbar's middle.
   */
  socialLinks: SocialLink[]
}

/**
 * A Navbar component that includes a logo, navigation links, social media dropdown, and a join button.
 *
 * @param links Links to be displayed in the center of the navbar.
 * @param socialLinks Social links to be displayed in the dropdown on the right of the navbar's middle.
 * @returns A Navbar component with logo, navigation links, social dropdown, and join button.
 */
export function Navbar({ links, socialLinks }: NavbarProps) {
  const session = useSession()
  const router = useRouter()
  const pathname = usePathname()

  const handleLogout = () => logOut(router)

  const dropdownOptions = socialLinks.map((socialLink) => ({
    label: socialLink.label,
    trailing: <SocialIcon className="h-fit w-4" icon={socialLink.icon} />,
    href: socialLink.href,
  }))

  return (
    <>
      <NavbarGradient />
      <nav className="flex flex-row items-center justify-between">
        <motion.div layoutId="navbar-logo">
          <Link className="z-50" href={Routes.HOME}>
            <Image alt="UOACS Logo" height={40} src="/uoacs-logo-bw.svg" width={167} />
          </Link>
        </motion.div>
        <MobileNavbar links={links} socialLinks={socialLinks} />
        <div className="nowrap hidden flex-row md:flex lg:gap-5">
          <div className="flex flex-row items-center gap-5">
            {links
              .filter((link) => link.label.toLowerCase() !== "home")
              .map((link) => (
                <Link className="rounded-2xl" href={link.href} key={link.href}>
                  <Button theme="primary">{link.label}</Button>
                </Link>
              ))}
            <Dropdown
              containerClassName="hidden lg:inline-flex"
              indicator={<Bars3Icon className="h-4 w-4 md:h-6 md:w-6" />}
              label="Socials"
              options={dropdownOptions}
              surface="floating"
              theme="primary"
            />
          </div>
          {session ? (
            <Dropdown
              aria-label="Account menu"
              indicator={false}
              label={<UserIcon className="h-4 w-4" />}
              options={[
                {
                  label: "Profile",
                  icon: <UserIcon className="h-4 w-4" />,
                  href: Routes.PROFILE,
                },
                {
                  label: "Log Out",
                  icon: <ArrowLeftEndOnRectangleIcon className="h-4 w-4" />,
                  onClick: handleLogout,
                },
              ]}
              surface="floating"
              theme="dark"
            />
          ) : (
            <a href={authPageUrl(AuthPages.LOGIN, websiteUrl(pathname))}>
              <Button right={<ArrowUpRightIcon className="h-4 w-4 md:h-6 md:w-6" />} theme="dark">
                Log In
              </Button>
            </a>
          )}
        </div>
      </nav>
    </>
  )
}
