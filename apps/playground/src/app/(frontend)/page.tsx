import type { Metadata } from "next"
import { HeroSection } from "@/features/layout/components/HeroSection/HeroSection"
import { DiscoverControls } from "@/features/project/components/DiscoverProjects/DiscoverControls"
import { DiscoverProjects } from "@/features/project/components/DiscoverProjects/DiscoverProjects"
import { FeaturedProjects } from "@/features/project/components/FeaturedProjects/FeaturedProjects"
import { SponsorsSection } from "@/features/sponsor/components/SponsorsSection/SponsorsSection"
import { SITE_NAME } from "@/lib/metadata"

export const metadata: Metadata = {
  title: `Home - ${SITE_NAME}`,
}

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <>
      <div className="flex w-full flex-col gap-15">
        {/* On mobile, the hero has the same space above it as the grid has below the controls.
            From md, the hero fills the first screen and the featured carousel starts right below
            it, with the search bar below that. */}
        <div className="flex w-full flex-col gap-10 pt-6 md:gap-0 md:pt-0">
          <HeroSection />
          <FeaturedProjects />
          <DiscoverControls searchParams={searchParams} />
        </div>

        <DiscoverProjects searchParams={searchParams} />
      </div>

      <SponsorsSection />
    </>
  )
}
