import { lazy, Suspense } from "react"

const PlainCode = ({ code }: { code: string; language?: string }) => <code>{code}</code>

// The server waits for the import.
const Highlighted = lazy(() =>
  import("./HighlightedCode").then(
    (mod) => ({ default: mod.HighlightedCode }),
    // Without this, a failed load throws and can take down the whole page.
    (error) => {
      console.error("LazyHighlightedCode: the highlighter failed to load", error)
      return { default: PlainCode }
    },
  ),
)

/** Shows plain code until the highlighter loads */
export const LazyHighlightedCode = ({ code, language }: { code: string; language?: string }) => (
  <Suspense fallback={<PlainCode code={code} />}>
    <Highlighted code={code} language={language} />
  </Suspense>
)
