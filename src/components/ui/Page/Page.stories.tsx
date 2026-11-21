import type { Meta, StoryObj } from "@storybook/react-vite";

import { LanguageSelector } from "../LanguageSelector";
import { Logo } from "../Logo";
import * as Page from "./Page";

const meta: Meta<typeof Page.Root> = {
  title: "Components/Page",
  component: Page.Root,
};

type Story = StoryObj<typeof Page.Root>;

export const Default: Story = {
  render: () => (
    <Page.Root>
      <Page.Header>Header</Page.Header>
      <Page.Body>Body</Page.Body>
      <Page.Footer>Footer</Page.Footer>
    </Page.Root>
  ),
};

export const WithLanguageSelector: Story = {
  render: () => (
    <Page.Root>
      <Page.Header>
        <Logo style={{ display: "block", width: "auto", height: "16px" }} />
      </Page.Header>
      <Page.Body>Body</Page.Body>
      <Page.Footer>
        <span>chaisot</span>
        <LanguageSelector />
      </Page.Footer>
    </Page.Root>
  ),
};

export default meta;
