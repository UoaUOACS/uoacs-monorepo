import { Button, Heading } from "@uoacs/ui"
import Image from "next/image"
import Link from "next/link"
import { Routes } from "@/lib/routes"

export const HeroSection = () => {
  return (
    <div className="mx-auto flex w-full max-w-full flex-col items-center justify-center gap-0 text-left md:-mt-9 md:min-h-[calc(100dvh-var(--spacing-navbar))] md:gap-0 lg:flex-row">
      <div className="z-10 mx-auto flex w-min flex-col items-start gap-3 md:max-w-full lg:shrink-0">
        <div className="flex w-max max-w-full flex-col items-start justify-start font-cartograph whitespace-nowrap sm:flex-row sm:gap-2">
          {/* Larger than heading-2's text-5xl below md, so the title is at least as wide as the
              buttons side by side and the column is flush */}
          <Heading
            className="pr-4 font-cartograph text-7xl font-bold tracking-[-10%] md:text-8xl"
            h={2}
          >
            Project
          </Heading>
          {/* The gradient is clipped to the text, so the period keeps its own solid colour. Its last
              stop sits past the end of the word, so the word stops short of the palest pink. The
              padding extends it under the descenders of "y" and "g", which hang below the
              leading-none line box, and the negative margin cancels it out in the layout. On hover
              it fades to purple, pink and coral: Tailwind registers its gradient stops as typed
              properties, so their colours and positions can transition. */}
          <Heading
            className="-mb-[0.2em] bg-linear-to-r from-primary from-70% via-[#FF7CAC] via-90% to-[#FFE7F0] to-125% bg-clip-text pb-[0.2em] font-cartograph text-7xl font-bold tracking-[-10%] text-transparent [transition-property:--tw-gradient-from,--tw-gradient-via,--tw-gradient-to,--tw-gradient-from-position,--tw-gradient-via-position,--tw-gradient-to-position] duration-500 hover:from-[#A939E4] hover:from-0% hover:via-[#FF51A5] hover:via-40% hover:to-[#FE8268] hover:to-87% motion-reduce:transition-none md:text-8xl"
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

          <Link className="flex-1 md:flex-none" href={Routes.DISCOVER}>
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

      {/* Hugs the screen's right edge: the negative margin cancels the layout's lg:px-20, plus the
          space beside the 1480px container on wider screens. The image fills the hero's height,
          and shrinks on tall, narrow screens to leave room for the text. */}
      <div className="pointer-events-none relative ml-auto hidden min-w-0 items-center justify-end lg:-mr-[calc(5rem+max(0px,(100vw-1480px)/2))] lg:flex">
        <Image
          alt=""
          className="h-[calc(100dvh-var(--spacing-navbar))] w-auto max-w-full object-contain object-right"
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
