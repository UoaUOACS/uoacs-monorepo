import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { mockMemberSummaries } from "@/features/member/mocks/MemberSummary.mock"
import { MemberSearchResults } from "./MemberSearchResults"

const meta = {
  title: "Components/MemberSearchResults",
  component: MemberSearchResults,
  parameters: { layout: "padded" },
  args: { members: mockMemberSummaries },
  argTypes: { members: { control: false } },
} satisfies Meta<typeof MemberSearchResults>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const OneMember: Story = {
  name: "One member",
  args: { members: mockMemberSummaries.slice(0, 1) },
}

/** Renders nothing, so the project results move up. */
export const Empty: Story = {
  args: { members: [] },
}
