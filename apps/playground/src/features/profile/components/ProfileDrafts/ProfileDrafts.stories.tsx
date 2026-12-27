import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { mocked } from "storybook/test"
import { getCurrentMember } from "@/features/member/member.queries"
import { mockMember } from "@/features/profile/mocks/Member.mock"
import { mockProject, mockProjectCoverImage } from "@/features/project/mocks/Project.mock"
import type { Member, Project } from "@/payload/payload-types"
import { ProfileDraftsView } from "./ProfileDraftsView"

// Signs the drafts' author in, which shows the owner's actions menu
const signInAsAuthor = () => {
  mocked(getCurrentMember).mockResolvedValue({
    status: "authenticated",
    member: { id: mockMember.id } as Member,
  })
}

const mockDrafts: Project[] = [
  {
    ...mockProject,
    _status: "draft",
    name: "Study Planner",
    summary: "Plans a semester's study around assignment deadlines.",
    likeCount: 0,
  },
  {
    ...mockProject,
    id: "2",
    _status: "draft",
    name: "Untitled idea",
    summary: "",
    // An unpopulated cover, so the card shows its fallback surface
    coverImage: mockProjectCoverImage.id,
    likeCount: 0,
  },
]

const meta = {
  title: "Profile/ProfileDrafts",
  component: ProfileDraftsView,
  parameters: { layout: "padded" },
  args: { drafts: mockDrafts },
  argTypes: { drafts: { control: false } },
  beforeEach: signInAsAuthor,
} satisfies Meta<typeof ProfileDraftsView>

export default meta
type Story = StoryObj<typeof meta>

/**
 * The second draft has only a title so far
 */
export const Default: Story = {}

export const Empty: Story = {
  args: { drafts: [] },
}
