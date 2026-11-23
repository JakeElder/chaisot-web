import type { Meta, StoryObj } from "@storybook/react-vite";

import ThemeProvider from "./ThemeProvider";

const meta: Meta<typeof ThemeProvider> = {
  title: "Components/ThemeProvider",
  component: ThemeProvider,
  args: {
    children: "Themed content",
  },
};

type Story = StoryObj<typeof ThemeProvider>;

export const Default: Story = {};

export default meta;
