import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { EmptyState } from "@uoacs/ui"
import { NuqsTestingAdapter } from "nuqs/adapters/testing"
import { type ProfileTab, ProfileTabs } from "./ProfileTabs"

const meta = {
  title: "Profile/ProfileTabs",
  component: ProfileTabs,
  decorators: [
    (Story) => (
      <NuqsTestingAdapter hasMemory>
        <Story />
      </NuqsTestingAdapter>
    ),
  ],
  args: {
    tabs: [
      { id: "projects", label: "Projects", content: <p>Projects panel</p> },
      {
        id: "about",
        label: "About",
        content: (
          <EmptyState
            description="This member hasn't added any details yet."
            title="Nothing here yet"
          />
        ),
      },
    ],
  },
} satisfies Meta<typeof ProfileTabs>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithDrafts: Story = {
  name: "Owner (empty drafts tab)",
  args: {
    tabs: [
      ...meta.args.tabs,
      // The drafts page is not built yet, and only the owner sees the tab at all
      { id: "drafts", label: "Drafts", content: null },
    ],
  },
}

export const StreamedDrafts: Story = {
  name: "Owner (drafts streamed in)",
  render: (args) => {
    // Resolves long after the base tabs have rendered, so the drafts tab visibly appears
    const moreTabs = new Promise<ProfileTab[]>((resolve) =>
      setTimeout(() => resolve([{ id: "drafts", label: "Drafts", content: null }]), 3000),
    )
    return <ProfileTabs {...args} moreTabs={moreTabs} />
  },
}

export const Vertical: Story = {
  parameters: {
    layout: "padded",
  },
  args: {
    orientation: "vertical",
    tabs: [
      {
        id: "general",
        label: "General",
        content: <div className="rounded border p-6">General form content</div>,
      },
      {
        id: "edit-profile",
        label: "Edit Profile",
        content: <div className="rounded border p-6">Edit profile form content</div>,
      },
    ],
  },
}

export const VerticalSecondSelected: Story = {
  ...Vertical,
  args: {
    ...Vertical.args,
    defaultTabId: "edit-profile",
  },
}
