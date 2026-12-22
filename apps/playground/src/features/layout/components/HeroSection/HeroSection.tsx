import { Button, Heading } from "@uoacs/ui"
import Image from "next/image"
import Link from "next/link"
import { Routes } from "@/lib/routes"

export const HeroSection = () => {
  return (
    <div className="mx-auto flex w-full max-w-full flex-col items-center justify-center gap-0 text-left md:-mt-9 md:min-h-[calc(100dvh-88px)] md:gap-0 lg:flex-row">
      <div className="z-10 mx-auto flex w-min flex-col items-start gap-3 md:max-w-full">
        <div className="flex w-max max-w-full flex-col items-start justify-start font-cartograph whitespace-nowrap sm:flex-row sm:gap-2">
          {/* Larger than heading-2's text-5xl below md, so the title is at least as wide as the
              buttons side by side and the column is flush */}
          <Heading
            className="pr-4 font-cartograph text-7xl font-bold tracking-[-10%] md:text-8xl"
            h={2}
          >
            Project
          </Heading>
          <Heading
            className="font-cartograph text-7xl font-bold tracking-[-10%] text-primary md:text-8xl"
            h={2}
            period
          >
            Playground
          </Heading>
        </div>

        <p className="flex items-baseline gap-2 text-left font-cartograph text-xs text-pretty md:text-base">
          <span className="shrink-0 font-semibold">/*</span>
          <span className="flex-1 text-secondary">
            {" "}
            A space to showcase student projects, creativity, and innovation. Explore what our
            students have created and get inspired!{" "}
            <span className="font-semibold text-black">*/</span>
          </span>
        </p>

        {/* Below md, the buttons stretch to the title's width so the column is flush */}
        <div className="flex w-full flex-row items-center gap-2 whitespace-nowrap md:w-max md:max-w-full">
          <Link className="flex-1 md:flex-none" href={Routes.PROJECTS.CREATE}>
            <Button
              className="w-full text-xs whitespace-nowrap md:w-auto md:text-base"
              font="cartograph"
              shape="pill"
              size="md"
              tabIndex={-1}
              theme="dark"
            >
              Start Creating Now!
            </Button>
          </Link>

          <Link className="flex-1 md:flex-none" href={Routes.SEARCH}>
            <Button
              className="w-full text-xs whitespace-nowrap md:w-auto md:text-base"
              font="cartograph"
              shape="pill"
              size="md"
              tabIndex={-1}
              theme="dark"
            >
              Browse
            </Button>
          </Link>
        </div>

        <div className="mt-2 flex flex-col items-start justify-start gap-4 md:w-full">
          <a
            className="group text-xs text-black underline decoration-transparent decoration-1 underline-offset-4 transition-colors duration-300 hover:text-secondary hover:decoration-current md:text-base"
            href={process.env.NEXT_PUBLIC_WEBSITE_URL}
          >
            Return to the{" "}
            <span className="font-bold text-primary transition-colors duration-300 group-hover:text-primary/50">
              UOACS
            </span>{" "}
            website
          </a>
        </div>
      </div>

      <div className="pointer-events-none relative ml-auto hidden shrink-0 items-center justify-end lg:flex">
        <Image
          alt=""
          className="h-auto max-h-[calc(100dvh-88px)] w-auto object-contain object-right"
          height={889}
          loading="eager"
          preload
          src="/hero-gradient-assets.webp"
          width={476}
        />
      </div>
    </div>
  )
}
