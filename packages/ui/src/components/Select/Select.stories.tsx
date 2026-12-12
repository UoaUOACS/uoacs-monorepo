import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { useState } from "react"
import { Input } from "../Input/Input"
import { Select } from "./Select"

const meta: Meta<typeof Select> = {
  title: "Primitive Components/Select",
  component: Select,
  decorators: [
    (Story, context) => (
      <div className={context.name === "Side By Side With Input" ? "w-160 max-w-full" : "w-80"}>
        <Story />
      </div>
    ),
  ],
  args: {
    label: "Label",
    options: ["Option 1", "Option 2", "Option 3"],
    value: "",
    error: undefined,
    onChange: () => {},
  },
  argTypes: {
    label: { control: "text" },
    hint: { control: "text" },
    options: { control: "object" },
    error: { control: "text" },
    placeholder: { control: "text" },
    className: { control: "text" },
    containerClassName: { control: "text" },
    required: { control: "boolean" },
    disabled: { control: "boolean" },
  },
}

export default meta
type Story = StoryObj<typeof Select>

export const Primary: Story = {
  render: (args) => {
    const [value, setValue] = useState("")
    return <Select {...args} onChange={setValue} value={value} />
  },
}

export const WithPreselected: Story = {
  render: (args) => {
    const [value, setValue] = useState("Option 2")
    return <Select {...args} onChange={setValue} value={value} />
  },
}

export const WithError: Story = {
  render: (args) => {
    const [value, setValue] = useState("")
    return <Select {...args} error="Please select an option" onChange={setValue} value={value} />
  },
}

export const Required: Story = {
  render: (args) => {
    const [value, setValue] = useState("")
    return <Select {...args} onChange={setValue} required value={value} />
  },
}

export const Disabled: Story = {
  render: (args) => {
    const [value, setValue] = useState("Option 2")
    return <Select {...args} disabled onChange={setValue} value={value} />
  },
}

export const WithObjectAndDisabledOptions: Story = {
  render: (args) => {
    const [value, setValue] = useState("second-year")
    return (
      <Select
        {...args}
        hint="Matches your current university enrolment"
        label="Year of Study"
        onChange={setValue}
        options={[
          { label: "First Year", value: "first-year" },
          { label: "Second Year", value: "second-year" },
          { label: "Third Year", value: "third-year" },
          { label: "Postgraduate (Unavailable)", value: "postgrad", disabled: true },
        ]}
        value={value}
      />
    )
  },
}

export const SideBySideWithInput: Story = {
  render: () => {
    const [gender, setGender] = useState("Female")
    return (
      <div className="flex w-full flex-col gap-4 md:flex-row">
        <Select
          label="Gender"
          onChange={setGender}
          options={["Female", "Male", "Non-binary", "Prefer not to say"]}
          required
          value={gender}
        />
        <Input label="Phone Number" placeholder="021 123 4567" type="text" />
      </div>
    )
  },
}
