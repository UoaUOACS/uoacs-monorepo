import type { Metadata } from "next"

export const SITE_NAME = "UOACS Project Playground"

export const baseOpenGraph = {
  siteName: SITE_NAME,
  type: "website",
  locale: "en_NZ",
} satisfies Metadata["openGraph"]
