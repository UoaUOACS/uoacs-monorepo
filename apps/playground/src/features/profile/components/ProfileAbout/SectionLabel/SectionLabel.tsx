import type { ReactNode } from "react"

/**
 * A `// LABEL` section heading in Cartograph CF, bolded black, with the `//` in the shared pink.
 */
export const SectionLabel = ({ children }: { children: ReactNode }) => (
  <p className="font-cartograph font-bold text-black">
    <span aria-hidden="true" className="text-primary">
      /&#47;{" "}
    </span>
    {children}
  </p>
)
