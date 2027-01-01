import type { Preview } from "@storybook/nextjs-vite"
import { withProviders } from "./decorators"
import "../src/app/globals.css"
import "@uoacs/ui/styles/fonts.css"

const preview: Preview = {
  decorators: [withProviders],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
}

export default preview
