import type { Meta, StoryObj } from "@storybook/react-vite";

import { VerificationInput } from "./VerificationInput";

const field = {
  name: "code",
  value: "",
  onChange: () => {},
  onBlur: () => {},
  ref: () => {},
};

const meta = {
  title: "Components/VerificationInput",
  component: VerificationInput,
  args: {
    address: "name@example.com",
    field,
    disabled: false,
    visualState: "interactive",
    masked: false,
    onSubmit: () => {},
  },
} satisfies Meta<typeof VerificationInput>;

type Story = StoryObj<typeof VerificationInput>;

export const Default: Story = {};

export const Invalid: Story = {
  args: {
    errorKey: "verification-form.error.invalid-code",
  },
};

export const Busy: Story = {
  args: {
    disabled: true,
    visualState: "busy",
  },
};

export const Success: Story = {
  args: {
    disabled: true,
    visualState: "success",
    masked: true,
  },
};

export const Locked: Story = {
  args: {
    disabled: true,
    visualState: "locked",
  },
};

export default meta;
