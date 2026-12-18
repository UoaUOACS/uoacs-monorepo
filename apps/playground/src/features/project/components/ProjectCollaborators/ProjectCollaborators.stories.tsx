import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { mockMemberSummaries } from "@/features/member/mocks/MemberSummary.mock"
import { ProjectCollaborators } from "./ProjectCollaborators"

const meta = {
  title: "Project/ProjectCollaborators",
  component: ProjectCollaborators,
  parameters: { layout: "padded" },
  args: { collaborators: mockMemberSummaries.slice(0, 5) },
  decorators: [
    (Story) => (
      <div className="mx-auto max-w-3xl">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProjectCollaborators>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const One: Story = {
  args: { collaborators: mockMemberSummaries.slice(0, 1) },
}

export const LongName: Story = {
  args: {
    collaborators: [
      { ...mockMemberSummaries[0], name: "Alexandria Montgomery-Wellington" },
      ...mockMemberSummaries.slice(1, 3),
    ],
  },
}

/**
 * Renders nothing
 */
export const None: Story = {
  args: { collaborators: [] },
}
