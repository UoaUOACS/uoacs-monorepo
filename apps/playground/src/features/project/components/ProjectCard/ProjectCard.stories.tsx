import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { mocked } from "storybook/test"
import { getCurrentMember } from "@/features/member/member.queries"
import { mockMember } from "@/features/profile/mocks/Member.mock"
import {
  mockProject,
  mockProjectCollaborators,
  mockProjectCoverImage,
  mockProjectNoImage,
} from "@/features/project/mocks/Project.mock"
import type { Member, Project } from "@/payload/payload-types"
import { ProjectCard } from "./ProjectCard"

// Signs the project's author in, which shows the owner's actions menu
const signInAsAuthor = () => {
  mocked(getCurrentMember).mockResolvedValue({
    status: "authenticated",
    member: { id: mockMember.id } as Member,
  })
}

const meta = {
  title: "Components/ProjectCard",
  component: ProjectCard,
  parameters: {
    layout: "centered",
    // The owner stories' actions menu reads the session pathname and router
    nextjs: { appDirectory: true },
  },
  decorators: [
    (Story) => (
      <div style={{ width: 320 }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ProjectCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    project: mockProject,
  },
}

export const Liked: Story = {
  args: {
    project: mockProject,
    liked: true,
  },
}

export const WithAward: Story = {
  name: "With award",
  args: {
    project: { ...mockProject, awardType: "Best Design" },
  },
}

export const WithHackathon: Story = {
  name: "With hackathon",
  args: {
    project: { ...mockProject, hackathon: "UOACS x DEV Hackathon 2026" },
  },
}

export const WithHackathonAndAward: Story = {
  name: "With hackathon and award",
  args: {
    project: {
      ...mockProject,
      hackathon: "UOACS x DEV Hackathon 2026",
      awardType: "Best Design",
    },
  },
}

export const Owner: Story = {
  name: "Owner (actions menu on hover)",
  beforeEach: signInAsAuthor,
  args: { project: mockProject },
}

export const NoImage: Story = {
  name: "No image (fallback gray surface)",
  args: {
    project: mockProjectNoImage,
  },
}

export const NoImageWithAward: Story = {
  name: "No image with award",
  args: {
    project: { ...mockProjectNoImage, awardType: "Best Design" },
  },
}

export const LongAuthorName: Story = {
  name: "Long author name",
  args: {
    project: {
      ...mockProject,
      name: "Design Systems Workshop",
      author: { ...mockMember, username: "a-very-long-author-name-that-should-truncate-nicely" },
      awardType: "Best Design",
    },
  },
}

export const WithProfilePicture: Story = {
  name: "With profile picture",
  args: {
    project: {
      ...mockProject,
      author:
        mockProjectCollaborators.find(({ profilePicture }) => profilePicture) ??
        mockProjectCollaborators[0],
    },
  },
}

export const Anonymous: Story = {
  name: "Anonymous (no author link)",
  args: {
    project: { ...mockProject, anonymous: true },
  },
}

export const LongTitle: Story = {
  name: "Long title",
  args: {
    project: {
      ...mockProject,
      name: "A Very Long Project Title That Might Wrap Onto Several Lines Over The Image",
      likeCount: 31415,
    },
  },
}

const mockProfileProject: Project = {
  ...mockProject,
  summary: "A playground where UOACS members can showcase and discover projects.",
  awardType: "Most Creative",
  awardEvent: "UOACS x DEV Hackathon 2026",
}

// Overrides the 320px default so the wide card can fill the viewport, up to 1265px.
const profileDecorators: Story["decorators"] = [
  (Story) => (
    <div style={{ width: "min(1265px, calc(100vw - 2rem))" }}>
      <Story />
    </div>
  ),
]

export const Profile: Story = {
  parameters: { layout: "padded" },
  decorators: profileDecorators,
  args: {
    variant: "profile",
    project: { ...mockProfileProject, awardType: undefined, awardEvent: undefined },
  },
}

export const ProfileWithAward: Story = {
  name: "Profile with award",
  parameters: { layout: "padded" },
  decorators: profileDecorators,
  args: { variant: "profile", project: mockProfileProject },
}

export const ProfileWithHackathon: Story = {
  name: "Profile with hackathon",
  parameters: { layout: "padded" },
  decorators: profileDecorators,
  args: {
    variant: "profile",
    project: {
      ...mockProfileProject,
      hackathon: "UOACS x DEV Hackathon 2026",
      awardType: undefined,
      awardEvent: undefined,
    },
  },
}

export const ProfileWithAwardAndHackathon: Story = {
  name: "Profile with award and hackathon",
  parameters: { layout: "padded" },
  decorators: profileDecorators,
  args: {
    variant: "profile",
    project: { ...mockProfileProject, hackathon: "UOACS x DEV Hackathon 2026" },
  },
}

export const ProfileNoImage: Story = {
  name: "Profile no image",
  parameters: { layout: "padded" },
  decorators: profileDecorators,
  args: {
    variant: "profile",
    project: { ...mockProfileProject, coverImage: mockProjectCoverImage.id },
  },
}

export const ProfileNoImageOwner: Story = {
  name: "Profile no image with Owner",
  parameters: { layout: "padded" },
  decorators: profileDecorators,
  beforeEach: signInAsAuthor,
  args: {
    variant: "profile",
    project: { ...mockProfileProject, coverImage: mockProjectCoverImage.id },
  },
}

export const ProfileLongSummary: Story = {
  name: "Profile long summary",
  parameters: { layout: "padded" },
  decorators: profileDecorators,
  args: {
    variant: "profile",
    project: { ...mockProfileProject, summary: "A very long description. ".repeat(30) },
  },
}

export const ProfileLongTitle: Story = {
  name: "Profile long title",
  parameters: { layout: "padded" },
  decorators: profileDecorators,
  args: {
    variant: "profile",
    project: {
      ...mockProfileProject,
      name: "A Very Long Project Title That Might Wrap Onto Several Lines Beside The Image",
    },
  },
}

export const ProfileDraftOwner: Story = {
  name: "Profile draft owner (Submit in the actions menu, no likes)",
  parameters: { layout: "padded" },
  decorators: profileDecorators,
  beforeEach: signInAsAuthor,
  args: {
    variant: "profile",
    project: {
      ...mockProfileProject,
      awardType: undefined,
      awardEvent: undefined,
      _status: "draft",
    },
  },
}

export const ProfileOwner: Story = {
  name: "Profile owner (with actions menu)",
  parameters: { layout: "padded" },
  decorators: profileDecorators,
  beforeEach: signInAsAuthor,
  args: { variant: "profile", project: mockProfileProject },
}

export const ProfileTablet: Story = {
  name: "Profile tablet (834px)",
  parameters: { layout: "padded" },
  globals: { viewport: { value: "tablet", isRotated: false } },
  decorators: profileDecorators,
  args: { variant: "profile", project: mockProfileProject },
}

export const ProfileMobile: Story = {
  name: "Profile mobile (414px)",
  parameters: { layout: "padded" },
  globals: { viewport: { value: "mobile2", isRotated: false } },
  decorators: profileDecorators,
  args: { variant: "profile", project: mockProfileProject },
}

export const ProfileCollaborator: Story = {
  name: "Profile on a collaborator's page",
  parameters: { layout: "padded" },
  decorators: profileDecorators,
  args: {
    variant: "profile",
    profileMemberID: mockMember.id,
    project: {
      ...mockProfileProject,
      author: mockProjectCollaborators[0],
      collaborators: [mockMember],
    },
  },
}

export const ProfileWithCollaborators: Story = {
  name: "Profile with collaborators",
  parameters: { layout: "padded" },
  decorators: profileDecorators,
  args: {
    variant: "profile",
    project: { ...mockProfileProject, collaborators: mockProjectCollaborators },
  },
}

export const ProfileAnonymousCollaborator: Story = {
  name: "Profile on a collaborator's page (anonymous author)",
  parameters: { layout: "padded" },
  decorators: profileDecorators,
  args: {
    variant: "profile",
    profileMemberID: mockMember.id,
    project: {
      ...mockProfileProject,
      anonymous: true,
      author: null as unknown as Project["author"],
      collaborators: [],
    },
  },
}
