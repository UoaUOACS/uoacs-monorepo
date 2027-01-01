const websiteUrl = process.env.NEXT_PUBLIC_WEBSITE_URL

const links: { label: string; href: string | undefined; playground?: boolean }[] = [
  { label: "Website", href: websiteUrl },
  { label: "Project Playground", href: process.env.NEXT_PUBLIC_PROJECTS_URL, playground: true },
]

interface AuthFooterProps {
  showPlayground: boolean
}

/**
 * A footer for the auth app, with copyright, privacy policy and links to the other UOACS apps.
 *
 * @returns A Footer component with copyright, privacy policy and app links.
 */
export function AuthFooter({ showPlayground }: AuthFooterProps) {
  const visibleLinks = links.filter((link) => showPlayground || !link.playground)
  return (
    <footer className="flex w-full flex-row flex-wrap items-start justify-between gap-4 bg-gray-800 p-5 text-white md:p-6">
      <div className="flex flex-col gap-1">
        <p className="paragraph-sm text-gray-400">UOACS &copy; {new Date().getFullYear()}</p>
        <a
          className="paragraph-xs w-fit text-gray-400 transition-colors hover:text-white"
          href={`${websiteUrl}/privacy`}
        >
          Privacy Policy
        </a>
      </div>
      <nav aria-label="Footer navigation" className="flex flex-row gap-6">
        {visibleLinks.map(({ label, href }) => (
          <a
            className="paragraph-sm w-fit font-medium after:block after:w-0 after:border-b after:border-gray-300 after:transition-[width] after:duration-300 after:ease-[cubic-bezier(0.25,0.1,0.35,1)] hover:after:w-full"
            href={href}
            key={label}
          >
            {label}
          </a>
        ))}
      </nav>
    </footer>
  )
}
