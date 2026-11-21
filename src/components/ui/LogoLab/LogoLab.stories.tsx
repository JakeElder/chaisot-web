import type { Meta, StoryObj } from "@storybook/react-vite";

import { LogoLab } from "./LogoLab";

const meta: Meta<typeof LogoLab> = {
  title: "Components/LogoLab",
  component: LogoLab,
};

type Story = StoryObj<typeof LogoLab>;

export const Default: Story = {};

export default meta;
