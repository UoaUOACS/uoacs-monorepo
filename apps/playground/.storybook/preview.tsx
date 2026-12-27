import type { Preview } from "@storybook/nextjs-vite"
import { Toaster } from "@uoacs/ui/toast"
import { sb } from "storybook/test"
import { LeaveGuardProvider } from "../src/features/layout/context/LeaveGuardContext"
import "../src/app/globals.css"
import "@uoacs/ui/styles/fonts.css"

// The real actions import Payload, which cannot run in the browser
sb.mock(import("../src/features/project/actions/setLike.ts"))
sb.mock(import("../src/features/project/actions/saveProject.ts"))
sb.mock(import("../src/features/project/actions/uploadProjectMedia.ts"))
sb.mock(import("../src/features/project/actions/deleteProject.ts"))
sb.mock(import("../src/features/project/actions/checkProjectAuthor.ts"))
sb.mock(import("../src/features/project/actions/submitProject.ts"))
sb.mock(import("../src/features/member/actions/editMember.ts"))
sb.mock(import("../src/features/member/actions/uploadProfilePicture.ts"))
// The real queries read the session and Payload
sb.mock(import("../src/features/member/member.queries.ts"))
sb.mock(import("../src/features/member/actions/searchMembers.ts"))

const preview: Preview = {
  decorators: [
    (Story) => (
      <LeaveGuardProvider>
        <Story />
        <Toaster />
      </LeaveGuardProvider>
    ),
  ],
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
