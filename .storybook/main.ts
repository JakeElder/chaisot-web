import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  stories: ["../src/components/ui/**/*.stories.@(ts|tsx)"],
  staticDirs: ["../public", "./public"],
  managerHead: (head) => `
    ${head}
    <link rel="icon" type="image/png" href="/favicon.png" />
  `,
  typescript: {
    reactDocgen: "react-docgen",
  },
  viteFinal: async (config) => ({
    ...config,
    build: {
      ...config.build,
      sourcemap: true,
    },
    css: {
      ...config.css,
      devSourcemap: true,
      modules: {
        ...config.css?.modules,
        generateScopedName: "[folder]-[local]-[hash:base64:4]",
      },
    },
    optimizeDeps: {
      ...config.optimizeDeps,
      include: [...(config.optimizeDeps?.include ?? []), "react", "react-dom"],
    },
  }),
};

export default config;
