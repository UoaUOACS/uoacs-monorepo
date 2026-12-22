"use client"

import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/solid"
import { IntentPrefetchLink, LazyImage } from "@uoacs/ui"
import { cn } from "@uoacs/ui/utils"
import { type MouseEvent, useEffect, useRef, useState } from "react"

import { projectCardVariants } from "@/features/project/components/ProjectCard/ProjectCard.variants"
import { Routes } from "@/lib/routes"
import type { Project } from "@/payload/payload-types"

/**
 * How long a slide stays in focus before the carousel advances on its own
 */
const AUTO_ADVANCE_MS = 5000

/**
 * How far the pointer must move before a click on a slide counts as a swipe, not a link click
 */
const DRAG_THRESHOLD_PX = 10

/**
 * Scrolls the given carousel track so the slide at the given index is centred.
 *
 * @param track The carousel's scrollable track.
 * @param index The index of the slide to scroll to.
 * @param smooth Whether to scroll smoothly, false for reduced-motion users.
 */
const scrollSlideToCentre = (track: HTMLElement, index: number, smooth: boolean) => {
  const slide = track.children[index]
  if (!(slide instanceof HTMLElement)) return
  const trackRect = track.getBoundingClientRect()
  const slideRect = slide.getBoundingClientRect()
  const delta = slideRect.left + slideRect.width / 2 - (trackRect.left + trackRect.width / 2)
  track.scrollBy({ behavior: smooth ? "smooth" : "instant", left: delta })
}

/**
 * Props for the {@link FeaturedProjectsCarousel} component
 */
export interface FeaturedProjectsCarouselProps {
  /**
   * The featured projects, newest first
   */
  projects: Omit<Project, "pageContent">[]
}

/**
 * A self-advancing carousel of featured projects. The active slide is centred and sharp while the
 * neighbouring slides sit shorter and blurred, and everything past the content container fades
 * toward the page edges. The bars below the track jump to a slide and the arrows step back and
 * forward. Rotation pauses on hover and focus and never starts for reduced-motion users.
 *
 * @param projects The featured projects, newest first.
 * @returns a featured projects carousel
 */
export const FeaturedProjectsCarousel = ({ projects }: FeaturedProjectsCarouselProps) => {
  const trackRef = useRef<HTMLDivElement>(null)
  const dragStartRef = useRef<{ x: number; y: number } | null>(null)
  // The index the track is scrolling to, resynced with the settled slide below. Kept in a ref so
  // repeated arrow clicks build on it before the scroll has settled into a new active state.
  const targetIndexRef = useRef(0)
  const [activeIndex, setActiveIndex] = useState(0)
  // The slide the carousel is focused on or moving to. Visual state (size, blur, title) keys on
  // this rather than the settled index, so a card is already at full size when it settles in.
  const [focusIndex, setFocusIndex] = useState(0)
  // Hovering and focusing pause the rotation independently, so one ending doesn't restart it
  // while the other still applies.
  const [focused, setFocused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const isPaused = focused || hovered
  const { overlay, title } = projectCardVariants()

  const count = projects.length

  /**
   * Scrolls the track so the slide at the given index is centred.
   *
   * @param index The index of the slide to scroll to.
   */
  const goTo = (index: number) => {
    const track = trackRef.current
    if (!track) return
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    targetIndexRef.current = index
    setFocusIndex(index)
    scrollSlideToCentre(track, index, !reducedMotion)
  }

  /**
   * Handles a slide link's click: a swipe scrolls the track, an inactive slide centres itself,
   * and only the active slide opens its project page.
   *
   * @param event The link's click event.
   * @param index The index of the clicked slide.
   * @param isActive Whether the clicked slide is the centred one.
   */
  const handleSlideClick = (
    event: MouseEvent<HTMLAnchorElement>,
    index: number,
    isActive: boolean,
  ) => {
    const start = dragStartRef.current
    dragStartRef.current = null
    // Keyboard activation reports no pointer position (detail 0), so it can never be a swipe
    if (event.detail === 0) return
    if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > DRAG_THRESHOLD_PX) {
      event.preventDefault()
      return
    }
    if (!isActive) {
      event.preventDefault()
      goTo(index)
    }
  }

  // Keep the active slide in sync with the track's settled scroll position, so swiping, keyboard
  // scrolling and button navigation all update the arrows, bars and blurring.
  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    const update = () => {
      const trackRect = track.getBoundingClientRect()
      const centre = trackRect.left + trackRect.width / 2
      let nearest = 0
      let nearestDistance = Number.POSITIVE_INFINITY
      for (let i = 0; i < track.children.length; i++) {
        const child = track.children[i]
        if (!(child instanceof HTMLElement)) continue
        const childRect = child.getBoundingClientRect()
        const distance = Math.abs(childRect.left + childRect.width / 2 - centre)
        if (distance < nearestDistance) {
          nearestDistance = distance
          nearest = i
        }
      }
      setActiveIndex(nearest)
      targetIndexRef.current = nearest
      setFocusIndex(nearest)
    }

    // Scrollend fires once scrolling settles; fall back to debounced scroll where unsupported
    if ("onscrollend" in HTMLElement.prototype) {
      track.addEventListener("scrollend", update)
      return () => track.removeEventListener("scrollend", update)
    }

    let timeout: ReturnType<typeof setTimeout> | undefined
    const onScroll = () => {
      clearTimeout(timeout)
      timeout = setTimeout(update, 100)
    }
    track.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      track.removeEventListener("scroll", onScroll)
      clearTimeout(timeout)
    }
  }, [])

  // Advance to the next slide automatically, pausing while the section is hovered or focused.
  // Reduced-motion users get no rotation at all, only the manual controls.
  useEffect(() => {
    if (isPaused || count < 2) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const id = setInterval(() => {
      const track = trackRef.current
      if (!track) return
      // Skip ticks that land mid-transition; a fresh one starts after the next settle
      if (targetIndexRef.current !== activeIndex) return
      const next = (activeIndex + 1) % count
      setFocusIndex(next)
      scrollSlideToCentre(track, next, true)
      targetIndexRef.current = next
    }, AUTO_ADVANCE_MS)
    return () => clearInterval(id)
  }, [activeIndex, count, isPaused])

  // The home page hides the whole section under two projects; this only guards its own renders
  if (count === 0) return null

  return (
    <section
      aria-label="Featured projects"
      aria-roledescription="carousel"
      className="flex w-full flex-col pt-6 md:pb-15"
      onBlurCapture={() => setFocused(false)}
      onFocusCapture={(event) => {
        // Only keyboard focus pauses the rotation; a clicked button keeps focus without
        // :focus-visible, so mouse users' clicks don't leave the carousel stopped
        if (event.target instanceof HTMLElement && event.target.matches(":focus-visible")) {
          setFocused(true)
        }
      }}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <p className="font-cartograph text-base font-semibold md:text-lg">
        {/** biome-ignore lint/suspicious/noCommentText: the // is not for a comment */}
        <span className="text-primary">// </span>Featured
      </p>

      {/* Full bleed, so the slides can extend past the content container's edges */}
      <div className="relative -mx-4 mt-8 md:-mx-12 lg:-mx-20">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-4 bg-linear-to-r from-white to-transparent md:w-12 lg:w-20" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-4 bg-linear-to-l from-white to-transparent md:w-12 lg:w-20" />

        {count > 1 && (
          <button
            aria-label="Previous slide"
            className="absolute top-1/2 left-6 z-20 grid size-11 -translate-y-1/2 touch-manipulation place-items-center rounded-full bg-black text-white shadow-md transition-colors hover:bg-gray-800 md:left-14 lg:left-24"
            onClick={() => goTo((targetIndexRef.current - 1 + count) % count)}
            type="button"
          >
            <ChevronLeftIcon className="size-5" />
          </button>
        )}
        {count > 1 && (
          <button
            aria-label="Next slide"
            className="absolute top-1/2 right-6 z-20 grid size-11 -translate-y-1/2 touch-manipulation place-items-center rounded-full bg-black text-white shadow-md transition-colors hover:bg-gray-800 md:right-14 lg:right-24"
            onClick={() => goTo((targetIndexRef.current + 1) % count)}
            type="button"
          >
            <ChevronRightIcon className="size-5" />
          </button>
        )}

        {/* biome-ignore lint/a11y/useSemanticElements: the WAI-ARIA carousel pattern marks the scrollable track as a group */}
        <div
          aria-label="Slides"
          className="flex touch-manipulation snap-x snap-mandatory [scrollbar-width:none] items-center gap-24 overflow-x-auto overscroll-x-contain px-[max(1rem,calc((100%-43rem)/2))] py-4 [&::-webkit-scrollbar]:hidden"
          onPointerCancel={() => {
            dragStartRef.current = null
          }}
          onPointerDown={(event) => {
            dragStartRef.current = { x: event.clientX, y: event.clientY }
          }}
          ref={trackRef}
          role="group"
          // biome-ignore lint/a11y/noNoninteractiveTabindex: the track is natively scrollable and focusable so keyboard users can scroll it, per the WAI-ARIA carousel pattern
          tabIndex={0}
        >
          {projects.map((project, index) => {
            // Visual state keys on focusIndex, so the card grows while it slides into place
            const isFront = index === focusIndex
            const image = typeof project.coverImage === "object" ? project.coverImage : undefined
            return (
              // biome-ignore lint/a11y/useSemanticElements: the WAI-ARIA carousel pattern marks each slide as a group
              <div
                aria-label={`${index + 1} of ${count}`}
                aria-roledescription="slide"
                className={cn(
                  "group relative aspect-[7/5] w-[min(43rem,calc(100vw-2rem))] shrink-0 snap-center overflow-hidden motion-safe:transition-transform motion-safe:duration-300",
                  isFront ? "" : "scale-y-80",
                )}
                key={project.id}
                role="group"
              >
                <IntentPrefetchLink
                  className="block h-full w-full"
                  href={Routes.PROJECTS.ID(project.id)}
                  onClick={(event) => handleSlideClick(event, index, isFront)}
                >
                  {/* The link's text names the slide, so the image itself is decorative */}
                  {image?.url && (
                    <LazyImage
                      alt=""
                      className={cn(
                        "object-cover motion-safe:transition-[filter,opacity]",
                        // Side slides blur uniformly: the image is scaled up so the blur's soft
                        // edges are clipped away by the slide, keeping the card flat to its
                        // border. The blur eases with the slide's height so a side card reads
                        // as gradually brought into focus; the over-scale snaps while the blur
                        // is still heavy, so it's never seen.
                        isFront ? "" : "scale-x-125 scale-y-175 blur-2xl",
                      )}
                      containerClassName={cn(
                        "h-full w-full",
                        // The hover zoom lives on the container so its animation can never ride
                        // along on the blur's over-scale when a slide becomes active
                        isFront && "transition-transform duration-300 group-hover:scale-105",
                      )}
                      fill
                      focalPoint={{ focalX: image.focalX, focalY: image.focalY }}
                      // The first slide is likely the section's largest paint
                      priority={index === 0}
                      sizes="(min-width: 45rem) 43rem, calc(100vw - 2rem)"
                      src={image.url}
                    />
                  )}
                  <div
                    className={cn(
                      overlay(),
                      "transition-opacity duration-500",
                      isFront ? "opacity-100" : "opacity-0",
                    )}
                  >
                    <span className={title()}>{project.name}</span>
                  </div>
                </IntentPrefetchLink>
              </div>
            )
          })}
        </div>
      </div>

      <p aria-live={isPaused ? "polite" : "off"} className="sr-only" role="status">
        Slide {activeIndex + 1} of {count}
      </p>

      {count > 1 && (
        <div className="mt-4 flex items-center justify-center gap-2">
          {projects.map((project, index) => (
            <button
              aria-current={index === focusIndex ? "true" : undefined}
              aria-label={`Go to slide ${index + 1}`}
              className="touch-manipulation py-2.5"
              key={project.id}
              onClick={() => goTo(index)}
              type="button"
            >
              <span
                className={cn(
                  "block h-1 w-10 rounded-full transition-all md:w-16",
                  index === focusIndex
                    ? "scale-y-100 bg-gray-900"
                    : "scale-y-50 bg-gray-400 hover:bg-gray-500",
                )}
              />
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
