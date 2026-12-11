import { mockMemberSummaries } from "@/features/member/mocks/MemberSummary.mock"
import { mockMember } from "@/features/profile/mocks/Member.mock"
import type { Member, Project, ProjectMedia } from "@/payload/payload-types"

export const mockProjectCoverImage: ProjectMedia = {
  id: "68e380871023ec09c1a45ec1",
  alt: "Project cover",
  uploadedBy: mockMember.id,
  url: "https://placehold.co/400x300",
  focalX: 50,
  focalY: 50,
  createdAt: "2026-01-04T02:22:09.601Z",
  updatedAt: "2026-01-04T02:22:09.601Z",
}

/** A project with its author and cover image populated */
export const mockProject: Project = {
  id: "1",
  name: "Project Playground",
  summary: "A playground where UOACS members can showcase and discover projects.",
  author: mockMember,
  coverImage: mockProjectCoverImage,
  likeCount: 1000,
  pageContent: [],
  createdAt: "2026-01-04T02:22:09.601Z",
  updatedAt: "2026-01-04T02:22:09.601Z",
}

/**
 * A project without a populated cover image, so the card shows its fallback surface
 */
export const mockProjectNoImage: Project = {
  ...mockProject,
  coverImage: mockProjectCoverImage.id,
}

/** Members with their names and profile pictures populated, to list as collaborators */
export const mockProjectCollaborators: Member[] = mockMemberSummaries.map(
  ({ id, username, name, profilePictureURL }) => {
    const [firstName, lastName] = name.split(" ")
    return {
      ...mockMember,
      id,
      username,
      firstName,
      lastName,
      profilePicture: profilePictureURL
        ? {
            id: `${id}-picture`,
            alt: name,
            url: profilePictureURL,
            createdAt: mockMember.createdAt,
            updatedAt: mockMember.updatedAt,
          }
        : undefined,
    }
  },
)
