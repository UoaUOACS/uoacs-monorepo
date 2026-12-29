import { Button, Heading } from "@uoacs/ui"
import Image from "next/image"
import Link from "next/link"
import { Routes } from "@/lib/routes"

export const HeroSection = () => {
  return (
    <div className="mx-auto flex w-full max-w-full flex-col items-center justify-center gap-0 text-left md:-mt-9 md:min-h-[calc(100dvh-var(--spacing-navbar))] md:gap-0 lg:flex-row">
      <div className="z-10 mx-auto flex w-[80%] min-w-min flex-col items-start gap-3 md:w-min md:max-w-full">
        <div className="flex w-max max-w-full flex-col items-start justify-start font-cartograph whitespace-nowrap sm:flex-row sm:gap-2">
          <Heading className="pr-4 font-cartograph font-bold tracking-[-10%]" h={2}>
            Project
          </Heading>
          <Heading className="font-cartograph font-bold tracking-[-10%] text-primary" h={2} period>
            Playground
          </Heading>
        </div>

        <p className="flex items-baseline gap-2 text-left font-cartograph text-xs text-pretty text-secondary md:text-base">
          <span className="shrink-0 font-semibold text-primary">/*</span>
          <span className="flex-1">
            {" "}
            A space to showcase student projects, creativity, and innovation. Explore what our
            students have created and get inspired!{" "}
            <span className="font-semibold text-primary">*/</span>
          </span>
        </p>

        <div className="flex w-max max-w-full flex-row items-center justify-center gap-2 whitespace-nowrap">
          <Link href={Routes.PROJECTS.CREATE}>
            <Button
              className="text-xs whitespace-nowrap md:text-base"
              font="cartograph"
              shape="pill"
              size="md"
              tabIndex={-1}
              theme="primary-dark"
            >
              Start Creating Now!
            </Button>
          </Link>

          <Link href={Routes.DISCOVER}>
            <Button
              className="text-xs whitespace-nowrap md:text-base"
              font="cartograph"
              shape="pill"
              size="md"
              tabIndex={-1}
              theme="primary-dark"
            >
              Browse
            </Button>
          </Link>
        </div>

        <div className="h-1.5 w-full bg-linear-to-r from-[#FF307C] to-[#2134FF] mask-[linear-gradient(to_right,white,transparent)]" />

        <div className="flex flex-col items-start justify-start gap-4 md:w-full">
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
          className="h-auto max-h-[calc(100dvh-var(--spacing-navbar))] w-auto object-contain object-right"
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
