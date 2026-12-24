import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { mocked } from "storybook/test"
import { getCurrentMember } from "@/features/member/member.queries"
import { mockMember } from "@/features/profile/mocks/Member.mock"
import { mockProject, mockProjectCollaborators } from "@/features/project/mocks/Project.mock"
import type { Member, Project } from "@/payload/payload-types"
import { ProfileProjectsSkeleton, ProfileProjectsView } from "./ProfileProjectsView"

// Signs the project's author in, which shows the owner's actions menu
const signInAsAuthor = () => {
  mocked(getCurrentMember).mockResolvedValue({
    status: "authenticated",
    member: { id: mockMember.id } as Member,
  })
}

const mockProjects: Project[] = [
  {
    ...mockProject,
    summary: "A playground where UOACS members can showcase and discover projects.",
  },
  {
    ...mockProject,
    id: "2",
    name: "Events Hub",
    likeCount: 23,
    summary: "Every UOACS event in one place.",
  },
  {
    ...mockProject,
    id: "3",
    name: "Study Buddy",
    likeCount: 12,
    summary: "A project this member collaborated on, so it shows its author instead.",
    author: mockProjectCollaborators[0],
    collaborators: [mockMember],
  },
]

const meta = {
  title: "Profile/ProfileProjects",
  component: ProfileProjectsView,
  parameters: { layout: "padded" },
  args: { memberID: mockMember.id, projects: mockProjects, likedIDs: ["2"], isOwner: true },
  argTypes: { projects: { control: false } },
} satisfies Meta<typeof ProfileProjectsView>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  beforeEach: signInAsAuthor,
}

export const Visitor: Story = {
  name: "Visitor (not the owner)",
  args: { isOwner: false },
}

export const Empty: Story = {
  name: "Empty (owner)",
  args: { projects: [] },
}

export const EmptyVisitor: Story = {
  name: "Empty (visitor)",
  args: { projects: [], isOwner: false },
}

export const Loading: Story = {
  render: () => <ProfileProjectsSkeleton />,
}
