import "../src/globals.css";

import type { Preview } from "@storybook/react-vite";

import ThemeProvider from "../src/components/ui/ThemeProvider";

const preview: Preview = {
  parameters: {
    layout: "fullscreen",
  },
  decorators: [
    (Story) => (
      <ThemeProvider>
        <Story />
      </ThemeProvider>
    ),
  ],
};

export default preview;
