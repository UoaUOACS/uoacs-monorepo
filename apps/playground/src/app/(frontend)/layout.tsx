import { cn } from "@uoacs/ui/utils"
import type { Metadata } from "next"
import localFont from "next/font/local"
import { Suspense } from "react"
import { Providers } from "@/features/layout/components/Providers/Providers"
import "../globals.css"
import { Footer } from "@/features/layout/components/Footer/Footer"
import { PlaygroundNavbar } from "@/features/layout/components/PlaygroundNavbar/PlaygroundNavbar"
import { ScrollToTopOnNavigate } from "@/features/layout/components/ScrollToTopOnNavigate/ScrollToTopOnNavigate"
import { FirstLoginRedirect } from "@/features/member/components/FirstLoginRedirect/FirstLoginRedirect"
import { Routes } from "@/lib/routes"

const inter = localFont({
  src: "../../../../../packages/ui/src/styles/fonts/InterTight-Variable.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "optional",
})

const switzer = localFont({
  src: "../../../../../packages/ui/src/styles/fonts/Switzer-Variable.woff2",
  weight: "100 900",
  variable: "--font-switzer",
  display: "optional",
})

const mono = localFont({
  src: [
    {
      path: "../../../../../packages/ui/src/styles/fonts/IBMPlexMono-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../../../../packages/ui/src/styles/fonts/IBMPlexMono-Medium.woff2",
      weight: "500",
      style: "normal",
    },
  ],
  variable: "--font-mono",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["ui-monospace", "Menlo", "Consolas", "monospace"],
})

const neulis = localFont({
  src: [
    {
      path: "../../../../../packages/ui/src/styles/fonts/Neulis-Cursive-Regular.woff2",
      weight: "400",
    },
    {
      path: "../../../../../packages/ui/src/styles/fonts/Neulis-Cursive-Semi-Bold.woff2",
      weight: "600",
    },
    {
      path: "../../../../../packages/ui/src/styles/fonts/Neulis-Cursive-Bold.woff2",
      weight: "700",
    },
  ],
  variable: "--font-neulis",
  display: "swap",
})

export const metadata: Metadata = {
  title: {
    default: "UOACS Project Playground",
    template: "%s - UOACS Project Playground",
  },
  description: "A place for projects built by University of Auckland Computer Society members.",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      className={cn(
        inter.variable,
        switzer.variable,
        mono.variable,
        neulis.variable,
        // Phones show this colour past the end of the page, so it matches the footer
        "overflow-x-clip pointer-coarse:bg-gray-800",
      )}
      lang="en"
    >
      <body className="overflow-x-clip">
        <Suspense>
          <FirstLoginRedirect />
        </Suspense>
        <Providers>
          {/* The white is here because Safari would blend a body background over the html one */}
          <div className="flex min-h-screen flex-col bg-white">
            <Suspense fallback={null}>
              <ScrollToTopOnNavigate />
            </Suspense>
            <PlaygroundNavbar />
            <div className="mx-auto flex w-full max-w-[1480px] grow flex-col px-4 pb-6 md:px-12 lg:px-20">
              <main className="flex grow flex-col items-center gap-14 py-9 md:gap-30">
                {children}
              </main>
            </div>
            <Footer
              links={[
                { label: "Home", href: Routes.HOME },
                { label: "Meet The Team", href: `${process.env.NEXT_PUBLIC_WEBSITE_URL}/team` },
                { label: "Our Sponsors", href: `${process.env.NEXT_PUBLIC_WEBSITE_URL}/sponsors` },
                { label: "Events", href: `${process.env.NEXT_PUBLIC_WEBSITE_URL}/events` },
              ]}
            />
          </div>
        </Providers>
      </body>
    </html>
  )
}
