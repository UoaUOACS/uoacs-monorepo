import { HeroSection } from "@/features/layout/components/HeroSection/HeroSection"
import { DiscoverControls } from "@/features/project/components/DiscoverProjects/DiscoverControls"
import { DiscoverProjects } from "@/features/project/components/DiscoverProjects/DiscoverProjects"
import { FeaturedProjects } from "@/features/project/components/FeaturedProjects/FeaturedProjects"
import { SponsorsSection } from "@/features/sponsor/components/SponsorsSection/SponsorsSection"

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <>
      <div className="flex w-full flex-col gap-15">
        {/* From md, the hero fills the first screen and the featured carousel starts right below
            it, with the search bar below that. The featured section owns its top padding, so it
            keeps its spacing when rendered on its own (e.g. in Storybook). */}
        <div className="flex w-full flex-col gap-10 md:gap-0">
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
