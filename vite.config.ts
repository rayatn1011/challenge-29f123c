import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

import { createThemeHeadScripts } from "./src/app/theme/theme-head";

function themeHeadPlugin() {
  return {
    name: "challenge-theme-head",
    transformIndexHtml: {
      order: "pre" as const,
      handler() {
        return createThemeHeadScripts().map((children) => ({
          tag: "script",
          children,
          injectTo: "head-prepend" as const,
        }));
      },
    },
  };
}

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    themeHeadPlugin(),
    tanstackRouter({
      target: "react",
      routesDirectory: "./src/app/routes",
      generatedRouteTree: "./src/app/routeTree.gen.ts",
    }),
    tailwindcss(),
    react(),
  ],
  build: {
    target: "baseline-widely-available",
  },
});
