import {
  ArrowLeftEndOnRectangleIcon,
  Bars3Icon,
  EllipsisVerticalIcon,
  PencilSquareIcon,
  TrashIcon,
  UserIcon,
} from "@heroicons/react/20/solid"
import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { Dropdown } from "./Dropdown"

const meta: Meta<typeof Dropdown> = {
  title: "Primitive Components/Dropdown",
  component: Dropdown,
  parameters: {
    layout: "centered",
  },
  argTypes: {
    label: { control: "text" },
    surface: { control: "inline-radio", options: ["panel", "floating"] },
    align: { control: "inline-radio", options: ["start", "center", "end"] },
    disabled: { control: "boolean" },
    keepFocus: { control: "boolean" },
    options: { control: "object" },
    menuClassName: { control: "text" },
    indicator: { control: false },
  },
  args: {
    label: "Actions",
    theme: "ghost",
    options: [
      { label: "Edit", icon: <PencilSquareIcon className="size-4" />, onClick: () => {} },
      { label: "Duplicate", onClick: () => {} },
      {
        label: "Delete",
        icon: <TrashIcon className="size-4" />,
        tone: "destructive",
        onClick: () => {},
      },
    ],
  },
}

export default meta
type Story = StoryObj<typeof Dropdown>

export const Panel: Story = {}

export const WithActiveOption: Story = {
  args: {
    label: "Sort: Recent",
    options: [
      { label: "Recent", active: true, href: "#recent" },
      { label: "A–Z", active: false, href: "#a-z" },
      { label: "Z–A", active: false, href: "#z-a" },
      { label: "Most Popular", active: false, disabled: true, href: "#popular" },
    ],
  },
}

export const FloatingNavbarStyle: Story = {
  args: {
    label: "Socials",
    surface: "floating",
    theme: "primary",
    indicator: <Bars3Icon className="size-5" />,
    options: [
      { label: "Discord", href: "#discord" },
      { label: "Instagram", href: "#instagram" },
      { label: "GitHub", href: "#github" },
      { label: "LinkedIn", href: "#linkedin" },
    ],
  },
}

export const FloatingIconTrigger: Story = {
  args: {
    "aria-label": "Account menu",
    label: <UserIcon className="size-5" />,
    surface: "floating",
    theme: "dark",
    size: "icon",
    indicator: false,
    options: [
      { label: "Profile", icon: <UserIcon className="size-4" />, href: "#" },
      {
        label: "Log Out",
        icon: <ArrowLeftEndOnRectangleIcon className="size-4" />,
        onClick: () => {},
      },
    ],
  },
}

export const PillIconTrigger: Story = {
  args: {
    "aria-label": "Section actions",
    label: <EllipsisVerticalIcon aria-hidden="true" className="size-5" />,
    shape: "pill",
    size: "icon",
    indicator: false,
    options: [
      { label: "Edit", onClick: () => {} },
      { label: "Move up", onClick: () => {} },
      { label: "Move down", onClick: () => {} },
      { label: "Remove", tone: "destructive", onClick: () => {} },
    ],
  },
}

export const AlignStart: Story = {
  args: {
    align: "start",
    label: "Left Aligned",
  },
}

export const AlignCenter: Story = {
  args: {
    align: "center",
    label: "Centered",
  },
}

export const Disabled: Story = {
  args: {
    disabled: true,
  },
}

export const ManyOptionsScrollable: Story = {
  args: {
    label: "Select Tag",
    menuClassName: "max-h-60",
    options: Array.from({ length: 12 }).map((_, i) => ({
      label: `Option ${i + 1}`,
      active: i === 2,
      onClick: () => {},
    })),
  },
}
